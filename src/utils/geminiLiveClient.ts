/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { voiceLipSync } from './voiceLipSync.ts';

// Self-contained AudioWorkletProcessor that captures microphone Float32 audio,
// resamples cleanly to 16kHz mono if the hardware AudioContext uses another rate,
// and emits 16-bit signed little-endian PCM ArrayBuffers + RMS audio level.
const PCM_CAPTURE_WORKLET_CODE = `
class Pcm16kCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.targetSampleRate = 16000;
    this.chunkSize = 1024; // 64ms at 16kHz
    this.buffer = new Int16Array(this.chunkSize);
    this.writeIndex = 0;
    this.resamplePhase = 0;
    this.energyAcc = 0;
    this.energyCount = 0;
    this.isStopped = false;

    this.port.onmessage = (event) => {
      const cmd = event.data && event.data.type;
      if (cmd === 'reset' || cmd === 'stop') {
        this.buffer.fill(0);
        this.writeIndex = 0;
        this.resamplePhase = 0;
        this.energyAcc = 0;
        this.energyCount = 0;
        if (cmd === 'stop') {
          this.isStopped = true;
        }
      }
    };
  }

  process(inputs) {
    if (this.isStopped) {
      return false;
    }

    const input = inputs[0];
    if (!input || !input[0] || input[0].length === 0) {
      return true;
    }

    const channel = input[0];
    const inRate = sampleRate; // global inside AudioWorkletGlobalScope

    if (inRate === this.targetSampleRate) {
      for (let i = 0; i < channel.length; i++) {
        if (this.isStopped) return false;
        const s = Math.max(-1, Math.min(1, channel[i]));
        this.energyAcc += s * s;
        this.energyCount++;
        this.buffer[this.writeIndex++] = s < 0 ? s * 0x8000 : s * 0x7fff;

        if (this.writeIndex >= this.chunkSize) {
          this.flushChunk();
        }
      }
    } else {
      // Linear-interpolated resampling down to 16kHz
      const ratio = inRate / this.targetSampleRate;
      while (this.resamplePhase < channel.length) {
        if (this.isStopped) return false;
        const idx = Math.floor(this.resamplePhase);
        const frac = this.resamplePhase - idx;
        const s0 = channel[idx];
        const s1 = idx + 1 < channel.length ? channel[idx + 1] : s0;
        const interpolated = s0 + (s1 - s0) * frac;
        const clamped = Math.max(-1, Math.min(1, interpolated));

        this.energyAcc += clamped * clamped;
        this.energyCount++;
        this.buffer[this.writeIndex++] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;

        if (this.writeIndex >= this.chunkSize) {
          this.flushChunk();
        }
        this.resamplePhase += ratio;
      }
      this.resamplePhase -= channel.length;
    }

    return true;
  }

  flushChunk() {
    if (this.isStopped) return;

    // Explicitly encode little-endian 16-bit PCM using DataView
    const byteBuffer = new ArrayBuffer(this.chunkSize * 2);
    const view = new DataView(byteBuffer);
    for (let i = 0; i < this.chunkSize; i++) {
      view.setInt16(i * 2, this.buffer[i], true);
    }

    const rms = this.energyCount > 0 ? Math.sqrt(this.energyAcc / this.energyCount) : 0;
    this.port.postMessage({ pcmBuffer: byteBuffer, rms }, [byteBuffer]);

    this.writeIndex = 0;
    this.energyAcc = 0;
    this.energyCount = 0;
  }
}

registerProcessor('pcm-16k-capture-processor', Pcm16kCaptureProcessor);
`;

export interface GeminiLiveSessionInit {
  userProfile?: any;
  memories?: any[];
  safetyFilter?: boolean;
  language?: string;
  conversationHistory?: Array<{ sender: 'user' | 'niklaus'; text: string }>;
}

export interface GeminiLiveCallbacks {
  onReady?: () => void;
  onInputTranscript?: (text: string, finished: boolean) => void;
  onInterimInputTranscript?: (text: string) => void;
  onOutputTranscript?: (text: string, finished: boolean) => void;
  onInterrupted?: () => void;
  onTurnComplete?: () => void;
  onPlaybackStateChange?: (isPlaying: boolean) => void;
  onMicLevel?: (level: number) => void;
  onError?: (message: string) => void;
  onClose?: (reason?: string) => void;
}

export class GeminiLiveAudioClient {
  private ws: WebSocket | null = null;
  private micStream: MediaStream | null = null;
  private inputAudioCtx: AudioContext | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private silentSink: GainNode | null = null;
  private workletBlobUrl: string | null = null;

  private outputAudioCtx: AudioContext | null = null;
  private outputGain: GainNode | null = null;
  private outputAnalyser: AnalyserNode | null = null;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private nextStartTime = 0;
  private isPlayingAudio = false;
  private isStopped = false;

  private callbacks: GeminiLiveCallbacks;

  constructor(callbacks: GeminiLiveCallbacks) {
    this.callbacks = callbacks;
  }

  public async start(initPayload: GeminiLiveSessionInit): Promise<void> {
    this.isStopped = false;

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      throw new Error(
        'Microphone access is unavailable in this browser or embedded frame. Open the app in its own tab or use the keyboard button.'
      );
    }

    try {
      // 1. Initialize and unlock AudioContexts immediately within the user click gesture (critical for Safari/WebKit)
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) {
        throw new Error('Web Audio API is not supported in this browser.');
      }

      try {
        this.inputAudioCtx = new AudioCtx({ sampleRate: 16000 });
      } catch {
        this.inputAudioCtx = new AudioCtx();
      }
      if (this.inputAudioCtx.state === 'suspended') {
        await this.inputAudioCtx.resume().catch(() => {});
      }

      try {
        this.outputAudioCtx = new AudioCtx({ sampleRate: 24000 });
      } catch {
        this.outputAudioCtx = new AudioCtx();
      }
      if (this.outputAudioCtx.state === 'suspended') {
        await this.outputAudioCtx.resume().catch(() => {});
      }

      this.outputGain = this.outputAudioCtx.createGain();
      this.outputGain.gain.value = 1.0;

      this.outputAnalyser = this.outputAudioCtx.createAnalyser();
      this.outputAnalyser.fftSize = 256;

      this.outputGain.connect(this.outputAnalyser);
      this.outputAnalyser.connect(this.outputAudioCtx.destination);

      // 2. Acquire microphone with acoustic echo cancellation enabled; fall back to plain { audio: true } on Safari/strict hardware
      try {
        this.micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch (constraintErr: any) {
        const name = constraintErr?.name || '';
        if (
          name === 'OverconstrainedError' ||
          name === 'ConstraintNotSatisfiedError' ||
          name === 'TypeError'
        ) {
          this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw constraintErr;
        }
      }

      if (this.isStopped) {
        this.cleanupMedia();
        return;
      }

      // 3. Register AudioWorklet for 16-bit 16kHz mono little-endian PCM capture
      const blob = new Blob([PCM_CAPTURE_WORKLET_CODE], { type: 'application/javascript' });
      this.workletBlobUrl = URL.createObjectURL(blob);
      await this.inputAudioCtx.audioWorklet.addModule(this.workletBlobUrl);

      if (this.isStopped) {
        this.cleanupMedia();
        return;
      }

      this.micSource = this.inputAudioCtx.createMediaStreamSource(this.micStream);
      this.workletNode = new AudioWorkletNode(this.inputAudioCtx, 'pcm-16k-capture-processor');
      this.silentSink = this.inputAudioCtx.createGain();
      this.silentSink.gain.value = 0;

      this.micSource.connect(this.workletNode);
      this.workletNode.connect(this.silentSink);
      this.silentSink.connect(this.inputAudioCtx.destination);

      // 4. Open WebSocket relay to backend /api/live
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}/api/live`;
      const ws = new WebSocket(wsUrl);
      ws.binaryType = 'arraybuffer';
      this.ws = ws;

      // Handle incoming audio, transcripts, and interruption signals from backend
      ws.onmessage = (event) => {
        if (this.isStopped || this.ws !== ws) return;
        try {
          const msg = JSON.parse(event.data as string);
          switch (msg.type) {
            case 'ready':
              this.callbacks.onReady?.();
              break;
            case 'audio':
              if (msg.data) {
                this.enqueuePcm24k(msg.data);
              }
              break;
            case 'input_transcript_interim':
              if (msg.text) {
                this.callbacks.onInterimInputTranscript?.(msg.text);
              }
              break;
            case 'input_transcript':
              if (msg.text) {
                this.callbacks.onInputTranscript?.(msg.text, Boolean(msg.finished));
              }
              break;
            case 'output_transcript':
              if (msg.text) {
                this.callbacks.onOutputTranscript?.(msg.text, Boolean(msg.finished));
              }
              break;
            case 'interrupted':
              // User barged in: immediately stop and clear audio playback queue
              this.clearPlaybackQueue();
              this.callbacks.onInterrupted?.();
              break;
            case 'turn_complete':
              this.callbacks.onTurnComplete?.();
              break;
            case 'error':
              this.callbacks.onError?.(msg.message || 'Live voice error');
              break;
            case 'session_closed':
              if (!this.isStopped) {
                this.cleanupMedia();
                this.callbacks.onClose?.(msg.reason);
              }
              break;
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = (event) => {
        if (!this.isStopped && this.ws === ws) {
          this.ws = null;
          this.cleanupMedia();
          this.callbacks.onClose?.(event.reason || 'Live voice connection closed');
        }
      };

      await new Promise<void>((resolve, reject) => {
        ws.onopen = () => {
          if (this.isStopped || this.ws !== ws) {
            resolve();
            return;
          }
          // Attach post-open error handler for mid-session network drops
          ws.onerror = () => {
            if (!this.isStopped && this.ws === ws) {
              this.cleanupMedia();
              this.callbacks.onError?.('Live voice WebSocket connection dropped.');
            }
          };
          ws.send(
            JSON.stringify({
              type: 'init',
              ...initPayload,
            })
          );
          resolve();
        };

        ws.onerror = () => {
          reject(new Error('Failed to connect to live voice WebSocket server.'));
        };
      });

      if (this.isStopped || !this.workletNode) {
        this.stop();
        return;
      }

      // Reset worklet accumulator before streaming begins so no pre-open frames accumulate
      this.workletNode.port.postMessage({ type: 'reset' });

      // Stream binary 16kHz PCM frames from AudioWorklet -> WebSocket
      this.workletNode.port.onmessage = (event) => {
        if (this.isStopped || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
        const { pcmBuffer, rms } = event.data as { pcmBuffer: ArrayBuffer; rms: number };
        if (this.callbacks.onMicLevel) {
          this.callbacks.onMicLevel(Math.min(1, rms * 6));
        }
        if (pcmBuffer && pcmBuffer.byteLength > 0) {
          try {
            this.ws.send(pcmBuffer);
          } catch {
            // ignore send if socket closed concurrently
          }
        }
      };
    } catch (setupErr) {
      this.stop();
      throw setupErr;
    }
  }

  /**
   * Sends a typed text turn through the active Gemini Live session.
   */
  public sendText(text: string): void {
    if (!this.isStopped && this.ws && this.ws.readyState === WebSocket.OPEN && text.trim()) {
      this.ws.send(JSON.stringify({ type: 'text', text: text.trim() }));
    }
  }

  /**
   * Decodes incoming 24kHz 16-bit little-endian PCM chunk and schedules gapless playback.
   */
  private enqueuePcm24k(base64Data: string): void {
    if (!this.outputAudioCtx || !this.outputGain || this.isStopped) return;

    if (this.outputAudioCtx.state === 'suspended') {
      this.outputAudioCtx.resume().catch(() => {});
    }

    const binaryString = window.atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const numSamples = Math.floor(bytes.byteLength / 2);
    if (numSamples === 0) return;

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const audioBuffer = this.outputAudioCtx.createBuffer(1, numSamples, 24000);
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < numSamples; i++) {
      channelData[i] = view.getInt16(i * 2, true) / 32768;
    }

    const source = this.outputAudioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.outputGain);

    const now = this.outputAudioCtx.currentTime;
    if (this.nextStartTime < now + 0.02) {
      // Small jitter buffer when starting a fresh audio burst
      this.nextStartTime = now + 0.04;
    }

    const startTime = this.nextStartTime;
    this.nextStartTime += audioBuffer.duration;

    this.activeSources.add(source);
    if (!this.isPlayingAudio) {
      this.isPlayingAudio = true;
      voiceLipSync.setExternalPlaybackAnalyser(this.outputAnalyser, true);
      this.callbacks.onPlaybackStateChange?.(true);
    }

    source.onended = () => {
      this.activeSources.delete(source);
      if (this.activeSources.size === 0 && !this.isStopped) {
        this.isPlayingAudio = false;
        voiceLipSync.setExternalPlaybackAnalyser(null, false);
        this.callbacks.onPlaybackStateChange?.(false);
      }
    };

    source.start(startTime);
  }

  /**
   * Immediately halts all queued/playing 24kHz audio chunks (used for barge-in interruption and Stop).
   */
  public clearPlaybackQueue(): void {
    for (const source of this.activeSources) {
      try {
        source.onended = null;
        source.stop();
        source.disconnect();
      } catch {
        // already stopped
      }
    }
    this.activeSources.clear();
    this.nextStartTime = 0;
    if (this.isPlayingAudio) {
      this.isPlayingAudio = false;
      voiceLipSync.setExternalPlaybackAnalyser(null, false);
      this.callbacks.onPlaybackStateChange?.(false);
    }
  }

  private cleanupMedia(): void {
    // 1. Immediately halt hardware mic tracks so the browser's red recording indicator clears right away
    if (this.micStream) {
      for (const track of this.micStream.getTracks()) {
        try {
          track.stop();
        } catch {}
      }
      this.micStream = null;
    }

    // 2. Stop and flush the AudioWorklet processor so zero trailing PCM chunks are emitted
    if (this.workletNode) {
      try {
        this.workletNode.port.onmessage = null;
        this.workletNode.port.postMessage({ type: 'stop' });
        this.workletNode.disconnect();
      } catch {}
      this.workletNode = null;
    }

    if (this.micSource) {
      try {
        this.micSource.disconnect();
      } catch {}
      this.micSource = null;
    }

    if (this.silentSink) {
      try {
        this.silentSink.disconnect();
      } catch {}
      this.silentSink = null;
    }

    if (this.workletBlobUrl) {
      URL.revokeObjectURL(this.workletBlobUrl);
      this.workletBlobUrl = null;
    }

    // 3. Stop any currently playing/queued AI audio immediately
    this.clearPlaybackQueue();

    // 4. Suspend & close AudioContexts cleanly
    if (this.inputAudioCtx) {
      const inCtx = this.inputAudioCtx;
      this.inputAudioCtx = null;
      try {
        if (inCtx.state !== 'closed') {
          inCtx.close().catch(() => {});
        }
      } catch {}
    }

    if (this.outputAudioCtx) {
      const outCtx = this.outputAudioCtx;
      this.outputAudioCtx = null;
      try {
        if (outCtx.state !== 'closed') {
          outCtx.close().catch(() => {});
        }
      } catch {}
    }

    this.outputGain = null;
    this.outputAnalyser = null;
  }

  public stop(): void {
    if (this.isStopped) return;
    this.isStopped = true;

    // Stop mic, worklet, and audio playback immediately
    this.cleanupMedia();

    // Detach callbacks and close WebSocket cleanly so manual Stop never triggers spurious onError/onClose
    if (this.ws) {
      const ws = this.ws;
      this.ws = null;
      try {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onerror = null;
        ws.onclose = null;
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'stop' }));
          ws.close(1000, 'Stopped by user');
        } else if (ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {}
    }
  }
}

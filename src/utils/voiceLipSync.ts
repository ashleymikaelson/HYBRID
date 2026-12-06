/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LipSyncFrame {
  mouthOpen: number; // 0.0 (closed) to 1.0 (wide open)
  mouthWidth: number; // 0.8 to 1.2
  jawDrop: number; // 0.0 to 1.0
  isSpeaking: boolean;
  intensity: number;
}

export type LipSyncListener = (frame: LipSyncFrame) => void;

export interface SpeakOptions {
  audioBase64?: string | null;
  source?: 'neural_audio' | 'server_fallback' | 'speech_synthesis';
  sampleRate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
  rate?: number; // 1.0x to 1.1x normal human conversational pace
  pitch?: number; // Velvety mid-tone (~0.98)
  language?: string;
}

class VoiceLipSyncManager {
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private activeUtterances: SpeechSynthesisUtterance[] = [];
  private resumeTimer: NodeJS.Timeout | null = null;
  private isSpeaking = false;
  private currentFrame: LipSyncFrame = {
    mouthOpen: 0,
    mouthWidth: 1,
    jawDrop: 0,
    isSpeaking: false,
    intensity: 0,
  };
  private listeners: Set<LipSyncListener> = new Set();
  private animFrameId: number | null = null;
  private recognition: any = null;

  // Web Audio Context for microphone and high-fidelity neural playback
  private audioContext: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private micAnalyser: AnalyserNode | null = null;

  // Active neural audio playback nodes
  private currentSourceNode: AudioBufferSourceNode | null = null;
  private activePlaybackAnalyser: AnalyserNode | null = null;
  private playbackDataArray: Uint8Array | null = null;

  // Speech cancellation token
  private cancelCurrentSpeech: (() => void) | null = null;

  // Real-time lip movement tracking
  private lastBoundaryTime = 0;
  private currentWordDuration = 250; // Snappy default word duration at 1.06x pace

  constructor() {
    this.startAnimationLoop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Warm up voices cache
      try {
        window.speechSynthesis.getVoices();
      } catch {}
    }
  }

  /**
   * Immediately unlocks audio playback & speech synthesis on user interaction (tap/click).
   * Prevents browser autoplay blocking.
   */
  public unlockAudio(): void {
    if (typeof window === 'undefined') return;
    try {
      const audioCtx = this.getAudioContext();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if ('speechSynthesis' in window) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        // Prime voice list and speech synthesis engine
        window.speechSynthesis.getVoices();
      }
    } catch {}
  }

  /**
   * Connects an external real-time playback analyser (such as Gemini Live 24kHz PCM stream)
   * so the animated portrait lip-syncs smoothly with live audio.
   */
  public setExternalPlaybackAnalyser(analyser: AnalyserNode | null, speaking: boolean): void {
    if (analyser && speaking) {
      this.activePlaybackAnalyser = analyser;
      this.playbackDataArray = new Uint8Array(analyser.frequencyBinCount);
      this.isSpeaking = true;
    } else {
      this.activePlaybackAnalyser = null;
      this.playbackDataArray = null;
      this.isSpeaking = false;
    }
  }

  /**
   * Asynchronously retrieves available system voices, waiting for voiceschanged if needed.
   */
  public async getVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    let voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) return voices;

    return new Promise((resolve) => {
      let resolved = false;
      const onVoices = () => {
        if (resolved) return;
        resolved = true;
        window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
        resolve(window.speechSynthesis.getVoices() || []);
      };
      window.speechSynthesis.addEventListener('voiceschanged', onVoices);
      setTimeout(() => {
        if (resolved) return;
        resolved = true;
        window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
        resolve(window.speechSynthesis.getVoices() || []);
      }, 400);
    });
  }

  public subscribe(listener: LipSyncListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    for (const listener of this.listeners) {
      listener(this.currentFrame);
    }
  }

  private getAudioContext(): AudioContext {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioCtx();
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(() => {});
    }
    return this.audioContext;
  }

  private startAnimationLoop() {
    const update = () => {
      const now = performance.now();

      if (this.isSpeaking) {
        if (this.activePlaybackAnalyser && this.playbackDataArray) {
          // Acoustic frequency-driven lip synchronization
          this.activePlaybackAnalyser.getByteFrequencyData(this.playbackDataArray);

          // Low-mid frequencies (vowels & jaw drop: ~120Hz to ~1000Hz)
          let lowSum = 0;
          const lowBins = Math.min(18, this.playbackDataArray.length);
          for (let i = 1; i < lowBins; i++) {
            lowSum += this.playbackDataArray[i];
          }
          const lowEnergy = lowSum / (lowBins * 255);

          // Mid-high frequencies (formants, sibilance, consonant articulation: ~1200Hz to ~4000Hz)
          let midSum = 0;
          const midStart = Math.min(20, this.playbackDataArray.length - 1);
          const midEnd = Math.min(60, this.playbackDataArray.length);
          for (let i = midStart; i < midEnd; i++) {
            midSum += this.playbackDataArray[i];
          }
          const midEnergy = midSum / (Math.max(1, midEnd - midStart) * 255);

          const targetOpen = Math.min(0.9, lowEnergy * 1.6);
          const targetWidth = 1.0 + (midEnergy - 0.2) * 0.25;
          const targetJaw = Math.min(0.85, lowEnergy * 1.3);

          this.currentFrame.mouthOpen += (targetOpen - this.currentFrame.mouthOpen) * 0.45;
          this.currentFrame.mouthWidth += (targetWidth - this.currentFrame.mouthWidth) * 0.32;
          this.currentFrame.jawDrop += (targetJaw - this.currentFrame.jawDrop) * 0.4;
          this.currentFrame.intensity = Math.min(1, lowEnergy * 1.5 + midEnergy * 0.6);
          this.currentFrame.isSpeaking = true;
        } else {
          // Boundary-driven animated cadence: snappy, fluid syllables
          const elapsedSinceBoundary = now - this.lastBoundaryTime;
          const progress = Math.min(1, elapsedSinceBoundary / Math.max(110, this.currentWordDuration));

          const vowelCycle = Math.sin(progress * Math.PI * 3.0);
          const naturalVowel = Math.max(0, vowelCycle);

          const targetOpen = 0.22 + naturalVowel * 0.5;
          const targetWidth = 1.0 + Math.sin(progress * Math.PI * 2) * 0.12;
          const targetJaw = targetOpen * 0.75;

          this.currentFrame.mouthOpen += (targetOpen - this.currentFrame.mouthOpen) * 0.38;
          this.currentFrame.mouthWidth += (targetWidth - this.currentFrame.mouthWidth) * 0.28;
          this.currentFrame.jawDrop += (targetJaw - this.currentFrame.jawDrop) * 0.34;
          this.currentFrame.intensity = 0.4 + naturalVowel * 0.55;
          this.currentFrame.isSpeaking = true;
        }
      } else {
        // Natural resting neutral facial position
        this.currentFrame.mouthOpen += (0 - this.currentFrame.mouthOpen) * 0.28;
        this.currentFrame.mouthWidth += (1 - this.currentFrame.mouthWidth) * 0.22;
        this.currentFrame.jawDrop += (0 - this.currentFrame.jawDrop) * 0.28;
        this.currentFrame.intensity = 0;
        this.currentFrame.isSpeaking = false;
      }

      this.notify();
      this.animFrameId = requestAnimationFrame(update);
    };

    this.animFrameId = requestAnimationFrame(update);
  }

  /**
   * Main speech function:
   * Embodying Joseph Morgan's iconic TVD Klaus Mikaelson delivery:
   * - Dangerous charm, velvety mid-tone warmth, smooth end drops & rhetorical question rises
   * - Natural conversational rate (1.05x–1.08x)
   * - Refined British RP neural voice
   */
  public async speak(text: string, options: SpeakOptions = {}): Promise<void> {
    this.stopSpeaking();

    // Clean text of markdown, asterisks, stage directions, and bracketed notes
    let cleanText = text
      .replace(/\*[^*]+\*/g, '')
      .replace(/\[[^\]]+\]/g, '')
      .replace(/^["'“”]|["'“”]$/g, '')
      .trim();

    if (!cleanText && !options.audioBase64) {
      if (options.onEnd) options.onEnd();
      return;
    }

    // 1. Audio playback (neural audio) if available
    if (options.audioBase64) {
      try {
        await this.playNeuralAudio(options.audioBase64, options.sampleRate || 24000, options);
        return;
      } catch (err) {
        console.warn('[VoiceLipSync] Audio playback notice, switching to British RP speech synthesis:', err);
      }
    }

    // 2. High-fidelity British RP SpeechSynthesis engine with Joseph Morgan dynamics
    await this.speakJosephMorganCadence(cleanText, options);
  }

  /**
   * Plays decoded audio (neural audio or Gemini PCM) at natural conversational pace (1.06x)
   * through an articulate, velvety British broadcast vocal chain.
   */
  private playNeuralAudio(base64Data: string, sampleRate = 24000, options: SpeakOptions): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const audioCtx = this.getAudioContext();
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }

        // Clean base64 string of any URI scheme prefixes (e.g. data:audio/wav;base64,) and whitespace
        const cleanBase64 = (base64Data.includes(',') ? base64Data.split(',')[1] : base64Data).trim();
        const binaryString = window.atob(cleanBase64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        let audioBuffer: AudioBuffer | null = null;

        // 1. Attempt native Web Audio decodeAudioData (handles MP3, WAV, OGG audio)
        try {
          const arrayBufferCopy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
          audioBuffer = await audioCtx.decodeAudioData(arrayBufferCopy);
        } catch {
          // 2. Fallback: decode as raw linear 16-bit PCM (e.g. Gemini raw PCM)
          const int16Array = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
          const numSamples = int16Array.length;

          if (numSamples === 0) {
            if (options.onEnd) options.onEnd();
            resolve();
            return;
          }

          audioBuffer = audioCtx.createBuffer(1, numSamples, sampleRate);
          const channelData = audioBuffer.getChannelData(0);
          for (let i = 0; i < numSamples; i++) {
            channelData[i] = int16Array[i] / 32768;
          }
        }

        if (!audioBuffer) {
          if (options.onEnd) options.onEnd();
          resolve();
          return;
        }

        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        this.currentSourceNode = source;

        // Strictly fixed playback rate at exactly 1.0 to ensure absolute vocal consistency across all generations
        source.playbackRate.value = 1.0;

        // --- DEEP BARITONE & GRAVELLY CHEST RESONANCE VOCAL CHAIN ---
        // 1. Deep baritone chest resonance & rumble (+3.2 dB at 140Hz)
        const lowShelf = audioCtx.createBiquadFilter();
        lowShelf.type = 'lowshelf';
        lowShelf.frequency.value = 140;
        lowShelf.gain.value = 3.2;

        // 2. Anti-nasal & anti-boxiness scoop (-1.8 dB at 320Hz)
        const midCut = audioCtx.createBiquadFilter();
        midCut.type = 'peaking';
        midCut.frequency.value = 320;
        midCut.Q.value = 1.0;
        midCut.gain.value = -1.8;

        // 3. Gravel, vocal cord rasp & British consonant articulation (+1.8 dB at 2200Hz)
        const presence = audioCtx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 2200;
        presence.Q.value = 1.1;
        presence.gain.value = 1.8;

        // 4. Smooth analog high-shelf roll-off to tame squeaky sizzle and sibilance (-2.5 dB at 6200Hz)
        const highShelf = audioCtx.createBiquadFilter();
        highShelf.type = 'highshelf';
        highShelf.frequency.value = 6200;
        highShelf.gain.value = -2.5;

        // 5. Broadcast proximity compressor (thickens low-register body and vocal authority)
        const compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 6;
        compressor.ratio.value = 3.2;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.09;

        // 6. Analyser for real-time lip sync
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        this.activePlaybackAnalyser = analyser;
        this.playbackDataArray = new Uint8Array(analyser.frequencyBinCount);

        // Connect graph
        source.connect(lowShelf);
        lowShelf.connect(midCut);
        midCut.connect(presence);
        presence.connect(highShelf);
        highShelf.connect(compressor);
        compressor.connect(analyser);
        analyser.connect(audioCtx.destination);

        this.isSpeaking = true;
        if (options.onStart) options.onStart();

        source.onended = () => {
          this.isSpeaking = false;
          this.currentSourceNode = null;
          this.activePlaybackAnalyser = null;
          this.playbackDataArray = null;
          if (options.onEnd) options.onEnd();
          resolve();
        };

        source.start(0);
        console.log(
          `[VoiceLipSync] Audio playback started - Duration: ${audioBuffer.duration.toFixed(2)}s, SampleRate: ${audioBuffer.sampleRate}Hz, Channels: ${audioBuffer.numberOfChannels}`
        );

        this.cancelCurrentSpeech = () => {
          try {
            source.stop();
          } catch {}
          this.isSpeaking = false;
          this.currentSourceNode = null;
          this.activePlaybackAnalyser = null;
          this.playbackDataArray = null;
          resolve();
        };
      } catch (e) {
        this.isSpeaking = false;
        reject(e);
      }
    });
  }

  /**
   * Joseph Morgan / TVD Klaus Speech Synthesis Engine:
   * Splits dialogue into natural sentence clauses to enable real dynamic range:
   * - Smooth pitch drops on sentence endings (velvety composure & quiet menace)
   * - Playful pitch rises on rhetorical questions ("..., love?", "..., mate?")
   * - Natural micro-pauses (70-90ms) between thoughts to simulate human breathing
   * - Refined British RP male voice priority with en-GB phonetics
   */
  private async speakJosephMorganCadence(text: string, options: SpeakOptions): Promise<void> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.simulateSpeaking(text, options.onStart, options.onEnd);
      return;
    }

    // Ensure audio and speech synthesis are unlocked & active
    this.unlockAudio();

    let isCancelled = false;
    this.cancelCurrentSpeech = () => {
      isCancelled = true;
      if (this.resumeTimer) {
        clearInterval(this.resumeTimer);
        this.resumeTimer = null;
      }
      try {
        window.speechSynthesis.cancel();
      } catch {}
      this.activeUtterance = null;
      this.activeUtterances = [];
      this.isSpeaking = false;
    };

    // Chrome bug prevention: pulse resume to prevent speech synthesis pausing mid-sentence
    if (this.resumeTimer) clearInterval(this.resumeTimer);
    this.resumeTimer = setInterval(() => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 4500);

    // Ensure em-dashes have padding for dramatic micro-pauses
    const formattedText = text.replace(/—|--/g, ' — ');

    // Parse sentences preserving punctuation (. ! ?)
    const sentences =
      formattedText
        .match(/[^.!?]+[.!?]+|[^.!?]+$/g)
        ?.map((s) => s.trim())
        .filter(Boolean) || [formattedText];

    if (sentences.length === 0) {
      if (this.resumeTimer) clearInterval(this.resumeTimer);
      if (options.onEnd) options.onEnd();
      return;
    }

    this.isSpeaking = true;
    if (options.onStart) options.onStart();

    // Asynchronously fetch voices to ensure list is populated
    const voices = await this.getVoicesAsync();
    const voiceSelection = this.findBestBritishMaleVoice(voices, options.language);
    const preferredVoice = voiceSelection.voice;

    for (let i = 0; i < sentences.length; i++) {
      if (isCancelled) break;

      const sentence = sentences[i];
      const isQuestion = sentence.endsWith('?');
      const isExclamation = sentence.endsWith('!');

      // Joseph Morgan (Niklaus Mikaelson) vocal cadence:
      // Aristocratic, charismatic British RP accent with natural human vocal resonance.
      // Pitch is natural (~1.00) — NEVER artificially pitched down into a monstrous or horror growl.
      // Rate is articulate and confident (~1.02x - 1.05x), with witty charm.
      const basePitch = options.pitch || 1.0;
      const baseRate = options.rate || 1.03;
      let sentenceRate = baseRate;
      let sentencePitch = basePitch;

      if (isQuestion) {
        // Amused, rhetorical upward lilt on questions ("..., love?", "..., mate?")
        sentencePitch = Math.min(1.03, basePitch + 0.02);
        sentenceRate = baseRate;
      } else if (isExclamation) {
        // Sharp, commanding assertion
        sentencePitch = Math.min(1.02, basePitch + 0.01);
        sentenceRate = Math.min(1.06, baseRate + 0.02);
      } else {
        // Calm, poised, velvety composure: perfectly natural human pitch
        sentencePitch = Math.max(0.98, basePitch - 0.01);
        sentenceRate = baseRate;
      }

      await this.speakSingleSentence(
        sentence,
        preferredVoice,
        sentenceRate,
        sentencePitch,
        options.language
      );

      if (isCancelled) break;

      // Natural micro-pause between sentences for breath and dramatic timing (70-90ms)
      if (i < sentences.length - 1) {
        await new Promise((r) => setTimeout(r, 80));
      }
    }

    if (this.resumeTimer) {
      clearInterval(this.resumeTimer);
      this.resumeTimer = null;
    }

    this.isSpeaking = false;
    this.activeUtterance = null;
    this.activeUtterances = [];
    this.cancelCurrentSpeech = null;
    if (options.onEnd) options.onEnd();
  }

  /**
   * Speaks a single sentence clause with targeted dynamic prosody
   */
  private speakSingleSentence(
    sentence: string,
    voice: SpeechSynthesisVoice | null,
    rate: number,
    pitch: number,
    language?: string
  ): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }

      // Ensure speech synthesis is active and not stuck in paused state
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const utterance = new SpeechSynthesisUtterance(sentence);
      this.activeUtterance = utterance;
      // Retain utterance reference in array to protect against browser V8 garbage collection
      this.activeUtterances.push(utterance);

      if (voice) {
        utterance.voice = voice;
      }

      utterance.lang = language && language !== 'en' ? language : 'en-GB';
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = 1.0;

      let hasResolved = false;
      const finish = () => {
        if (hasResolved) return;
        hasResolved = true;
        clearTimeout(safetyTimeout);
        const idx = this.activeUtterances.indexOf(utterance);
        if (idx !== -1) this.activeUtterances.splice(idx, 1);
        resolve();
      };

      // Safety timeout: prevent promise from hanging forever if browser fails to trigger onend
      const safetyTimeout = setTimeout(finish, Math.max(5000, sentence.length * 160));

      utterance.onstart = () => {
        this.isSpeaking = true;
        this.lastBoundaryTime = performance.now();
      };

      utterance.onboundary = (event) => {
        if (event.name === 'word' || event.name === 'sentence') {
          this.lastBoundaryTime = performance.now();
          const wordLen = event.charLength || 5;
          // Snappy word duration (~180-230ms per word)
          this.currentWordDuration = Math.max(130, wordLen * 44);
        }
      };

      utterance.onend = finish;
      utterance.onerror = (e) => {
        console.warn('[VoiceLipSync] Sentence synthesis note:', e);
        finish();
      };

      try {
        window.speechSynthesis.speak(utterance);
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch (err) {
        console.warn('[VoiceLipSync] speechSynthesis.speak error:', err);
        finish();
      }
    });
  }

  /**
   * Prioritizes authentic British RP Male voices across Chrome, Edge, Safari, iOS, macOS, and Windows.
   * (Matches Joseph Morgan's refined English accent)
   */
  private findBestBritishMaleVoice(
    voices: SpeechSynthesisVoice[],
    langCode?: string
  ): { voice: SpeechSynthesisVoice | null; isBritish: boolean; isInherentlyMale: boolean } {
    if (!voices || voices.length === 0) {
      return { voice: null, isBritish: false, isInherentlyMale: false };
    }

    if (langCode && langCode !== 'en' && langCode !== 'en-GB') {
      const langMatch = voices.find((v) => v.lang.toLowerCase().startsWith(langCode.toLowerCase()));
      if (langMatch) return { voice: langMatch, isBritish: false, isInherentlyMale: true };
    }

    const isRobotic = (name: string) =>
      /espeak|flite|whisper|klatt|synthetic|robot|mbrola/i.test(name);

    const isBritishLang = (lang: string) =>
      /en[-_](gb|uk|scotland|wales)/i.test(lang);

    const isExplicitlyFemale = (name: string) =>
      /female|woman|girl|samantha|victoria|karen|fiona|moira|serena|stephanie|hazel|susan|catherine|kate|libby|sonia|mia|martha|clara|alice|emily|chloe|amy|zoe|jessica|sophie|olivia|sarah|zira/i.test(name);

    const isMaleName = (name: string) =>
      /male|ryan|oliver|george|arthur|daniel|charles|alfie|william|james|peter|jack|brian|harry|edward|richard|guy|david|thomas/i.test(name) &&
      !isExplicitlyFemale(name);

    // 1. Top Neural & Natural British Male voices (Ryan, Oliver, George, Arthur, Daniel, Google UK English Male)
    const neuralBritishMale = voices.find(
      (v) =>
        !isRobotic(v.name) &&
        isBritishLang(v.lang) &&
        (v.name.toLowerCase().includes('ryan') ||
          v.name.toLowerCase().includes('google uk english male') ||
          v.name.toLowerCase().includes('oliver') ||
          v.name.toLowerCase().includes('george') ||
          v.name.toLowerCase().includes('daniel') ||
          v.name.toLowerCase().includes('arthur') ||
          v.name.toLowerCase().includes('charles') ||
          (isMaleName(v.name) && (v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('neural'))))
    );
    if (neuralBritishMale) {
      console.log('[VoiceLipSync] Selected Tier 1 British Male Voice:', neuralBritishMale.name);
      return { voice: neuralBritishMale, isBritish: true, isInherentlyMale: true };
    }

    // 2. Any British Male voice (en-GB)
    const britishMale = voices.find(
      (v) =>
        !isRobotic(v.name) &&
        isBritishLang(v.lang) &&
        isMaleName(v.name)
    );
    if (britishMale) {
      console.log('[VoiceLipSync] Selected Tier 2 British Male Voice:', britishMale.name);
      return { voice: britishMale, isBritish: true, isInherentlyMale: true };
    }

    // 3. Any British English voice that is NOT explicitly female
    const nonFemaleBritish = voices.find(
      (v) => !isRobotic(v.name) && isBritishLang(v.lang) && !isExplicitlyFemale(v.name)
    );
    if (nonFemaleBritish) {
      console.log('[VoiceLipSync] Selected Non-Female British Voice:', nonFemaleBritish.name);
      return { voice: nonFemaleBritish, isBritish: true, isInherentlyMale: true };
    }

    // 4. Any English Male voice (will speak with en-GB phonetics)
    const anyEnglishMale = voices.find(
      (v) =>
        !isRobotic(v.name) &&
        v.lang.startsWith('en') &&
        isMaleName(v.name)
    );
    if (anyEnglishMale) {
      console.log('[VoiceLipSync] Selected English Male Voice with British pronunciation:', anyEnglishMale.name);
      return { voice: anyEnglishMale, isBritish: false, isInherentlyMale: true };
    }

    // 5. Any British voice available
    const anyBritish = voices.find(
      (v) => !isRobotic(v.name) && isBritishLang(v.lang)
    );
    if (anyBritish) {
      console.log('[VoiceLipSync] Selected Fallback British Voice:', anyBritish.name);
      return { voice: anyBritish, isBritish: true, isInherentlyMale: false };
    }

    // 6. First clean English voice
    const anyEnglish = voices.find((v) => !isRobotic(v.name) && v.lang.startsWith('en'));
    return { voice: anyEnglish || voices[0] || null, isBritish: false, isInherentlyMale: false };
  }

  public stopSpeaking() {
    if (this.resumeTimer) {
      clearInterval(this.resumeTimer);
      this.resumeTimer = null;
    }
    if (this.cancelCurrentSpeech) {
      this.cancelCurrentSpeech();
      this.cancelCurrentSpeech = null;
    }
    if (this.currentSourceNode) {
      try {
        this.currentSourceNode.stop();
      } catch {}
      this.currentSourceNode = null;
    }
    this.activePlaybackAnalyser = null;
    this.playbackDataArray = null;

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        console.warn('Error cancelling speech:', e);
      }
    }

    this.activeUtterance = null;
    this.activeUtterances = [];
    this.isSpeaking = false;
    this.currentFrame.mouthOpen = 0;
    this.currentFrame.jawDrop = 0;
    this.currentFrame.isSpeaking = false;
    this.notify();
  }

  /**
   * Snappy fallback mouth animation (~1.06x normal speech pace)
   */
  private simulateSpeaking(text: string, onStart?: () => void, onEnd?: () => void) {
    this.isSpeaking = true;
    if (onStart) onStart();

    const wordCount = text.split(/\s+/).length;
    const duration = Math.min(10000, Math.max(1800, wordCount * 250));

    const interval = setInterval(() => {
      this.lastBoundaryTime = performance.now();
      this.currentWordDuration = 170 + Math.random() * 110;
    }, 230);

    setTimeout(() => {
      clearInterval(interval);
      this.isSpeaking = false;
      if (onEnd) onEnd();
    }, duration);
  }

  /**
   * Start microphone listening using Web Speech Recognition
   */
  public startListening(callbacks: {
    onResult: (transcript: string, isFinal: boolean) => void;
    onError: (errorMsg: string) => void;
    onEnd: () => void;
    onAudioLevel?: (level: number) => void;
    language?: string;
  }): { stop: () => void } {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      callbacks.onError('Speech recognition is not supported in this browser. You may type to speak.');
      return { stop: () => {} };
    }

    try {
      this.stopSpeaking();

      const recognition = new SpeechRecognition();
      this.recognition = recognition;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = callbacks.language && callbacks.language !== 'en' ? callbacks.language : 'en-US';

      this.initMicStream(callbacks.onAudioLevel);

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        if (final) {
          callbacks.onResult(final.trim(), true);
        } else if (interim) {
          callbacks.onResult(interim.trim(), false);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          callbacks.onError('Microphone permission was denied. Please allow microphone access to talk to Niklaus.');
        } else if (event.error !== 'no-speech') {
          callbacks.onError(`Speech capture notice: ${event.error}`);
        }
      };

      recognition.onend = () => {
        this.cleanupMicStream();
        callbacks.onEnd();
      };

      recognition.start();

      return {
        stop: () => {
          try {
            recognition.stop();
          } catch {}
          this.cleanupMicStream();
        },
      };
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      callbacks.onError('Unable to start speech recognition. You can use the keyboard to speak.');
      return { stop: () => {} };
    }
  }

  private async initMicStream(onAudioLevel?: (level: number) => void) {
    if (!onAudioLevel || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.micStream = stream;
      const ctx = this.getAudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      this.micAnalyser = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const checkLevel = () => {
        if (!this.micAnalyser) return;
        this.micAnalyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(1, avg / 80);
        onAudioLevel(normalized);

        if (this.micStream) {
          requestAnimationFrame(checkLevel);
        }
      };
      requestAnimationFrame(checkLevel);
    } catch (e) {
      console.warn('Microphone audio level capture unavailable:', e);
    }
  }

  private cleanupMicStream() {
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    this.micAnalyser = null;
  }

  public cleanup() {
    this.stopSpeaking();
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.cleanupMicStream();
    this.listeners.clear();
  }
}

export const voiceLipSync = new VoiceLipSyncManager();

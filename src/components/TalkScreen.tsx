/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Mic,
  MicOff,
  RotateCcw,
  Keyboard,
  Send,
  X,
  Flame,
  AlertCircle,
  Check,
  Volume2,
} from 'lucide-react';
import { NiklausEmotion, NiklausVoiceStatus, AppSettings } from '../types.ts';
import { voiceLipSync } from '../utils/voiceLipSync.ts';
import { GeminiLiveAudioClient } from '../utils/geminiLiveClient.ts';
import { useBlood } from '../context/BloodContext.tsx';
import { loadMemories, resetNiklausMemories } from '../data/memoryData.ts';
import { loadUserProfile } from '../data/accountData.ts';
import { loadSafetyFilter } from '../data/chatData.ts';

interface TalkScreenProps {
  onBack: () => void;
  onNavigateToShop: () => void;
  settings?: AppSettings;
}

interface LiveTranscriptBubble {
  id: string;
  sender: 'user' | 'niklaus';
  text: string;
}

type LiveVoiceState = 'IDLE' | 'CONNECTING' | 'LISTENING';

export const TalkScreen: React.FC<TalkScreenProps> = ({ onBack, onNavigateToShop, settings }) => {
  const { bloodBalance, spendBlood } = useBlood();

  // Conversational state
  const [status, setStatus] = useState<NiklausVoiceStatus>('idle');
  const [emotion, setEmotion] = useState<NiklausEmotion>('amused');
  const [micAudioLevel, setMicAudioLevel] = useState<number>(0);
  const [lastUserSpeech, setLastUserSpeech] = useState<string>('');
  const [lastNiklausSpeech, setLastNiklausSpeech] = useState<string>(
    'Come closer, love. You have entered my quarters—speak freely, I have all the time in the world.'
  );

  // Strict Live Voice Toggle State Machine: IDLE -> CONNECTING -> LISTENING -> IDLE
  const [liveState, setLiveState] = useState<LiveVoiceState>('IDLE');
  const isLiveActive = liveState === 'LISTENING';
  const isLiveConnecting = liveState === 'CONNECTING';
  const [liveTranscripts, setLiveTranscripts] = useState<LiveTranscriptBubble[]>([]);

  // Keyboard text input fallback modal
  const [showKeyboardInput, setShowKeyboardInput] = useState<boolean>(false);
  const [typedMessage, setTypedMessage] = useState<string>('');

  // Reset Memory confirmation modal state
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [resetSuccessToast, setResetSuccessToast] = useState<boolean>(false);

  // Insufficient Blood notice modal
  const [showEnergyDepletedModal, setShowEnergyDepletedModal] = useState<boolean>(false);

  // Voice playback preference (always active)
  const isMuted = false;

  // Notice toast
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Single-source-of-truth refs (prevent stale closures during rapid clicks or async callbacks)
  const liveClientRef = useRef<GeminiLiveAudioClient | null>(null);
  const liveStateRef = useRef<LiveVoiceState>('IDLE');
  const statusRef = useRef<NiklausVoiceStatus>('idle');
  statusRef.current = status;
  const currentInputTurnIdRef = useRef<string | null>(null);
  const currentOutputTurnIdRef = useRef<string | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const micControllerRef = useRef<{ stop: () => void } | null>(null);
  const conversationHistoryRef = useRef<Array<{ sender: 'user' | 'niklaus'; text: string }>>([
    {
      sender: 'niklaus',
      text: 'Come closer, love. You have entered my quarters—speak freely, I have all the time in the world.',
    },
  ]);

  // Safety filter and User Profile
  const safetyFilter = loadSafetyFilter();
  const userProfile = loadUserProfile();

  // Helper to synthesize Niklaus's voice using refined British male speech engine
  const playNiklausVoice = async (text: string) => {
    if (!text || !text.trim() || isMuted) {
      setStatus('idle');
      return;
    }

    // Clean text of stage directions, action asterisks, and quotes
    const cleanSpokenText = text
      .replace(/\*[^*]+\*/g, '')
      .replace(/\[[^\]]+\]/g, '')
      .replace(/^["'“”]|["'“”]$/g, '')
      .trim();

    if (!cleanSpokenText) {
      setStatus('idle');
      return;
    }

    // Unlock browser audio upon attempt
    voiceLipSync.unlockAudio();
    setStatus('speaking');

    try {
      // Speak directly in Joseph Morgan's natural British RP male cadence
      await voiceLipSync.speak(cleanSpokenText, {
        language: 'en-GB',
        pitch: 1.0,
        rate: 1.03,
        source: 'speech_synthesis',
        onStart: () => setStatus('speaking'),
        onEnd: () => setStatus('idle'),
        onError: () => setStatus('idle'),
      });
    } catch {
      setStatus('idle');
    }
  };

  // Auto-scroll live transcript feed as chunks arrive
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [liveTranscripts]);

  // Initial greeting & unmount cleanup
  useEffect(() => {
    const initialLine =
      "Come closer, love. You've entered my quarters—speak freely. After all, I'm rather curious to hear what you have to say.";
    setLastNiklausSpeech(initialLine);

    return () => {
      stopLiveSession();
      voiceLipSync.stopSpeaking();
      if (micControllerRef.current) {
        micControllerRef.current.stop();
      }
    };
  }, []);

  // Handle user speech submission to Niklaus AI system
  const handleUserMessage = async (userText: string) => {
    const trimmed = userText.trim();
    if (!trimmed) {
      setStatus('idle');
      return;
    }

    // Check remaining blood
    if (bloodBalance <= 0) {
      setShowEnergyDepletedModal(true);
      setStatus('idle');
      return;
    }

    // Spend Blood (15 drops per voice/text exchange)
    const cost = Math.min(15, bloodBalance);
    spendBlood(cost, 'Talk to Niklaus voice exchange');

    setLastUserSpeech(trimmed);
    setStatus('processing');
    setEmotion('curious');

    // Update conversation context
    conversationHistoryRef.current.push({ sender: 'user', text: trimmed });

    try {
      const memories = loadMemories();

      const response = await fetch('/api/talk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userText: trimmed,
          userProfile,
          memories,
          conversationHistory: conversationHistoryRef.current,
          safetyFilter,
          language: userProfile.name ? 'en' : 'en',
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      const reply =
        data.reply ||
        'I am listening, love. Though you tread lightly upon dangerous ground.';
      const newEmotion = (data.emotion as NiklausEmotion) || 'amused';

      setLastNiklausSpeech(reply);
      setEmotion(newEmotion);
      conversationHistoryRef.current.push({ sender: 'niklaus', text: reply });

      if (!isMuted) {
        await playNiklausVoice(reply);
      } else {
        setStatus('idle');
      }
    } catch (err) {
      console.warn('Voice API request failed, using local conversational fallback:', err);
      const fallbackReplies = [
        "You speak boldly, love. Few would dare command my attention so casually—though I can't deny it's refreshing.",
        "An intriguing thought. Tell me—do you truly believe loyalty can ever be bought in this city?",
        "Careful now, mate. I've daggered my own siblings for far less than that—though I'm somewhat amused by your daring.",
        "I've lived a thousand years, yet you still manage to surprise me. What's your real angle, love?",
        "You're playing a dangerous game, darling. Fortunately for you, I've always had an undeniable weakness for the reckless.",
        "Keep your wits about you in New Orleans, mate. Even allies harbor daggers in the dark.",
      ];
      const randomFallback =
        fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];

      setLastNiklausSpeech(randomFallback);
      setEmotion('amused');
      conversationHistoryRef.current.push({ sender: 'niklaus', text: randomFallback });

      if (!isMuted) {
        await playNiklausVoice(randomFallback);
      } else {
        setStatus('idle');
      }
    }
  };

  // Helper to append streaming input/output transcription chunks cleanly
  const appendLiveTranscriptChunk = (sender: 'user' | 'niklaus', chunk: string) => {
    if (!chunk) return;
    const turnRef = sender === 'user' ? currentInputTurnIdRef : currentOutputTurnIdRef;

    // Starting a new speaker turn closes the opposite speaker's active turn bubble
    if (sender === 'user') {
      currentOutputTurnIdRef.current = null;
    } else {
      currentInputTurnIdRef.current = null;
    }

    if (!turnRef.current) {
      turnRef.current = `${sender}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    }
    const turnId = turnRef.current;

    setLiveTranscripts((prev) => {
      const idx = prev.findIndex((b) => b.id === turnId);
      if (idx === -1) {
        const cleanedFirst = chunk.trimStart();
        if (!cleanedFirst) return prev;
        if (sender === 'user') setLastUserSpeech(cleanedFirst);
        else setLastNiklausSpeech(cleanedFirst);
        return [...prev, { id: turnId, sender, text: cleanedFirst }];
      }

      const updated = [...prev];
      const nextText = updated[idx].text + chunk;
      updated[idx] = { ...updated[idx], text: nextText };
      if (sender === 'user') setLastUserSpeech(nextText);
      else setLastNiklausSpeech(nextText);
      return updated;
    });
  };

  const updateLiveState = (next: LiveVoiceState) => {
    liveStateRef.current = next;
    setLiveState(next);
  };

  // Stop Gemini Live two-way voice session cleanly (LISTENING / CONNECTING -> IDLE)
  const stopLiveSession = () => {
    const activeClient = liveClientRef.current;
    liveClientRef.current = null;
    updateLiveState('IDLE');
    setMicAudioLevel(0);
    currentInputTurnIdRef.current = null;
    currentOutputTurnIdRef.current = null;

    if (activeClient) {
      activeClient.stop();
    }

    setStatus('idle');
  };

  // Start Gemini Live two-way AudioWorklet + WebSocket session (IDLE -> CONNECTING -> LISTENING)
  const startLiveSession = async () => {
    // Strictly lock against double-clicks or starting when not IDLE
    if (liveStateRef.current !== 'IDLE') return;

    if (bloodBalance <= 0) {
      setShowEnergyDepletedModal(true);
      return;
    }

    voiceLipSync.stopSpeaking();
    voiceLipSync.unlockAudio();
    setNoticeMessage(null);
    updateLiveState('CONNECTING');
    setStatus('processing');

    let bloodSpentForSession = false;

    const client = new GeminiLiveAudioClient({
      onReady: () => {
        if (liveClientRef.current !== client || liveStateRef.current !== 'CONNECTING') return;
        if (!bloodSpentForSession) {
          bloodSpentForSession = true;
          const cost = Math.min(15, bloodBalance);
          if (cost > 0) {
            spendBlood(cost, 'Talk to Niklaus live voice session');
          }
        }
        updateLiveState('LISTENING');
        setStatus('listening');
      },
      onMicLevel: (level) => {
        if (liveClientRef.current === client && liveStateRef.current === 'LISTENING') {
          setMicAudioLevel(level);
        }
      },
      onInterimInputTranscript: (text) => {
        if (liveClientRef.current === client && text.trim()) {
          setLastUserSpeech(text.trim());
        }
      },
      onInputTranscript: (text, finished) => {
        if (liveClientRef.current !== client) return;
        appendLiveTranscriptChunk('user', text);
        if (finished) {
          currentInputTurnIdRef.current = null;
        }
      },
      onOutputTranscript: (text, finished) => {
        if (liveClientRef.current !== client) return;
        appendLiveTranscriptChunk('niklaus', text);
        if (finished) {
          currentOutputTurnIdRef.current = null;
        }
      },
      onPlaybackStateChange: (isPlaying) => {
        if (liveClientRef.current !== client || liveStateRef.current !== 'LISTENING') return;
        setStatus(isPlaying ? 'speaking' : 'listening');
        setEmotion(isPlaying ? 'amused' : 'curious');
      },
      onInterrupted: () => {
        if (liveClientRef.current !== client) return;
        // User barged in: playback queue already cleared in GeminiLiveAudioClient
        currentOutputTurnIdRef.current = null;
        if (liveStateRef.current === 'LISTENING') {
          setStatus('listening');
          setEmotion('curious');
        }
      },
      onTurnComplete: () => {
        if (liveClientRef.current !== client) return;
        // Commit completed turns into conversationHistoryRef
        setLiveTranscripts((latest) => {
          const tail = latest.slice(-2);
          for (const bubble of tail) {
            const existing = conversationHistoryRef.current.some(
              (h) => h.sender === bubble.sender && h.text === bubble.text
            );
            if (!existing && bubble.text.trim()) {
              conversationHistoryRef.current.push({
                sender: bubble.sender,
                text: bubble.text.trim(),
              });
            }
          }
          return latest;
        });
        currentInputTurnIdRef.current = null;
        currentOutputTurnIdRef.current = null;
      },
      onError: (errMsg) => {
        if (liveClientRef.current !== client) return;
        console.warn('[TalkScreen Live] Session notice:', errMsg);
        setNoticeMessage(errMsg || 'Live voice connection encountered an error.');
        stopLiveSession();
      },
      onClose: (reason) => {
        if (liveClientRef.current !== client) return;
        if (liveStateRef.current !== 'IDLE') {
          setNoticeMessage(reason || 'Live voice connection closed unexpectedly.');
          stopLiveSession();
        }
      },
    });

    liveClientRef.current = client;

    try {
      const memories = loadMemories();
      await client.start({
        userProfile,
        memories,
        safetyFilter,
        language: settings?.language || 'en',
        conversationHistory: conversationHistoryRef.current.slice(-6),
      });

      // If Stop/Back was triggered while awaiting getUserMedia/WebSocket, tear down immediately
      if (liveClientRef.current !== client || liveStateRef.current === 'IDLE') {
        client.stop();
      }
    } catch (err: any) {
      if (liveClientRef.current !== client) {
        client.stop();
        return;
      }
      const errName = err?.name || '';
      console.warn('[TalkScreen Live] Mic/session unavailable:', errName || err?.message || err);
      let msg = err?.message || 'Unable to start live voice conversation.';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError' || errName === 'SecurityError') {
        msg = 'Microphone access was blocked or denied. Allow mic permission (or open in a direct browser tab), or use the keyboard button to type.';
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        msg = 'No microphone detected on this device. You can still talk to Niklaus using the keyboard button.';
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        msg = 'Your microphone is busy or inaccessible. Close other apps using the mic or use the keyboard button.';
      }
      setNoticeMessage(msg);
      stopLiveSession();
    }
  };

  // Strict Toggle Microphone Handler (reads liveStateRef directly to avoid stale closures)
  const handleToggleMicrophone = () => {
    const currentState = liveStateRef.current;

    if (currentState === 'CONNECTING') {
      // Ignore rapid clicks while connecting
      return;
    }

    if (currentState === 'LISTENING') {
      stopLiveSession();
      return;
    }

    if (statusRef.current === 'speaking') {
      voiceLipSync.stopSpeaking();
      setStatus('idle');
      return;
    }

    if (bloodBalance <= 0) {
      setShowEnergyDepletedModal(true);
      return;
    }

    startLiveSession();
  };

  // Confirm Reset Memory
  const handleConfirmResetMemory = () => {
    resetNiklausMemories();
    conversationHistoryRef.current = [
      {
        sender: 'niklaus',
        text: 'A clean slate, love. The past is nothing more than ink on dry parchment. Tell me, who are you to me now?',
      },
    ];
    setLiveTranscripts([]);
    currentInputTurnIdRef.current = null;
    currentOutputTurnIdRef.current = null;
    setLastNiklausSpeech(
      'A clean slate, love. The past is nothing more than ink on dry parchment. Tell me, who are you to me now?'
    );
    setShowResetConfirm(false);
    setResetSuccessToast(true);
    setEmotion('amused');

    if (!isMuted && liveStateRef.current === 'IDLE') {
      const resetLine =
        'A clean slate, love. The past is nothing more than ink on dry parchment. Tell me, who are you to me now?';
      playNiklausVoice(resetLine);
    }

    setTimeout(() => {
      setResetSuccessToast(false);
    }, 3800);
  };

  // Handle Typed Message Submission
  const handleSendTypedMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;
    if (bloodBalance <= 0) {
      setShowEnergyDepletedModal(true);
      return;
    }
    const msg = typedMessage.trim();
    setTypedMessage('');
    setShowKeyboardInput(false);

    if (liveStateRef.current === 'LISTENING' && liveClientRef.current) {
      const bubbleId = `user-${Date.now()}`;
      setLiveTranscripts((prev) => [...prev, { id: bubbleId, sender: 'user', text: msg }]);
      conversationHistoryRef.current.push({ sender: 'user', text: msg });
      liveClientRef.current.sendText(msg);
      return;
    }

    handleUserMessage(msg);
  };

  return (
    <div
      id="screen-08-talk-to-him"
      onClick={() => voiceLipSync.unlockAudio()}
      className="min-h-screen w-full select-none bg-[#080103] text-[#E6D5B8] flex flex-col items-center justify-between p-3 sm:p-5 md:p-6 overflow-y-auto"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 15%, #25060D 0%, #120206 50%, #060002 100%)',
      }}
    >
      {/* Film Grain & Vignette */}
      <div className="fixed inset-0 pointer-events-none elegant-dark-grain opacity-[0.03]" />
      <div className="fixed inset-0 pointer-events-none elegant-dark-vignette" />

      {/* Main Responsive Vertical Flow Container */}
      <div className="relative z-10 w-full max-w-xl flex-1 flex flex-col justify-between space-y-4 sm:space-y-6 my-auto">
        {/* =========================================================================
            1. TOP BAR: ← (back arrow only) | centered “TALK TO NIKLAUS” | 🩸 500 (+ speaker icon)
            ========================================================================= */}
        <header
          id="talk-header-zone"
          className="relative w-full flex items-center justify-between pt-1 sm:pt-2 pb-2 px-1 sm:px-2 border-b border-[rgba(197,160,89,0.15)]"
        >
          {/* Back button: ← only (REMOVE the word "HOME", keep tappable ArrowLeft) */}
          <div className="z-10 flex items-center space-x-2">
            <motion.button
              id="talk-back-button"
              onClick={() => {
                stopLiveSession();
                voiceLipSync.stopSpeaking();
                if (micControllerRef.current) micControllerRef.current.stop();
                onBack();
              }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              title="Back"
              aria-label="Back"
              className="p-2 sm:p-2.5 rounded-full bg-[#1A0408]/90 border border-[rgba(197,160,89,0.35)] text-[#C5A059] hover:text-[#E6D5B8] hover:border-[rgba(197,160,89,0.7)] backdrop-blur-md shadow-md transition-all cursor-pointer flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
          </div>

          {/* Centered Title & Subtitle */}
          <div className="absolute inset-x-0 flex flex-col items-center justify-center text-center pointer-events-none px-16 sm:px-28">
            <h1
              id="talk-screen-title"
              className="text-sm sm:text-base md:text-lg lg:text-xl tracking-[0.24em] uppercase font-serif text-[#C5A059] font-semibold leading-tight truncate max-w-full"
              style={{
                fontFamily: "'Cinzel', 'Georgia', serif",
                textShadow: '0 0 16px rgba(197,160,89,0.4)',
              }}
            >
              TALK TO NIKLAUS
            </h1>
            <p className="text-[9px] sm:text-[10px] md:text-[11px] tracking-[0.2em] uppercase text-[#E6D5B8]/60 font-sans mt-0.5 whitespace-nowrap">
              LIVE VOICE PRESENCE
            </p>
          </div>

          {/* Right: Blood Counter (🩸 500) */}
          <div className="z-10 flex items-center">
            {/* Blood Counter: 🩸 500 */}
            <div
              id="talk-blood-counter-header"
              className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#1A0408]/90 border border-[rgba(197,160,89,0.35)] shadow-md backdrop-blur-md text-[#E6D5B8]"
              title={`Remaining Blood: ${bloodBalance}`}
            >
              <span className="text-xs sm:text-sm select-none" role="img" aria-label="blood">
                🩸
              </span>
              <span className="font-mono text-xs sm:text-sm font-bold text-[#E6D5B8] tracking-wide">
                {bloodBalance}
              </span>
            </div>
          </div>
        </header>

        {/* =========================================================================
            2. MAIN STAGE: NO CHARACTER PHOTO; DIALOGUE TEXT CENTERED
            (Subtle abstract gothic glow & candlelight atmosphere, NOT a real-person photo)
            ========================================================================= */}
        <main
          id="talk-main-stage"
          className="flex-1 w-full flex flex-col items-center justify-center px-2 py-4 my-auto relative"
        >
          {/* Subtle Abstract Atmospheric Glow (No stock photo, dark gradient + soft candlelight aura) */}
          <div
            className={`absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full pointer-events-none transition-all duration-700 blur-3xl ${
              status === 'speaking'
                ? 'opacity-70 scale-105'
                : status === 'listening'
                ? 'opacity-60 scale-100'
                : 'opacity-30 scale-90'
            }`}
            style={{
              background:
                status === 'speaking'
                  ? 'radial-gradient(circle, rgba(197, 160, 89, 0.28) 0%, rgba(138, 28, 42, 0.25) 50%, transparent 70%)'
                  : status === 'listening'
                  ? 'radial-gradient(circle, rgba(225, 29, 72, 0.25) 0%, rgba(70, 14, 22, 0.3) 50%, transparent 70%)'
                  : 'radial-gradient(circle, rgba(138, 109, 59, 0.18) 0%, rgba(45, 8, 14, 0.2) 60%, transparent 80%)',
            }}
          />

          {/* Centered Dialogue & Live Transcript Box */}
          <div
            id="niklaus-dialogue-box"
            className="relative z-10 w-full max-w-lg px-5 py-6 sm:px-7 sm:py-7 rounded-2xl bg-[#140408]/90 border border-[rgba(197,160,89,0.35)] shadow-[0_16px_45px_rgba(0,0,0,0.85)] backdrop-blur-md text-center transition-all duration-300 min-h-[160px] flex flex-col items-center justify-center space-y-3"
          >
            {/* Subtle Gothic Gold Accent Line */}
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-[#C5A059]/50 to-transparent" />

            {liveTranscripts.length > 0 ? (
              <div className="w-full max-h-60 overflow-y-auto space-y-2.5 px-1 text-left">
                {liveTranscripts.slice(-10).map((bubble) => (
                  <div
                    key={bubble.id}
                    className={`flex flex-col ${
                      bubble.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <span className="text-[9px] uppercase tracking-[0.18em] text-[#C5A059]/70 font-sans mb-0.5 px-1">
                      {bubble.sender === 'user' ? 'You' : 'Niklaus'}
                    </span>
                    <div
                      className={`max-w-[88%] px-3.5 py-2 rounded-xl text-xs sm:text-sm leading-relaxed break-words ${
                        bubble.sender === 'user'
                          ? 'bg-[#2B0812]/90 border border-[#E11D48]/35 text-[#F6E9D7] font-sans'
                          : 'bg-[#1D070C]/95 border border-[rgba(197,160,89,0.35)] text-[#E6D5B8] font-serif italic'
                      }`}
                      style={
                        bubble.sender === 'niklaus'
                          ? { fontFamily: "'Cinzel', 'Georgia', serif" }
                          : undefined
                      }
                    >
                      {bubble.sender === 'niklaus' ? `“${bubble.text}”` : bubble.text}
                    </div>
                  </div>
                ))}
                <div ref={transcriptEndRef} />
              </div>
            ) : (
              <p
                id="niklaus-dialogue-text"
                className="font-serif text-sm sm:text-base md:text-lg italic text-[#E6D5B8] leading-relaxed break-words max-w-md"
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                {isLiveConnecting ? (
                  <span className="text-[#C5A059] not-italic font-sans text-xs sm:text-sm tracking-wider uppercase animate-pulse">
                    Opening live voice channel with Niklaus...
                  </span>
                ) : isLiveActive && status === 'listening' ? (
                  <span className="text-[#E11D48] not-italic font-sans text-xs sm:text-sm tracking-wider uppercase font-medium animate-pulse">
                    {lastUserSpeech ? `“${lastUserSpeech}”` : 'Listening — speak naturally...'}
                  </span>
                ) : status === 'processing' ? (
                  <span className="text-[#C5A059] not-italic font-sans text-xs sm:text-sm tracking-wider uppercase animate-pulse">
                    Niklaus is contemplating what you said...
                  </span>
                ) : (
                  `“${lastNiklausSpeech}”`
                )}
              </p>
            )}

            {/* Subtle Gothic Gold Accent Line */}
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-[#C5A059]/50 to-transparent" />

            {/* Tap to Hear Him Speak / Replay Voice Button (non-live fallback) */}
            {!isLiveActive && status !== 'listening' && status !== 'processing' && (
              <motion.button
                id="talk-replay-voice-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  playNiklausVoice(lastNiklausSpeech);
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Tap to hear Niklaus speak in his British voice"
                aria-label="Listen to voice"
                className="mt-1 flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#20050A]/90 hover:bg-[#320810] border border-[rgba(197,160,89,0.4)] text-[#C5A059] hover:text-[#E6D5B8] text-[11px] sm:text-xs font-serif tracking-wider shadow-sm transition-all cursor-pointer select-none"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>{status === 'speaking' ? 'Speaking (Tap to Replay)' : 'Tap to Hear Him Speak'}</span>
              </motion.button>
            )}
          </div>
        </main>

        {/* =========================================================================
            3. BOTTOM: TAP TO SPEAK + CONTROLS (NO BOTTOM BLOOD BAR)
            ========================================================================= */}
        <footer
          id="talk-controls-zone"
          className="w-full flex flex-col items-center justify-center space-y-3 pb-2 pt-1"
        >
          {/* Status State Label */}
          <div
            id="talk-status-pill"
            className="flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#180409]/85 border border-[rgba(197,160,89,0.25)] backdrop-blur-md"
          >
            {bloodBalance <= 0 && !isLiveActive ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#E11D48]" />
                <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#E11D48] font-sans font-bold">
                  BLOOD DEPLETED — REFILL TO TALK
                </span>
              </>
            ) : isLiveConnecting ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#D97706] animate-pulse" />
                <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#D97706] font-sans font-bold">
                  CONNECTING LIVE VOICE...
                </span>
              </>
            ) : isLiveActive && status === 'speaking' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#C5A059] animate-pulse" />
                <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#C5A059] font-sans font-bold">
                  NIKLAUS IS SPEAKING (SPEAK TO INTERRUPT)
                </span>
              </>
            ) : isLiveActive ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#E11D48] animate-ping" />
                <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#E11D48] font-sans font-bold">
                  LIVE • LISTENING...
                </span>
              </>
            ) : status === 'processing' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#D97706] animate-pulse" />
                <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#D97706] font-sans font-bold">
                  NIKLAUS IS THINKING...
                </span>
              </>
            ) : status === 'speaking' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#C5A059] animate-pulse" />
                <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#C5A059] font-sans font-bold">
                  NIKLAUS IS SPEAKING...
                </span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-[#8A6D3B]" />
                <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#E6D5B8]/85 font-sans font-semibold">
                  TAP TO START LIVE VOICE
                </span>
              </>
            )}
          </div>

          {/* Controls Row: Keyboard | Main Mic Button | Flame/Shop */}
          <div className="relative flex items-center justify-center space-x-6 sm:space-x-8 pt-1">
            {/* Left: Keyboard Input Fallback */}
            <motion.button
              id="talk-keyboard-toggle"
              onClick={() => {
                if (bloodBalance <= 0) {
                  setShowEnergyDepletedModal(true);
                  return;
                }
                setShowKeyboardInput(true);
              }}
              title="Type message instead"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="p-3 rounded-full bg-[#180408] border border-[rgba(197,160,89,0.3)] text-[#C5A059]/80 hover:text-[#C5A059] hover:border-[rgba(197,160,89,0.6)] shadow-md transition-all cursor-pointer"
            >
              <Keyboard className="w-5 h-5" />
            </motion.button>

            {/* Center: Main Interactive Start/Stop Live Voice Button */}
            <div className="relative flex items-center justify-center">
              {/* Listening Ripple Waves */}
              {isLiveActive && status === 'listening' && (
                <motion.div
                  animate={{
                    scale: [1, 1.45 + micAudioLevel * 0.4, 1],
                    opacity: [0.65, 0.1, 0.65],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.4,
                    ease: 'easeInOut',
                  }}
                  className="absolute -inset-3.5 rounded-full border-2 border-[#E11D48] bg-[#E11D48]/15 pointer-events-none"
                />
              )}

              {/* Speaking Aura Waves */}
              {status === 'speaking' && (
                <motion.div
                  animate={{
                    scale: [1, 1.25, 1],
                    opacity: [0.5, 0.1, 0.5],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.8,
                    ease: 'easeInOut',
                  }}
                  className="absolute -inset-3 rounded-full border border-[#C5A059] bg-[#C5A059]/10 pointer-events-none"
                />
              )}

              <motion.button
                id="talk-microphone-button"
                onClick={handleToggleMicrophone}
                whileHover={liveState === 'CONNECTING' ? undefined : { scale: 1.06 }}
                whileTap={liveState === 'CONNECTING' ? undefined : { scale: 0.94 }}
                disabled={
                  liveState === 'CONNECTING' ||
                  (bloodBalance <= 0 && liveState === 'IDLE' && status === 'idle')
                }
                aria-label={
                  liveState === 'CONNECTING'
                    ? 'Connecting live voice'
                    : liveState === 'LISTENING'
                    ? 'Stop live voice'
                    : 'Start live voice'
                }
                className={`relative z-10 w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_10px_35px_rgba(0,0,0,0.85)] ${
                  bloodBalance <= 0 && liveState === 'IDLE' && status === 'idle'
                    ? 'bg-[#150407] text-[#E6D5B8]/30 border-2 border-red-900/40 opacity-70 cursor-not-allowed'
                    : liveState === 'CONNECTING'
                    ? 'bg-gradient-to-tr from-[#2D0910] via-[#5E141F] to-[#8A6D3B] text-[#E6D5B8] border-2 border-[#C5A059]/70 opacity-85 cursor-wait'
                    : liveState === 'LISTENING'
                    ? 'bg-gradient-to-tr from-[#881337] via-[#E11D48] to-[#FB7185] text-white shadow-[0_0_30px_rgba(225,29,72,0.7)] border-2 border-[#FFE4E6] cursor-pointer'
                    : status === 'speaking'
                    ? 'bg-gradient-to-tr from-[#3B0811] via-[#8A6D3B] to-[#C5A059] text-[#120306] shadow-[0_0_26px_rgba(197,160,89,0.55)] border-2 border-[#E6D5B8] cursor-pointer'
                    : status === 'processing'
                    ? 'bg-gradient-to-tr from-[#2D0910] via-[#5E141F] to-[#8A6D3B] text-[#C5A059] border-2 border-[rgba(197,160,89,0.5)] cursor-pointer'
                    : 'bg-gradient-to-tr from-[#1B0509] via-[#350A13] to-[#1B0509] text-[#C5A059] hover:text-[#E6D5B8] border-2 border-[rgba(197,160,89,0.4)] hover:border-[rgba(197,160,89,0.75)] shadow-[0_0_20px_rgba(197,160,89,0.25)] cursor-pointer'
                }`}
              >
                {liveState === 'CONNECTING' ? (
                  <div className="flex flex-col items-center">
                    <Mic className="w-6 h-6 animate-pulse text-[#C5A059]" />
                    <span className="text-[8px] font-sans font-extrabold tracking-wider uppercase mt-0.5 text-[#E6D5B8]">
                      WAIT
                    </span>
                  </div>
                ) : liveState === 'LISTENING' ? (
                  <div className="flex flex-col items-center">
                    <MicOff className="w-6 h-6 animate-pulse" />
                    <span className="text-[9px] font-sans font-extrabold tracking-wider uppercase mt-0.5">
                      STOP
                    </span>
                  </div>
                ) : status === 'speaking' ? (
                  <div className="flex flex-col items-center">
                    <MicOff className="w-6 h-6" />
                    <span className="text-[8px] font-sans font-extrabold tracking-wider uppercase mt-0.5">
                      INTERRUPT
                    </span>
                  </div>
                ) : (
                  <Mic className="w-8 h-8" />
                )}
              </motion.button>
            </div>

            {/* Right: Flame / Shop Refill Action */}
            <motion.button
              id="talk-shop-refill-button"
              onClick={onNavigateToShop}
              title="Refill Blood in Shop"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="p-3 rounded-full bg-[#180408] border border-[rgba(197,160,89,0.3)] text-[#C5A059]/80 hover:text-[#C5A059] hover:border-[rgba(197,160,89,0.6)] shadow-md transition-all cursor-pointer"
            >
              <Flame className="w-5 h-5 text-[#E11D48]" />
            </motion.button>
          </div>

          {/* Reset Memory Option (Cleanly spaced underneath controls, no blood bar) */}
          <motion.button
            id="talk-reset-memory-button"
            onClick={() => setShowResetConfirm(true)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center space-x-1.5 px-3 py-1 rounded-md text-[10px] sm:text-[11px] tracking-[0.18em] uppercase font-serif text-[#C5A059]/70 hover:text-[#C5A059] hover:bg-[#1A0408]/60 transition-all cursor-pointer pt-1"
          >
            <RotateCcw className="w-3 h-3 text-[#C5A059]" />
            <span>RESET MEMORY</span>
          </motion.button>
        </footer>
      </div>

      {/* =========================================================================
          MODALS & OVERLAYS
          ========================================================================= */}

      {/* Notice / Alert Toast */}
      <AnimatePresence>
        {noticeMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 inset-x-4 max-w-md mx-auto z-50 p-3 rounded-xl bg-[#2A0810] border border-[#E11D48]/50 text-xs text-[#E6D5B8] shadow-2xl flex items-center justify-between"
          >
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
              <span>{noticeMessage}</span>
            </div>
            <button
              onClick={() => setNoticeMessage(null)}
              className="text-[#E6D5B8]/60 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset Memory Success Toast */}
      <AnimatePresence>
        {resetSuccessToast && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-16 inset-x-4 max-w-md mx-auto z-50 p-3 rounded-xl bg-[#1A0C05] border border-[#C5A059]/60 text-xs text-[#E6D5B8] shadow-2xl flex items-center space-x-2.5"
          >
            <Check className="w-4 h-4 text-[#C5A059] shrink-0" />
            <span>Niklaus’s personalized memories have been reset to a clean slate.</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset Memory Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <div
            id="reset-memory-modal-overlay"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              className="w-full max-w-sm rounded-2xl p-5 sm:p-6 bg-[#180408] border border-[rgba(197,160,89,0.35)] shadow-[0_16px_50px_rgba(0,0,0,0.9)] text-center flex flex-col items-center"
            >
              <div className="w-11 h-11 rounded-full bg-[#2A0810] border border-[#C5A059]/40 flex items-center justify-center mb-3 text-[#C5A059]">
                <RotateCcw className="w-5 h-5" />
              </div>

              <h3
                className="text-base sm:text-lg font-serif text-[#C5A059] font-semibold mb-2"
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Reset Niklaus's memory?
              </h3>

              <p className="text-xs sm:text-[13px] text-[#E6D5B8]/80 leading-relaxed font-serif mb-5">
                This will remove the memories associated with your conversations and reset his personalized knowledge of you.
              </p>

              <div className="w-full flex items-center space-x-3">
                <button
                  id="reset-memory-cancel-button"
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2 rounded-lg border border-[rgba(197,160,89,0.3)] bg-[#120306] text-xs uppercase tracking-wider font-serif text-[#E6D5B8]/80 hover:text-white hover:border-[rgba(197,160,89,0.6)] transition-all cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  id="reset-memory-confirm-button"
                  onClick={handleConfirmResetMemory}
                  className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[#881337] to-[#B91C1C] text-xs uppercase tracking-wider font-serif font-bold text-white shadow-lg hover:brightness-110 transition-all cursor-pointer"
                >
                  RESET MEMORY
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Insufficient Blood Depleted Modal */}
      <AnimatePresence>
        {showEnergyDepletedModal && (
          <div
            id="energy-depleted-modal-overlay"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              className="w-full max-w-sm rounded-2xl p-5 sm:p-6 bg-[#180408] border border-[#E11D48]/50 shadow-[0_16px_50px_rgba(0,0,0,0.9)] text-center flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#2A0810] border border-[#E11D48]/50 flex items-center justify-center mb-3 text-[#E11D48]">
                <Flame className="w-6 h-6" />
              </div>

              <h3
                className="text-base sm:text-lg font-serif text-[#E6D5B8] font-semibold mb-2"
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Blood Depleted
              </h3>

              <p className="text-xs sm:text-[13px] text-[#E6D5B8]/80 leading-relaxed font-sans mb-5">
                You have run out of blood to sustain communication with Niklaus. Replenish blood drops in the Shop to continue speaking with him.
              </p>

              <div className="w-full flex flex-col space-y-2.5">
                <button
                  onClick={() => {
                    setShowEnergyDepletedModal(false);
                    onNavigateToShop();
                  }}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#881337] to-[#E11D48] text-xs uppercase tracking-wider font-serif font-bold text-white shadow-lg hover:brightness-110 transition-all cursor-pointer flex items-center justify-center space-x-2"
                >
                  <Flame className="w-4 h-4" />
                  <span>REPLENISH IN SHOP</span>
                </button>

                <button
                  onClick={() => setShowEnergyDepletedModal(false)}
                  className="w-full py-2 rounded-lg border border-[rgba(197,160,89,0.3)] bg-[#120306] text-xs uppercase tracking-wider font-serif text-[#C5A059] hover:border-[rgba(197,160,89,0.6)] transition-all cursor-pointer"
                >
                  CLOSE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Keyboard Text Input Fallback Modal */}
      <AnimatePresence>
        {showKeyboardInput && (
          <div
            id="talk-keyboard-modal-overlay"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              className="w-full max-w-md rounded-2xl p-5 bg-[#160408] border border-[rgba(197,160,89,0.4)] shadow-[0_16px_50px_rgba(0,0,0,0.9)] flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[rgba(197,160,89,0.2)]">
                <div className="flex items-center space-x-2">
                  <Keyboard className="w-4 h-4 text-[#C5A059]" />
                  <span
                    className="text-xs uppercase tracking-widest font-serif text-[#C5A059] font-medium"
                    style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                  >
                    Speak by Typing
                  </span>
                </div>
                <button
                  onClick={() => setShowKeyboardInput(false)}
                  className="p-1 rounded-full text-[#E6D5B8]/60 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSendTypedMessage} className="mt-4 flex flex-col space-y-3">
                <textarea
                  value={typedMessage}
                  onChange={(e) => setTypedMessage(e.target.value)}
                  placeholder="Speak your mind to Niklaus..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0D0205] border border-[rgba(197,160,89,0.3)] text-sm text-[#E6D5B8] placeholder-[#E6D5B8]/30 focus:outline-none focus:border-[#C5A059] transition-all resize-none"
                  autoFocus
                />
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowKeyboardInput(false)}
                    className="px-4 py-2 rounded-lg border border-[rgba(197,160,89,0.3)] text-xs uppercase tracking-wider font-serif text-[#E6D5B8]/70 hover:text-white cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={!typedMessage.trim()}
                    className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#881337] via-[#C5A059] to-[#8A6D3B] text-[#120306] font-bold text-xs uppercase tracking-wider font-serif shadow-md hover:brightness-110 disabled:opacity-40 cursor-pointer"
                  >
                    <span>SEND</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

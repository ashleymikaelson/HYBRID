/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { NiklausEmotion, NiklausVoiceStatus } from '../types.ts';
import { LipSyncFrame, voiceLipSync } from '../utils/voiceLipSync.ts';

interface NiklausAnimatedPortraitProps {
  status: NiklausVoiceStatus;
  emotion: NiklausEmotion;
  isCandlelit?: boolean;
}

export const NiklausAnimatedPortrait: React.FC<NiklausAnimatedPortraitProps> = ({
  status,
  emotion,
  isCandlelit = true,
}) => {
  // Lip-sync state from audio engine
  const [lipFrame, setLipFrame] = useState<LipSyncFrame>({
    mouthOpen: 0,
    mouthWidth: 1,
    jawDrop: 0,
    isSpeaking: false,
    intensity: 0,
  });

  // Natural blink state
  const [isBlinking, setIsBlinking] = useState(false);

  // Micro gaze shifting (saccades)
  const [gazeOffset, setGazeOffset] = useState({ x: 0, y: 0 });

  // Breathing & idle motion
  const [breathPhase, setBreathPhase] = useState(0);

  // Subscribe to real-time audio-driven lip sync
  useEffect(() => {
    const unsubscribe = voiceLipSync.subscribe((frame) => {
      setLipFrame(frame);
    });
    return unsubscribe;
  }, []);

  // Natural blinking cycle with occasional double-blinks
  useEffect(() => {
    let blinkTimeout: NodeJS.Timeout;
    let isCancelled = false;

    const triggerBlink = () => {
      if (isCancelled) return;
      setIsBlinking(true);

      setTimeout(() => {
        if (isCancelled) return;
        setIsBlinking(false);

        // 15% chance of a secondary natural double-blink
        if (Math.random() < 0.15) {
          setTimeout(() => {
            if (isCancelled) return;
            setIsBlinking(true);
            setTimeout(() => {
              if (!isCancelled) setIsBlinking(false);
            }, 90);
          }, 120);
        }

        // Schedule next blink in 3.4 to 6.0 seconds
        const nextInterval = 3400 + Math.random() * 2600;
        blinkTimeout = setTimeout(triggerBlink, nextInterval);
      }, 110);
    };

    blinkTimeout = setTimeout(triggerBlink, 2600);

    return () => {
      isCancelled = true;
      clearTimeout(blinkTimeout);
    };
  }, []);

  // Micro-saccades (subtle living gaze variations centered on the camera)
  useEffect(() => {
    const interval = setInterval(() => {
      if (status === 'processing') {
        // Look slightly up and away when contemplating
        setGazeOffset({ x: -1.5, y: -1.8 });
      } else {
        const gx = (Math.random() - 0.5) * 1.8;
        const gy = (Math.random() - 0.5) * 1.2;
        setGazeOffset({ x: gx, y: gy });
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [status]);

  // Breathing animation loop (gentle biological heave)
  useEffect(() => {
    let animId: number;
    const start = performance.now();

    const loop = (now: number) => {
      const elapsed = (now - start) * 0.0014; // ~4.4s period
      setBreathPhase(elapsed);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Head posture and tilt derived from conversational state & emotion
  const getHeadTransform = () => {
    const breathY = Math.sin(breathPhase) * 1.5;
    const breathScale = 1 + Math.sin(breathPhase) * 0.003;

    if (status === 'listening') {
      // Attentive posture, slight forward lean and subtle head tilt
      return `translateY(${breathY - 3}px) scale(${breathScale * 1.015}) rotate(1.1deg)`;
    }
    if (status === 'processing') {
      // Contemplative tilt
      return `translateY(${breathY - 1}px) scale(${breathScale * 0.995}) rotate(-1.5deg)`;
    }
    if (status === 'speaking') {
      // Micro speech nod synchronized with speech intensity
      const speechNod = Math.sin(breathPhase * 4) * (lipFrame.intensity * 2);
      const speechTilt = Math.sin(breathPhase * 2) * (lipFrame.intensity * 1);
      return `translateY(${breathY + speechNod}px) scale(${breathScale}) rotate(${speechTilt}deg)`;
    }
    // Idle living presence
    return `translateY(${breathY}px) scale(${breathScale}) rotate(${Math.sin(breathPhase * 0.5) * 0.5}deg)`;
  };

  // Facial expression styles based on emotion
  const getEmotionStyles = () => {
    switch (emotion) {
      case 'amused':
        return {
          leftBrowY: 0,
          rightBrowY: -3, // Signature Klaus raised right eyebrow
          mouthSmirk: 3.5,
          hybridGlow: false,
        };
      case 'curious':
        return {
          leftBrowY: -2.5,
          rightBrowY: -1,
          mouthSmirk: 1.5,
          hybridGlow: false,
        };
      case 'annoyed':
        return {
          leftBrowY: 1.5,
          rightBrowY: 1.5,
          mouthSmirk: 0,
          hybridGlow: true,
        };
      case 'serious':
        return {
          leftBrowY: 1,
          rightBrowY: 1,
          mouthSmirk: 1,
          hybridGlow: false,
        };
      case 'protective':
        return {
          leftBrowY: -1,
          rightBrowY: -1,
          mouthSmirk: 1.5,
          hybridGlow: false,
        };
      case 'playful':
        return {
          leftBrowY: -1,
          rightBrowY: -2.5,
          mouthSmirk: 4,
          hybridGlow: false,
        };
      case 'surprised':
        return {
          leftBrowY: -3.5,
          rightBrowY: -3.5,
          mouthSmirk: 1,
          hybridGlow: false,
        };
      default:
        return {
          leftBrowY: 0,
          rightBrowY: -1,
          mouthSmirk: 2,
          hybridGlow: false,
        };
    }
  };

  const emotionSettings = getEmotionStyles();
  const mouthOpenPx = lipFrame.mouthOpen * 14;
  const mouthWidthScale = lipFrame.mouthWidth;
  const jawDropPx = lipFrame.jawDrop * 3.5;

  return (
    <div
      id="niklaus-character-frame-wrapper"
      className="relative w-full max-w-[270px] sm:max-w-[320px] md:max-w-[360px] aspect-[3/4] max-h-[38vh] sm:max-h-[44vh] flex items-center justify-center select-none"
    >
      {/* Outer Atmospheric Candlelight & Burgundy Halo */}
      <div
        className={`absolute -inset-3 rounded-3xl pointer-events-none transition-all duration-700 blur-[28px] ${
          status === 'speaking'
            ? 'opacity-85 scale-105'
            : status === 'listening'
            ? 'opacity-65 scale-100'
            : 'opacity-45'
        }`}
        style={{
          background:
            status === 'speaking'
              ? 'radial-gradient(circle, rgba(197, 160, 89, 0.35) 0%, rgba(138, 28, 42, 0.3) 50%, transparent 75%)'
              : status === 'listening'
              ? 'radial-gradient(circle, rgba(179, 139, 70, 0.25) 0%, rgba(70, 14, 22, 0.35) 50%, transparent 75%)'
              : 'radial-gradient(circle, rgba(138, 109, 59, 0.2) 0%, rgba(45, 8, 14, 0.25) 60%, transparent 80%)',
        }}
      />

      {/* Ornate Character Frame (Subtle gold / burgundy border, rounded corners) */}
      <div
        id="niklaus-character-frame"
        className="relative w-full h-full rounded-2xl sm:rounded-3xl p-[2px] shadow-[0_12px_45px_rgba(0,0,0,0.9)] overflow-hidden transition-colors duration-500"
        style={{
          background:
            status === 'speaking'
              ? 'linear-gradient(145deg, #E6D5B8 0%, #8A6D3B 35%, #4A0E17 70%, #C5A059 100%)'
              : status === 'listening'
              ? 'linear-gradient(145deg, #C5A059 0%, #5E141F 45%, #8A6D3B 80%, #2A060B 100%)'
              : 'linear-gradient(145deg, rgba(197,160,89,0.45) 0%, rgba(94,20,31,0.4) 50%, rgba(138,109,59,0.35) 100%)',
        }}
      >
        {/* Inner Chamber & Portrait Container */}
        <div className="relative w-full h-full rounded-[14px] sm:rounded-[22px] overflow-hidden bg-[#0A0204]">
          {/* Authentic Dark Vampire Compound Background with Velvet Burgundy Shadows */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 28%, #2A0810 0%, #140307 55%, #070103 100%)',
            }}
          />

          {/* Candlelight Warmth Overlay */}
          <div
            className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
              isCandlelit ? 'opacity-30' : 'opacity-10'
            }`}
            style={{
              background:
                'radial-gradient(circle at 40% 25%, rgba(212, 175, 55, 0.3) 0%, transparent 60%)',
            }}
          />

          {/* Character Living Movement Container */}
          <div
            className="relative w-full h-full flex flex-col items-center justify-end overflow-hidden transition-transform duration-300 ease-out"
            style={{
              transform: getHeadTransform(),
            }}
          >
            {/* The User-Provided Authentic Character Photograph of Niklaus Mikaelson */}
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src="/Joseph_Morgan_by_Gage_Skidmore_cropped-removebg-preview.png"
                alt="Niklaus Mikaelson"
                className="w-full h-full object-cover object-[center_top] filter brightness-[0.96] contrast-[1.05]"
              />

              {/* Seamless Bottom Gradient to blend chest naturally into the velvet shadows */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(10,2,4,0.95) 0%, rgba(10,2,4,0.5) 12%, transparent 35%)',
                }}
              />

              {/* LIVING FACIAL ACTING OVERLAY (Carefully aligned to Joseph Morgan reference face) */}
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center">
                {/* 1. EYES & EYELIDS LAYER (Aligned to eyes at ~33.5% from top) */}
                <div
                  className="absolute top-[33.5%] left-1/2 -translate-x-1/2 w-[34%] h-[6%] flex items-center justify-between px-0.5"
                  style={{
                    transform: `translate(${gazeOffset.x}px, ${gazeOffset.y}px)`,
                    transition: 'transform 0.4s ease-out',
                  }}
                >
                  {/* Left Eye (Niklaus's Right) */}
                  <div className="relative w-[35%] h-full flex items-center justify-center overflow-hidden">
                    {/* Natural blink closure */}
                    <div
                      className="absolute inset-0 bg-[#32231b] rounded-full transition-transform duration-75 origin-top"
                      style={{
                        transform: isBlinking ? 'scaleY(1)' : 'scaleY(0)',
                        opacity: isBlinking ? 0.98 : 0,
                      }}
                    />
                    {/* Living eye spark */}
                    <div
                      className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                      style={{
                        background: emotionSettings.hybridGlow
                          ? 'radial-gradient(circle, #f59e0b 0%, #b45309 70%, transparent 100%)'
                          : 'radial-gradient(circle, rgba(230, 245, 255, 0.75) 0%, transparent 80%)',
                        boxShadow: emotionSettings.hybridGlow ? '0 0 6px #f59e0b' : 'none',
                        transform: `translate(${gazeOffset.x * 0.5}px, ${gazeOffset.y * 0.5}px)`,
                      }}
                    />
                  </div>

                  {/* Right Eye (Niklaus's Left) */}
                  <div className="relative w-[35%] h-full flex items-center justify-center overflow-hidden">
                    <div
                      className="absolute inset-0 bg-[#32231b] rounded-full transition-transform duration-75 origin-top"
                      style={{
                        transform: isBlinking ? 'scaleY(1)' : 'scaleY(0)',
                        opacity: isBlinking ? 0.98 : 0,
                      }}
                    />
                    <div
                      className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                      style={{
                        background: emotionSettings.hybridGlow
                          ? 'radial-gradient(circle, #f59e0b 0%, #b45309 70%, transparent 100%)'
                          : 'radial-gradient(circle, rgba(230, 245, 255, 0.75) 0%, transparent 80%)',
                        boxShadow: emotionSettings.hybridGlow ? '0 0 6px #f59e0b' : 'none',
                        transform: `translate(${gazeOffset.x * 0.5}px, ${gazeOffset.y * 0.5}px)`,
                      }}
                    />
                  </div>
                </div>

                {/* 2. DYNAMIC BROWS OVERLAY (Subtle brow movement at ~29.5%) */}
                <div className="absolute top-[29.5%] left-1/2 -translate-x-1/2 w-[38%] h-[3%] flex justify-between px-1">
                  <div
                    className="w-[42%] h-[2px] bg-gradient-to-r from-transparent via-[#2b1810]/35 to-transparent rounded-full transition-all duration-300"
                    style={{
                      transform: `translateY(${emotionSettings.leftBrowY}px)`,
                    }}
                  />
                  <div
                    className="w-[42%] h-[2px] bg-gradient-to-r from-transparent via-[#2b1810]/35 to-transparent rounded-full transition-all duration-300"
                    style={{
                      transform: `translateY(${emotionSettings.rightBrowY}px)`,
                    }}
                  />
                </div>

                {/* 3. AUDIO-DRIVEN LIP-SYNC MOUTH LAYER (Aligned to mouth at ~46.2%) */}
                <div
                  className="absolute top-[46.2%] left-1/2 -translate-x-1/2 w-[22%] h-[5.5%] flex flex-col items-center justify-center"
                  style={{
                    transform: `translateY(${jawDropPx}px) scaleX(${mouthWidthScale})`,
                    transition: lipFrame.isSpeaking ? 'none' : 'all 0.2s ease-out',
                  }}
                >
                  {lipFrame.isSpeaking && mouthOpenPx > 0.8 ? (
                    /* Speaking State: Audio-responsive lip opening */
                    <div
                      className="relative w-full rounded-[45%] flex items-center justify-center overflow-hidden transition-all duration-75"
                      style={{
                        height: `${Math.max(3.5, mouthOpenPx)}px`,
                        background:
                          'radial-gradient(ellipse at center, #1a060a 0%, #2e0c13 60%, #46141e 100%)',
                        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.85), 0 0 4px rgba(70, 20, 30, 0.4)',
                        borderTop: '1px solid rgba(138, 50, 60, 0.65)',
                        borderBottom: '1px solid rgba(110, 35, 45, 0.7)',
                        transform: `rotate(${emotionSettings.mouthSmirk * 0.3}deg)`,
                      }}
                    >
                      {/* Subtle hint of teeth on open vowels */}
                      {mouthOpenPx > 4.5 && (
                        <div className="absolute top-0 w-[55%] h-[2px] bg-gradient-to-r from-transparent via-[#ded4c9]/80 to-transparent rounded-b-[1px] opacity-70" />
                      )}
                      <div className="w-[50%] h-[50%] bg-[#100305] rounded-full blur-[1px]" />
                    </div>
                  ) : (
                    /* Idle State: Natural resting lip line with signature smirk */
                    <div
                      className="w-full h-[3px] flex items-center justify-center transition-all duration-300"
                      style={{
                        transform: `rotate(${emotionSettings.mouthSmirk * 0.5}deg)`,
                      }}
                    >
                      <div className="w-[85%] h-[1.5px] bg-gradient-to-r from-transparent via-[#3a141b]/40 to-transparent rounded-full" />
                    </div>
                  )}
                </div>
              </div>

              {/* Atmospheric Soft Light Flare while speaking */}
              {status === 'speaking' && (
                <div
                  className="absolute top-[35%] right-[25%] w-14 h-14 rounded-full pointer-events-none blur-xl transition-opacity duration-200"
                  style={{
                    opacity: 0.12 + lipFrame.intensity * 0.2,
                    background: 'radial-gradient(circle, rgba(212, 175, 55, 0.35) 0%, transparent 70%)',
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

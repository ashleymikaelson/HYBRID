/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { SplashScreenProps } from '../types.ts';

/**
 * Screen 01 — HYBRID Splash Screen
 * 
 * Strict Single-View Gothic Aesthetic:
 * - Deep muted burgundy background with subtle atmospheric vignette
 * - Metallic gold "𝙷𝚈𝙱𝚁𝙸𝙳" logo with delicate candlelight-like warmth
 * - Tagline: "A little bit of wolf, a little bit of magic"
 * - Restrained, cinematic animations and smoky exit transition
 * - Strictly NO buttons, navigation bars, or secondary clutter on this screen
 */
export const HybridSplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  displayDurationMs = 5200,
}) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Schedule transition to next screen after deliberate cinematic pause
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, displayDurationMs);

    // Call onComplete after exit smoke/fade duration
    const completeTimer = setTimeout(() => {
      onComplete();
    }, displayDurationMs + 1000);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [displayDurationMs, onComplete]);

  // Allow a gentle tap anywhere on the canvas to smoothly exit early if desired
  const handleDirectTransition = () => {
    if (!isExiting) {
      setIsExiting(true);
      setTimeout(() => {
        onComplete();
      }, 900);
    }
  };

  return (
    <div
      id="hybrid-splash-screen"
      onClick={handleDirectTransition}
      className="relative w-screen h-screen overflow-hidden flex flex-col items-center justify-center cursor-default select-none"
      style={{
        backgroundColor: '#140307',
      }}
    >
      {/* Deep Burgundy Gothic Atmospheric Background from Elegant Dark Theme */}
      <motion.div
        id="splash-burgundy-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, var(--burgundy-deep) 0%, var(--burgundy-dark) 100%)',
        }}
      />

      {/* Atmospheric Micro-Noise Texture */}
      <div
        id="splash-noise-texture"
        className="absolute inset-0 pointer-events-none elegant-dark-grain opacity-[0.035]"
      />

      {/* Atmospheric Subtle Candlelight Warmth Bloom */}
      <motion.div
        id="splash-candlelight-glow"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: [0, 0.35, 0.45, 0.38], scale: 1 }}
        transition={{
          opacity: { delay: 1.2, duration: 2.2, ease: 'easeInOut' },
          scale: { delay: 1.0, duration: 2.5, ease: 'easeOut' },
        }}
        className="absolute w-[360px] h-[360px] sm:w-[520px] sm:h-[520px] rounded-full pointer-events-none blur-[80px] sm:blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(197, 160, 89, 0.18) 0%, rgba(43, 8, 12, 0.25) 60%, transparent 85%)',
        }}
      />

      {/* Atmospheric Subtle Smoke / Gothic Mist Drift */}
      <div
        id="splash-smoke-layer"
        className="absolute inset-0 pointer-events-none mix-blend-screen overflow-hidden atmospheric-drift"
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="splash-gothic-mist" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012"
              numOctaves="4"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="20"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <rect
            width="100%"
            height="100%"
            fill="rgba(43, 8, 12, 0.35)"
            filter="url(#splash-gothic-mist)"
          />
        </svg>
      </div>

      {/* Elegant Dark Radial Vignette */}
      <div
        id="splash-cinematic-vignette"
        className="absolute inset-0 pointer-events-none z-[5] elegant-dark-vignette"
      />

      {/* Core Centerpiece Content: HYBRID Logo & Divided Tagline */}
      <div
        id="splash-centerpiece-container"
        className="relative z-10 flex flex-col items-center justify-center px-6 max-w-xl text-center"
      >
        {/* Main Logo Box: "𝙷𝚈𝙱𝚁𝙸𝙳" */}
        <motion.div
          id="hybrid-logo-wrapper"
          initial={{ opacity: 0, y: 4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            delay: 0.8,
            duration: 1.8,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative flex items-center justify-center mb-6 sm:mb-8"
        >
          {/* Subtle warm candlelight glow underlayer */}
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.35, 0.5, 0.42] }}
            transition={{
              delay: 1.8,
              duration: 2.0,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 select-none blur-[18px] sm:blur-[24px] text-[#C5A059] font-normal leading-none pointer-events-none"
            style={{
              fontSize: 'clamp(3.5rem, 11vw, 110px)',
              letterSpacing: '0.05em',
            }}
          >
            𝙷𝚈𝙱𝚁𝙸𝙳
          </motion.span>

          {/* Dominant Gold Metallic Lettering */}
          <h1
            id="hybrid-logo-text"
            className="relative font-normal leading-none tracking-[0.05em] hybrid-logo-elegant candlelight-glow"
            style={{
              fontSize: 'clamp(3.5rem, 11vw, 110px)',
              color: 'var(--gold-metallic)',
            }}
          >
            𝙷𝚈𝙱𝚁𝙸𝙳
          </h1>
        </motion.div>

        {/* Tagline Box: Border divider and soft gold italic typography */}
        <motion.div
          id="hybrid-tagline-box"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 2.4,
            duration: 1.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="w-[min(400px,90vw)] pt-5 sm:pt-6 border-t border-[rgba(197,160,89,0.15)] flex justify-center items-center"
        >
          <p
            id="hybrid-tagline"
            className="text-[14px] sm:text-[16px] md:text-[18px] font-normal leading-relaxed tracking-[0.32em] sm:tracking-[0.35em] italic opacity-85 text-[#E6D5B8]"
            style={{
              fontFamily: "'Georgia', 'Times New Roman', serif",
              textShadow: '0 2px 12px rgba(0, 0, 0, 0.8)',
            }}
          >
            A little bit of wolf, a little bit of magic
          </p>
        </motion.div>
      </div>

      {/* Subtle Smoky/Fade Transition Overlay When Leaving Screen 01 */}
      <motion.div
        id="splash-exit-smoky-veil"
        initial={{ opacity: 0 }}
        animate={{ opacity: isExiting ? 1 : 0 }}
        transition={{ duration: 0.95, ease: [0.4, 0, 0.2, 1] }}
        className="absolute inset-0 pointer-events-none z-30"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(18, 4, 8, 0.92) 0%, rgba(10, 2, 4, 0.98) 70%, #060102 100%)',
          backdropFilter: isExiting ? 'blur(8px)' : 'none',
        }}
      />
    </div>
  );
};

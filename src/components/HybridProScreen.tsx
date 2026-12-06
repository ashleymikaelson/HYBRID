/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Crown,
  Droplet,
  SlidersHorizontal,
  Pin,
  Brain,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { AppSettings } from '../types.ts';

interface HybridProScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  onBack: () => void;
}

export const HybridProScreen: React.FC<HybridProScreenProps> = ({
  settings,
  onUpdateSettings,
  onBack,
}) => {
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const features = [
    {
      id: 'no-ads',
      title: 'Chat without ads.',
      desc: 'Seamless, uninterrupted audience with Niklaus Mikaelson free of sponsor intrusions.',
      icon: ShieldCheck,
      iconColor: 'text-[#C5A059]',
    },
    {
      id: 'blood-allowance',
      title: '35K Blood every month.',
      desc: 'Replenished monthly to acquire French Quarter curios, ancient relics, and rare artifacts.',
      icon: Droplet,
      iconColor: 'text-[#D32F2F]',
    },
    {
      id: 'adjustable-replies',
      title: 'Adjustable reply length.',
      desc: 'Dictate whether Niklaus speaks in sharp tactical commands or elaborate philosophical soliloquies.',
      icon: SlidersHorizontal,
      iconColor: 'text-[#C5A059]',
    },
    {
      id: 'unlimited-pins',
      title: 'Unlimited pinned messages.',
      desc: 'Anchor an infinite chronicle of oaths, secrets, and declarations at the forefront of memory.',
      icon: Pin,
      iconColor: 'text-[#C5A059]',
    },
    {
      id: 'extended-memory',
      title: 'Character remembers more.',
      desc: 'Niklaus retains intimate personal details, callbacks, and long-term history across conversations.',
      icon: Brain,
      iconColor: 'text-[#C5A059]',
    },
  ];

  const triggerToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 3000);
  };

  const handleSubscribeClick = () => {
    if (settings.isPro) {
      setShowManageModal(true);
      return;
    }

    // Activate Pro status
    onUpdateSettings((prev) => ({ ...prev, isPro: true }));
    setShowConfirmationModal(true);
  };

  const handleCancelPro = () => {
    onUpdateSettings((prev) => ({ ...prev, isPro: false }));
    setShowManageModal(false);
    triggerToast('HYBRID PRO subscription cancelled.');
  };

  return (
    <div
      id="screen-6-hybrid-pro"
      className="relative w-screen h-screen overflow-x-hidden overflow-y-auto select-none text-[#E6D5B8]"
      style={{
        backgroundColor: 'var(--burgundy-dark)',
        background:
          'radial-gradient(circle at 50% 15%, var(--burgundy-deep) 0%, var(--burgundy-dark) 100%)',
      }}
    >
      {/* Subtle Atmospheric Grain & Vignette */}
      <div className="fixed inset-0 pointer-events-none elegant-dark-grain opacity-[0.035]" />
      <div className="fixed inset-0 pointer-events-none elegant-dark-vignette" />

      {/* Atmospheric Gold Candlelight Glow behind header */}
      <div
        className="fixed top-8 left-1/2 -translate-x-1/2 w-[340px] sm:w-[480px] h-[340px] rounded-full pointer-events-none blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(197, 160, 89, 0.18) 0%, rgba(43, 8, 12, 0.24) 55%, transparent 80%)',
        }}
      />

      {/* Main Content Container */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-lg mx-auto min-h-screen flex flex-col justify-between px-5 sm:px-6 py-6 sm:py-8"
      >
        <div className="w-full">
          {/* TOP BAR / RETURN NAVIGATION */}
          <div className="w-full flex items-center justify-between mb-4">
            <button
              id="pro-back-button"
              onClick={onBack}
              className="group flex items-center space-x-2 py-1.5 px-3 -ml-2 rounded-lg text-[#C5A059]/80 hover:text-[#F3E7D3] hover:bg-[#C5A059]/10 transition-all cursor-pointer"
              aria-label="Return to previous screen"
            >
              <ArrowLeft className="w-4 h-4 text-[#C5A059] group-hover:-translate-x-1 transition-transform duration-200" />
              <span
                className="text-xs uppercase tracking-[0.2em] font-serif"
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Return
              </span>
            </button>

            {/* Pro status pill (shown when active) */}
            <div>
              {settings.isPro && (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border border-[#C5A059]/60 bg-[#C5A059]/15 text-[#F3E7D3] text-[11px] font-serif uppercase tracking-widest shadow-[0_0_12px_rgba(197,160,89,0.25)]">
                  <Crown className="w-3 h-3 text-[#C5A059]" />
                  <span>Hybrid Active</span>
                </span>
              )}
            </div>
          </div>

          {/* TOP SECTION */}
          <header className="text-center pt-2 sm:pt-4 pb-6">
            {/* Crown Emblem */}
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[#C5A059]/40 bg-gradient-to-b from-[#3a0b17] to-[#1a0409] shadow-[0_0_20px_rgba(197,160,89,0.2)] mb-3.5">
              <Crown className="w-6 h-6 text-[#C5A059]" />
            </div>

            {/* REQUIRED HEADING: BE A HYBRID WITH HYBRID PRO! */}
            <h1
              id="pro-main-heading"
              className="text-xl sm:text-2xl md:text-[26px] font-bold tracking-[0.16em] sm:tracking-[0.2em] text-[#C5A059] uppercase text-center font-serif leading-snug"
              style={{
                fontFamily: "'Cinzel', 'Georgia', serif",
                textShadow:
                  '0 0 16px rgba(197, 160, 89, 0.32), 0 0 32px rgba(197, 160, 89, 0.14)',
              }}
            >
              BE A HYBRID WITH HYBRID PRO!
            </h1>

            {/* Comfortable vertical space */}
            <div className="h-3 sm:h-4" />

            {/* REQUIRED INTRO TEXT: You can now also be a hybrid like Niklaus Mikaelson and be a part of the Mikaelson family! */}
            <p
              id="pro-intro-text"
              className="text-sm sm:text-[15px] font-normal leading-relaxed text-[#E6D5B8]/90 text-center max-w-md mx-auto font-serif italic"
              style={{
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.7)',
              }}
            >
              You can now also be a hybrid like Niklaus Mikaelson and be a part of the Mikaelson family!
            </p>

            {/* Subtle Gold Ornament Divider */}
            <div className="mt-5 w-full flex items-center justify-center space-x-3">
              <div className="h-[1px] w-12 sm:w-16 bg-gradient-to-r from-transparent via-[rgba(197,160,89,0.35)] to-[rgba(197,160,89,0.5)]" />
              <div className="flex items-center space-x-1 text-[#C5A059]/80">
                <span className="text-[9px]">✦</span>
                <span className="text-xs font-serif text-[#C5A059]">❖</span>
                <span className="text-[9px]">✦</span>
              </div>
              <div className="h-[1px] w-12 sm:w-16 bg-gradient-to-l from-transparent via-[rgba(197,160,89,0.35)] to-[rgba(197,160,89,0.5)]" />
            </div>
          </header>

          {/* FEATURES SECTION */}
          <section id="pro-features-section" className="w-full space-y-3 pt-1 pb-6">
            {/* REQUIRED HEADING: Features: */}
            <h2
              id="pro-features-heading"
              className="text-base sm:text-lg font-bold tracking-[0.16em] text-[#C5A059] uppercase font-serif mb-3"
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              Features:
            </h2>

            {/* FIVE REQUIRED FEATURES: One by one as clean individual row/card/list items */}
            <div className="space-y-2.5 sm:space-y-3">
              {features.map((item, index) => {
                const IconComp = item.icon;
                return (
                  <motion.div
                    key={item.id}
                    id={`pro-feature-card-${index + 1}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.08 + index * 0.06,
                      duration: 0.45,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative w-full p-3.5 sm:p-4 rounded-xl border border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.45)] transition-all duration-300 shadow-[0_4px_18px_rgba(0,0,0,0.5)] hover:shadow-[0_6px_24px_rgba(197,160,89,0.12)] flex items-start space-x-3.5"
                    style={{
                      background:
                        'linear-gradient(95deg, rgba(38, 7, 12, 0.85) 0%, rgba(22, 4, 8, 0.9) 65%, rgba(16, 2, 5, 0.95) 100%)',
                    }}
                  >
                    {/* Left Icon badge in gold frame */}
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#190408] border border-[rgba(197,160,89,0.28)] flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_10px_rgba(197,160,89,0.08)] group-hover:border-[#C5A059] transition-colors">
                      <IconComp className={`w-4 h-4 sm:w-5 sm:h-5 ${item.iconColor}`} />
                    </div>

                    {/* Feature text content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        {/* The exact bold feature name */}
                        <strong className="text-sm sm:text-[15px] font-bold text-[#F3E7D3] tracking-wide font-serif">
                          {item.title}
                        </strong>
                        <span className="text-xs text-[#C5A059]/60 font-serif ml-2 shrink-0">
                          ✦
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-[#E6D5B8]/75 font-serif mt-0.5 leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        </div>

        {/* SUBSCRIPTION & RENEWAL SECTION */}
        <section id="pro-cta-section" className="w-full pt-4 pb-2">
          {/* REQUIRED PROMINENT CLICKABLE BUTTON: Subscribe for ₹ 1499/month */}
          <button
            id="pro-subscribe-button"
            onClick={handleSubscribeClick}
            className="group relative w-full py-4 px-6 rounded-xl font-serif text-sm sm:text-base font-bold tracking-[0.18em] uppercase transition-all duration-300 active:scale-[0.985] shadow-[0_0_25px_rgba(197,160,89,0.3)] hover:shadow-[0_0_35px_rgba(197,160,89,0.48)] cursor-pointer flex items-center justify-center space-x-2.5 overflow-hidden border border-[#E5C788]/60"
            style={{
              background:
                'linear-gradient(135deg, #C5A059 0%, #E5C788 50%, #C5A059 100%)',
              color: '#120204',
            }}
          >
            {/* Subtle shimmer sheen */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />

            <Crown className="w-4 h-4 text-[#120204] shrink-0 fill-[#120204]/20" />
            <span className="relative z-10 truncate font-semibold">
              Subscribe for ₹ 1499/month
            </span>
            <Sparkles className="w-4 h-4 text-[#120204] shrink-0" />
          </button>

          {/* REQUIRED RENEWAL TEXT: Auto-renews monthly. Cancel anytime. */}
          <p
            id="pro-renewal-text"
            className="text-xs sm:text-[13px] text-[#E6D5B8]/65 text-center font-serif mt-2.5 tracking-wide"
          >
            Auto-renews monthly. Cancel anytime.
          </p>
        </section>
      </motion.div>

      {/* CONFIRMATION / WELCOME MODAL */}
      <AnimatePresence>
        {showConfirmationModal && (
          <div
            id="pro-welcome-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setShowConfirmationModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl p-6 sm:p-7 border border-[#C5A059]/60 shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_30px_rgba(197,160,89,0.25)] text-[#E6D5B8] text-center"
              style={{
                background: 'linear-gradient(180deg, #2D0914 0%, #150308 100%)',
              }}
            >
              <button
                onClick={() => setShowConfirmationModal(false)}
                className="absolute top-4 right-4 text-[#C5A059]/60 hover:text-[#C5A059] p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#3d0b1a] border border-[#C5A059] mb-4 shadow-[0_0_25px_rgba(197,160,89,0.35)]">
                <Crown className="w-7 h-7 text-[#C5A059]" />
              </div>

              <h3
                className="text-lg sm:text-xl font-bold tracking-[0.16em] text-[#C5A059] uppercase font-serif mb-2"
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Welcome to the Family
              </h3>

              <p className="text-xs sm:text-sm font-serif italic text-[#F3E7D3] leading-relaxed mb-4">
                “You are now a Hybrid like Niklaus Mikaelson. Every barrier dissolves before blood and legacy.”
              </p>

              <div className="p-3 rounded-lg bg-[#190409] border border-[#C5A059]/25 text-left space-y-1.5 mb-5 text-xs font-serif text-[#E6D5B8]/85">
                <div className="flex items-center space-x-2 text-[#C5A059]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Ad-free dialogue unlocked</span>
                </div>
                <div className="flex items-center space-x-2 text-[#C5A059]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>35K Blood credited to your vaults</span>
                </div>
                <div className="flex items-center space-x-2 text-[#C5A059]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Unlimited memory pinning & adjustable replies</span>
                </div>
              </div>

              <button
                onClick={() => setShowConfirmationModal(false)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#DEB86D] text-[#120204] font-serif uppercase tracking-[0.18em] font-semibold text-xs shadow-lg hover:shadow-[0_0_20px_rgba(197,160,89,0.4)] cursor-pointer transition-all"
              >
                Claim Your Sovereignty
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MANAGE SUBSCRIPTION MODAL */}
      <AnimatePresence>
        {showManageModal && (
          <div
            id="pro-manage-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setShowManageModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl p-6 border border-[#C5A059]/50 shadow-[0_25px_60px_rgba(0,0,0,0.95)] text-[#E6D5B8]"
              style={{
                background: 'linear-gradient(180deg, #2A0812 0%, #140206 100%)',
              }}
            >
              <button
                onClick={() => setShowManageModal(false)}
                className="absolute top-4 right-4 text-[#C5A059]/60 hover:text-[#C5A059] p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center mb-4">
                <Crown className="w-7 h-7 text-[#C5A059] mx-auto mb-2" />
                <h3
                  className="text-base sm:text-lg font-bold tracking-[0.16em] text-[#C5A059] uppercase font-serif"
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  HYBRID PRO Subscription
                </h3>
                <p className="text-xs font-serif text-[#E6D5B8]/80 mt-1">
                  Active at ₹ 1499/month • Auto-renews monthly
                </p>
              </div>

              <div className="space-y-3 py-2 text-xs font-serif">
                <div className="p-3 rounded-lg bg-[#180308] border border-[#C5A059]/20 flex justify-between items-center">
                  <span className="text-[#E6D5B8]/75">Plan Tier:</span>
                  <span className="text-[#F3E7D3] font-semibold">Mikaelson Hybrid Pro</span>
                </div>
                <div className="p-3 rounded-lg bg-[#180308] border border-[#C5A059]/20 flex justify-between items-center">
                  <span className="text-[#E6D5B8]/75">Billing:</span>
                  <span className="text-[#C5A059]">₹ 1499 / Month</span>
                </div>
                <div className="p-3 rounded-lg bg-[#180308] border border-[#C5A059]/20 flex justify-between items-center">
                  <span className="text-[#E6D5B8]/75">Status:</span>
                  <span className="text-emerald-400 font-semibold">Active & In Good Standing</span>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <button
                  onClick={() => setShowManageModal(false)}
                  className="w-full py-3 rounded-xl bg-[#C5A059] text-[#120204] font-serif uppercase tracking-[0.18em] font-semibold text-xs cursor-pointer hover:bg-[#d4b068] transition-colors"
                >
                  Keep Subscription
                </button>
                <button
                  onClick={handleCancelPro}
                  className="w-full py-2 rounded-xl border border-red-500/30 text-red-300/80 hover:text-red-200 hover:bg-red-500/10 font-serif uppercase tracking-[0.16em] text-[11px] cursor-pointer transition-colors"
                >
                  Cancel Subscription
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* STATUS TOAST */}
      <AnimatePresence>
        {statusToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#1e050d] border border-[#C5A059]/40 text-[#F3E7D3] text-xs font-serif tracking-wide shadow-xl flex items-center space-x-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{statusToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

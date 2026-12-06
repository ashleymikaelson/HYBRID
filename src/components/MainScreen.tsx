/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  User,
  Mic,
  MessageSquare,
  Bookmark,
  Settings,
  ShoppingBag,
  ChevronRight,
  Sparkles,
  Crown,
} from 'lucide-react';
import { ActiveModal, PresenceSituation } from '../types.ts';
import { PRESENCE_CONFIGS } from '../data/niklausData.ts';
import { NiklausModals } from './NiklausModals.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';

interface MainScreenProps {
  onReplaySplash: () => void;
  onNavigateToAccount: () => void;
  onNavigateToMemory: () => void;
  onNavigateToSettings: () => void;
  onNavigateToPro?: () => void;
  onNavigateToShop: () => void;
  onNavigateToChat: () => void;
  onNavigateToTalk: () => void;
}

export const MainScreen: React.FC<MainScreenProps> = ({
  onReplaySplash,
  onNavigateToAccount,
  onNavigateToMemory,
  onNavigateToSettings,
  onNavigateToPro,
  onNavigateToShop,
  onNavigateToChat,
  onNavigateToTalk,
}) => {
  const { t } = useLanguage();
  const { isLight } = useTheme();
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [candleFlicker, setCandleFlicker] = useState(true);

  // Dynamic Presence state
  const [currentSituation, setCurrentSituation] = useState<PresenceSituation>('first_visit');
  const [showPresenceMenu, setShowPresenceMenu] = useState(false);

  // Determine initial situational presence automatically
  useEffect(() => {
    try {
      const now = new Date();
      const currentHour = now.getHours();
      const visits = parseInt(localStorage.getItem('hybrid_visit_count') || '0', 10);
      const lastVisitTime = localStorage.getItem('hybrid_last_visit_time');

      localStorage.setItem('hybrid_visit_count', (visits + 1).toString());
      localStorage.setItem('hybrid_last_visit_time', now.getTime().toString());

      if (currentHour >= 23 || currentHour < 5) {
        setCurrentSituation('late_night');
      } else if (visits === 0) {
        setCurrentSituation('first_visit');
      } else if (lastVisitTime && now.getTime() - parseInt(lastVisitTime, 10) < 600000) {
        setCurrentSituation('returning_soon');
      } else if (lastVisitTime && now.getTime() - parseInt(lastVisitTime, 10) > 86400000 * 4) {
        setCurrentSituation('long_absence');
      } else if (visits > 4) {
        setCurrentSituation('frequent_user');
      } else {
        setCurrentSituation('first_visit');
      }
    } catch {
      // Fallback
      setCurrentSituation('first_visit');
    }
  }, []);

  const currentPresence = PRESENCE_CONFIGS[currentSituation] || PRESENCE_CONFIGS.first_visit;
  const activeQuote =
    (t.home.presence as Record<string, string>)[`${currentSituation}_quote`] ||
    currentPresence.quote;

  const mainCards = [
    {
      id: 'account' as const,
      title: t.home.accountCard,
      icon: User,
    },
    {
      id: 'talk' as const,
      title: t.home.talkCard,
      icon: Mic,
    },
    {
      id: 'chat' as const,
      title: t.home.chatCard,
      icon: MessageSquare,
    },
    {
      id: 'memory' as const,
      title: t.home.memoryCard,
      icon: Bookmark,
    },
  ];

  return (
    <div
      id="hybrid-home-screen"
      className={`relative w-screen h-screen overflow-x-hidden overflow-y-auto select-none transition-colors duration-500 ${
        isLight ? 'bg-[#F4EFE6] text-[#291319]' : 'bg-[#0e0306] text-[#E6D5B8]'
      }`}
      style={{
        backgroundImage: isLight
          ? 'radial-gradient(circle at 50% 15%, #fffbf2 0%, #f3eee3 55%, #eae2d3 100%)'
          : 'radial-gradient(circle at 50% 20%, var(--burgundy-deep) 0%, var(--burgundy-dark) 100%)',
      }}
    >
      {/* Subtle Atmospheric Grain & Vignette */}
      <div className={`fixed inset-0 pointer-events-none elegant-dark-grain ${isLight ? 'opacity-[0.02]' : 'opacity-[0.035]'}`} />
      <div className={`fixed inset-0 pointer-events-none ${isLight ? 'opacity-20' : 'elegant-dark-vignette'}`} />

      {/* Atmospheric Candlelight Glow behind header */}
      <div
        className={`fixed top-12 left-1/2 -translate-x-1/2 w-[340px] sm:w-[480px] h-[340px] rounded-full pointer-events-none blur-[90px] ${
          candleFlicker ? 'candlelight-glow' : ''
        }`}
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(138, 109, 59, 0.12) 0%, rgba(200, 160, 100, 0.14) 55%, transparent 80%)'
            : 'radial-gradient(circle, rgba(197, 160, 89, 0.16) 0%, rgba(43, 8, 12, 0.22) 55%, transparent 80%)',
        }}
      />

      {/* Main Home Screen Container */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md mx-auto min-h-screen flex flex-col justify-between px-5 py-6 sm:py-8"
      >
        {/* TOP SECTION */}
        <header className="flex flex-col items-center text-center pt-2 sm:pt-4">
          {/* Character Name */}
          <h1
            id="character-name-heading"
            className={`text-2xl sm:text-[28px] font-normal tracking-[0.24em] uppercase transition-colors ${
              isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
            }`}
            style={{
              fontFamily: "'Cinzel', 'Georgia', serif",
              textShadow: isLight
                ? '0 0 16px rgba(138, 109, 59, 0.2), 0 2px 8px rgba(138, 109, 59, 0.12)'
                : '0 0 16px rgba(197, 160, 89, 0.28), 0 0 32px rgba(197, 160, 89, 0.12)',
            }}
          >
            NIKLAUS MIKAELSON
          </h1>

          {/* Elegant Short Character Introduction */}
          <p
            id="character-introduction"
            className={`mt-2.5 text-xs sm:text-[13px] font-normal leading-relaxed max-w-sm tracking-[0.02em] font-serif transition-colors ${
              isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/80'
            }`}
            style={{
              textShadow: isLight ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.7)',
            }}
          >
            <span className={`${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'} tracking-[0.16em] uppercase text-[11px] sm:text-xs font-semibold`}>
              {t.home.originalHybrid}
            </span>
            <br />
            {t.home.characterIntro}
          </p>

          {/* Subtle Gold Ornament / Divider */}
          <div
            id="gold-ornament-divider"
            className="mt-3.5 sm:mt-4 w-full flex items-center justify-center space-x-3"
          >
            <div className={`h-[1px] w-14 sm:w-20 bg-gradient-to-r from-transparent ${
              isLight
                ? 'via-[rgba(138,109,59,0.35)] to-[rgba(138,109,59,0.5)]'
                : 'via-[rgba(197,160,89,0.35)] to-[rgba(197,160,89,0.5)]'
            }`} />
            <div className={`flex items-center space-x-1 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/80'}`}>
              <span className="text-[10px] sm:text-xs">✦</span>
              <span className={`text-xs sm:text-sm font-serif ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`}>❖</span>
              <span className="text-[10px] sm:text-xs">✦</span>
            </div>
            <div className={`h-[1px] w-14 sm:w-20 bg-gradient-to-l from-transparent ${
              isLight
                ? 'via-[rgba(138,109,59,0.35)] to-[rgba(138,109,59,0.5)]'
                : 'via-[rgba(197,160,89,0.35)] to-[rgba(197,160,89,0.5)]'
            }`} />
          </div>
        </header>

        {/* THE FOUR MAIN OPTIONS (Just ACCOUNT, TALK TO HIM, CHAT WITH HIM, MEMORY) */}
        <section
          id="main-options-section"
          className="my-4 sm:my-5 space-y-3 sm:space-y-3.5 w-full flex-1 flex flex-col justify-center"
        >
          {mainCards.map((card, index) => {
            const IconComponent = card.icon;
            return (
              <motion.button
                key={card.id}
                id={`card-button-${card.id}`}
                onClick={() => {
                  if (card.id === 'account') {
                    onNavigateToAccount();
                  } else if (card.id === 'memory') {
                    onNavigateToMemory();
                  } else if (card.id === 'talk') {
                    onNavigateToTalk();
                  } else if (card.id === 'chat') {
                    onNavigateToChat();
                  }
                }}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: 0.12 + index * 0.07,
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`group relative w-full px-4 py-3.5 sm:py-4 rounded-xl text-left transition-all duration-300 active:scale-[0.985] cursor-pointer flex items-center justify-between overflow-hidden border ${
                  isLight
                    ? 'border-[rgba(138,109,59,0.25)] hover:border-[rgba(138,109,59,0.6)] shadow-[0_4px_18px_rgba(138,109,59,0.08)] hover:shadow-[0_8px_25px_rgba(138,109,59,0.16)]'
                    : 'border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.48)] shadow-[0_6px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_30px_rgba(197,160,89,0.12)]'
                }`}
                style={{
                  background: isLight
                    ? 'linear-gradient(95deg, rgba(255, 255, 255, 0.94) 0%, rgba(251, 247, 239, 0.95) 60%, rgba(246, 238, 226, 0.97) 100%)'
                    : 'linear-gradient(95deg, rgba(38, 7, 12, 0.78) 0%, rgba(22, 4, 8, 0.85) 60%, rgba(16, 2, 5, 0.92) 100%)',
                }}
              >
                {/* Subtle Hover Ambient Glow Overlay */}
                <div className={`absolute inset-0 transition-opacity duration-400 pointer-events-none ${
                  isLight
                    ? 'bg-gradient-to-r from-[rgba(138,109,59,0.06)] via-transparent to-transparent opacity-0 group-hover:opacity-100'
                    : 'bg-gradient-to-r from-[rgba(197,160,89,0.06)] via-transparent to-transparent opacity-0 group-hover:opacity-100'
                }`} />

                {/* Left Side: Icon in elegant framed square + Title */}
                <div className="flex items-center space-x-3.5 relative z-10">
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 ${
                    isLight
                      ? 'bg-[#F6EDE0] border border-[rgba(138,109,59,0.3)] group-hover:border-[#8A6D3B] shadow-[0_0_12px_rgba(138,109,59,0.1)] group-hover:shadow-[0_0_16px_rgba(138,109,59,0.22)]'
                      : 'bg-[#190408] border border-[rgba(197,160,89,0.25)] group-hover:border-[#C5A059] shadow-[0_0_12px_rgba(197,160,89,0.08)] group-hover:shadow-[0_0_16px_rgba(197,160,89,0.2)]'
                  }`}>
                    <IconComponent className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-110 ${
                      isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                    }`} />
                  </div>

                  {/* Card Title Only */}
                  <h2
                    className={`text-sm sm:text-[15px] font-normal tracking-[0.2em] transition-colors ${
                      isLight
                        ? 'text-[#291319] group-hover:text-[#5C232E]'
                        : 'text-[#F3E7D3] group-hover:text-[#FFF5DC]'
                    }`}
                    style={{
                      fontFamily: "'Cinzel', 'Georgia', serif",
                    }}
                  >
                    {card.title}
                  </h2>
                </div>

                {/* Right Arrow indicator */}
                <div className={`relative z-10 shrink-0 pl-1 transition-all duration-300 group-hover:translate-x-0.5 ${
                  isLight
                    ? 'text-[#8A6D3B]/50 group-hover:text-[#8A6D3B]'
                    : 'text-[#C5A059]/40 group-hover:text-[#C5A059]'
                }`}>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </motion.button>
            );
          })}
        </section>

        {/* ✦ DYNAMIC PRESENCE (Shifted below Memory) */}
        <div
          id="niklaus-presence-container"
          className="w-full relative flex flex-col items-center justify-center my-3 sm:my-4 px-2 pb-1"
        >
          <div className="flex items-center space-x-2 mb-1.5">
            {/* Tiny Animated Pulsing Gold Dot */}
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isLight ? 'bg-[#8A6D3B]' : 'bg-[#C5A059]'
              }`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                isLight
                  ? 'bg-[#8A6D3B] shadow-[0_0_8px_#8A6D3B]'
                  : 'bg-[#C5A059] shadow-[0_0_8px_#C5A059]'
              }`} />
            </span>
            <span
              className={`text-[11px] font-normal tracking-[0.26em] uppercase ${
                isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/85'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              {t.home.presenceTitle}
            </span>

            {/* State Switcher Trigger */}
            <button
              onClick={() => setShowPresenceMenu(!showPresenceMenu)}
              className={`text-[10px] transition-colors underline decoration-dotted ml-1 cursor-pointer ${
                isLight
                  ? 'text-[#8A6D3B]/70 hover:text-[#8A6D3B]'
                  : 'text-[#C5A059]/50 hover:text-[#C5A059]'
              }`}
              title={t.home.presenceChange}
            >
              {t.home.presenceChange}
            </button>
          </div>

          {/* Dynamic Presence Line */}
          <motion.p
            key={currentSituation}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className={`text-xs sm:text-sm font-serif italic leading-relaxed max-w-sm tracking-[0.02em] px-2 text-center transition-colors ${
              isLight ? 'text-[#3B1F27]' : 'text-[#E6D5B8]'
            }`}
            style={{
              textShadow: isLight
                ? '0 1px 4px rgba(138, 109, 59, 0.12)'
                : '0 0 12px rgba(197, 160, 89, 0.2)',
            }}
          >
            {activeQuote}
          </motion.p>

          {/* Interactive Presence Situation Picker Dropdown */}
          {showPresenceMenu && (
            <div
              id="presence-situation-picker"
              className={`mt-2 w-full max-w-xs p-2 rounded-lg z-20 space-y-1 text-left ${
                isLight
                  ? 'bg-[#FFFFFF]/98 border border-[rgba(138,109,59,0.3)] shadow-[0_8px_25px_rgba(138,109,59,0.15)] text-[#291319]'
                  : 'bg-[#190408]/95 border border-[rgba(197,160,89,0.25)] shadow-[0_8px_25px_rgba(0,0,0,0.8)] text-[#E6D5B8]'
              }`}
            >
              <div className={`px-2 py-1 text-[10px] uppercase tracking-wider font-serif border-b ${
                isLight
                  ? 'text-[#8A6D3B] border-[rgba(138,109,59,0.2)]'
                  : 'text-[#C5A059]/60 border-[rgba(197,160,89,0.15)]'
              }`}>
                {t.home.selectPresenceState}
              </div>
              {Object.values(PRESENCE_CONFIGS).map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentSituation(item.id as PresenceSituation);
                    setShowPresenceMenu(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center justify-between cursor-pointer ${
                    currentSituation === item.id
                      ? isLight
                        ? 'bg-[#F4EFE6] text-[#291319] font-medium border-l-2 border-[#8A6D3B]'
                        : 'bg-[#29070f] text-[#F3E7D3] font-medium border-l-2 border-[#C5A059]'
                      : isLight
                      ? 'text-[#5C3F46] hover:bg-[#FAF6EF] hover:text-[#291319]'
                      : 'text-[#E6D5B8]/70 hover:bg-[#20050b] hover:text-[#E6D5B8]'
                  }`}
                >
                  <span>
                    {(t.home.presence as Record<string, string>)[`${item.id}_label`] || item.label}
                  </span>
                  {currentSituation === item.id && (
                    <span className={`text-[10px] ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`}>
                      {t.home.activeState}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* BOTTOM NAVIGATION: SETTINGS and SHOP with lots of breathing room */}
        <footer
          id="home-bottom-navigation"
          className={`relative z-10 w-full pt-3 pb-1 flex items-center justify-between border-t transition-colors ${
            isLight
              ? 'border-[rgba(138,109,59,0.18)] text-[#8A6D3B]'
              : 'border-[rgba(197,160,89,0.12)] text-[#C5A059]/75'
          }`}
        >
          {/* ⚙ SETTINGS */}
          <button
            id="bottom-nav-settings"
            onClick={onNavigateToSettings}
            className={`group flex items-center space-x-2 py-2 px-3 rounded-lg transition-all cursor-pointer ${
              isLight
                ? 'hover:bg-[#8A6D3B]/10 hover:text-[#5C3D18]'
                : 'hover:bg-[rgba(197,160,89,0.08)] hover:text-[#F3E7D3]'
            }`}
          >
            <Settings className={`w-4 h-4 transition-transform group-hover:rotate-45 duration-300 ${
              isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/70 group-hover:text-[#C5A059]'
            }`} />
            <span
              className={`text-xs tracking-[0.22em] uppercase font-light ${
                isLight ? 'text-[#4A252E] group-hover:text-[#291319]' : 'text-[#E6D5B8]/80 group-hover:text-[#F3E7D3]'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              {t.home.bottomSettings}
            </span>
          </button>

          {/* HYBRID PRO 👑 */}
          {onNavigateToPro ? (
            <button
              id="bottom-nav-pro"
              onClick={onNavigateToPro}
              className={`group flex items-center space-x-1.5 py-1 px-3 rounded-full border transition-all cursor-pointer ${
                isLight
                  ? 'bg-gradient-to-r from-[#F5ECDC] via-[#EEDCC4] to-[#F5ECDC] border-[#8A6D3B]/40 hover:border-[#8A6D3B] shadow-[0_2px_10px_rgba(138,109,59,0.15)] text-[#4A1823]'
                  : 'bg-gradient-to-r from-[#29070f] via-[#3a0914] to-[#29070f] border-[#C5A059]/40 hover:border-[#C5A059] shadow-[0_0_12px_rgba(197,160,89,0.15)] hover:shadow-[0_0_20px_rgba(197,160,89,0.35)] text-[#F3E7D3]'
              }`}
              title="HYBRID PRO"
            >
              <Crown className={`w-3.5 h-3.5 group-hover:scale-110 transition-transform ${
                isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
              }`} />
              <span
                className={`text-[11px] tracking-[0.2em] uppercase font-medium ${
                  isLight ? 'text-[#4A1823]' : 'text-[#F3E7D3] group-hover:text-white'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                PRO
              </span>
            </button>
          ) : (
            <div className={`w-1 h-1 rounded-full ${isLight ? 'bg-[#8A6D3B]/30' : 'bg-[#C5A059]/25'}`} />
          )}

          {/* SHOP 🛍 */}
          <button
            id="bottom-nav-shop"
            onClick={onNavigateToShop}
            className={`group flex items-center space-x-2 py-2 px-3 rounded-lg transition-all cursor-pointer ${
              isLight
                ? 'hover:bg-[#8A6D3B]/10 hover:text-[#5C3D18]'
                : 'hover:bg-[rgba(197,160,89,0.08)] hover:text-[#F3E7D3]'
            }`}
          >
            <span
              className={`text-xs tracking-[0.22em] uppercase font-light ${
                isLight ? 'text-[#4A252E] group-hover:text-[#291319]' : 'text-[#E6D5B8]/80 group-hover:text-[#F3E7D3]'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              {t.home.bottomShop}
            </span>
            <ShoppingBag className={`w-4 h-4 transition-transform group-hover:scale-110 duration-300 ${
              isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/70 group-hover:text-[#C5A059]'
            }`} />
          </button>
        </footer>
      </motion.div>

      {/* Interactive Modals for Account, Talk, Chat, Memory, Settings, and Shop */}
      <NiklausModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onReplaySplash={onReplaySplash}
        candleFlicker={candleFlicker}
        setCandleFlicker={setCandleFlicker}
      />
    </div>
  );
};

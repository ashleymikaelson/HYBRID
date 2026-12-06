/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Crown,
  MessageCircle,
  Users,
  Globe,
  Type,
  Sun,
  Moon,
  ChevronRight,
  Shield,
  FileText,
  Lock,
  Check,
  X,
  Sparkles,
  Send,
} from 'lucide-react';
import {
  AppSettings,
  FontSizeOption,
  AppearanceMode,
} from '../types.ts';
import {
  AVAILABLE_LANGUAGES,
  FONT_SIZE_MAP,
  saveSettings,
} from '../data/settingsData.ts';
import { useLanguage } from '../context/LanguageContext.tsx';
import { TermsOfServiceModal } from './TermsOfServiceModal.tsx';
import { PrivacyPolicyModal } from './PrivacyPolicyModal.tsx';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onBack: () => void;
  onNavigateToPro?: () => void;
}

type ModalType =
  | 'pro'
  | 'support'
  | 'discord'
  | 'language'
  | 'fontSize'
  | 'terms'
  | 'privacy'
  | null;

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  onBack,
  onNavigateToPro,
}) => {
  const { t, availableLanguages, language: currentLangCode, setLanguage } = useLanguage();
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSent, setSupportSent] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentLanguageItem =
    availableLanguages.find((l) => l.id === currentLangCode) || availableLanguages[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const updateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    const updated = { ...settings, [key]: value };
    onUpdateSettings(updated);
    saveSettings(updated);
  };

  const isLight = settings.appearance === 'light';

  const handleTogglePro = () => {
    const nextProState = !settings.isPro;
    updateSetting('isPro', nextProState);
    if (nextProState) {
      showToast('HYBRID PRO ✦ unlocked');
    } else {
      showToast('HYBRID PRO subscription ended');
    }
    setActiveModal(null);
  };

  return (
    <div
      id="hybrid-settings-screen"
      className={`relative w-screen h-screen overflow-x-hidden overflow-y-auto select-none transition-colors duration-500 ${
        isLight
          ? 'bg-[#F4EFE6] text-[#291319]'
          : 'bg-[#0e0306] text-[#E6D5B8]'
      }`}
      style={{
        backgroundImage: isLight
          ? 'radial-gradient(circle at 50% 10%, #fffbf2 0%, #f3eee3 60%, #eae2d3 100%)'
          : 'radial-gradient(circle at 50% 10%, #1a060c 0%, #0e0306 60%, #080103 100%)',
      }}
    >
      {/* Subtle Atmospheric Grain & Vignette */}
      <div className="fixed inset-0 pointer-events-none elegant-dark-grain opacity-[0.03]" />
      <div
        className={`fixed inset-0 pointer-events-none ${
          isLight ? 'opacity-30' : 'elegant-dark-vignette'
        }`}
      />

      {/* Main Settings Container */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md mx-auto min-h-screen flex flex-col justify-between px-5 py-6 sm:py-8"
      >
        <div>
          {/* HEADER */}
          <header className="relative flex flex-col items-center text-center pt-1 pb-4">
            <div className="w-full flex items-center justify-between mb-2">
              <button
                id="settings-back-button"
                onClick={onBack}
                className={`group flex items-center space-x-1.5 py-1.5 px-2.5 -ml-2 rounded-lg transition-all cursor-pointer ${
                  isLight
                    ? 'text-[#8A6D3B] hover:text-[#5C3D18] hover:bg-[#8A6D3B]/10'
                    : 'text-[#C5A059]/75 hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
                }`}
                aria-label="Return to Home"
              >
                <ArrowLeft
                  className={`w-4 h-4 group-hover:-translate-x-0.5 transition-transform ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                />
                <span
                  className="text-xs uppercase tracking-[0.2em] font-serif"
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  {t.common.return}
                </span>
              </button>

              {/* Toast status alert */}
              <AnimatePresence>
                {toastMessage && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`flex items-center space-x-1.5 text-[11px] font-serif px-2.5 py-1 rounded border shadow-md ${
                      isLight
                        ? 'bg-[#F9F4EC] text-[#8A6D3B] border-[#8A6D3B]/30'
                        : 'bg-[#1a050d] text-[#C5A059] border-[#C5A059]/30'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{toastMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Title: SETTINGS */}
            <h1
              id="settings-main-heading"
              className={`text-2xl sm:text-[26px] font-normal tracking-[0.26em] uppercase ${
                isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
              }`}
              style={{
                fontFamily: "'Cinzel', 'Georgia', serif",
                textShadow: isLight
                  ? '0 0 12px rgba(138, 109, 59, 0.15)'
                  : '0 0 16px rgba(197, 160, 89, 0.25), 0 0 32px rgba(197, 160, 89, 0.1)',
              }}
            >
              {t.settings.title}
            </h1>

            {/* Subtitle: “Make HYBRID yours.” */}
            <p
              id="settings-subtitle"
              className={`mt-1.5 text-xs sm:text-[13px] font-serif italic tracking-[0.03em] ${
                isLight ? 'text-[#5A3840]' : 'text-[#E6D5B8]/80'
              }`}
            >
              {t.settings.subtitle}
            </p>

            {/* Thin Gold Divider */}
            <div className="mt-4 w-full flex items-center justify-center">
              <div
                className={`h-[1px] w-36 ${
                  isLight
                    ? 'bg-gradient-to-r from-transparent via-[rgba(138,109,59,0.35)] to-transparent'
                    : 'bg-gradient-to-r from-transparent via-[rgba(197,160,89,0.35)] to-transparent'
                }`}
              />
            </div>
          </header>

          {/* 1. UPGRADE TO HYBRID PRO (LARGE PREMIUM CARD) */}
          <section id="upgrade-pro-section" className="mt-2 mb-6">
            <motion.div
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => {
                if (onNavigateToPro) {
                  onNavigateToPro();
                } else {
                  setActiveModal('pro');
                }
              }}
              className={`relative p-5 rounded-2xl cursor-pointer overflow-hidden border transition-all duration-300 ${
                isLight
                  ? 'border-[#8A6D3B]/40 shadow-[0_8px_24px_rgba(138,109,59,0.18)] bg-gradient-to-br from-[#FFF9EE] via-[#FBF2E1] to-[#F1E5CF]'
                  : 'border-[#C5A059]/50 shadow-[0_8px_30px_rgba(197,160,89,0.16),0_0_15px_rgba(197,160,89,0.1)] bg-gradient-to-br from-[#2D0913] via-[#21060D] to-[#140206]'
              }`}
            >
              {/* Gold glow aura */}
              <div
                className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl pointer-events-none ${
                  isLight
                    ? 'bg-amber-300/30'
                    : 'bg-[#C5A059]/20'
                }`}
              />

              <div className="flex items-start justify-between relative z-10">
                <div className="space-y-1.5 pr-3">
                  <div className="flex items-center space-x-2">
                    <Crown
                      className={`w-4 h-4 ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                      }`}
                    />
                    <h2
                      className={`text-sm sm:text-[15px] font-normal tracking-[0.22em] uppercase font-serif flex items-center space-x-1.5 ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                      }`}
                      style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                    >
                      <span>{t.settings.upgradeProTitle}</span>
                      <span className="text-[#C5A059] font-bold">✦</span>
                    </h2>
                  </div>

                  <p
                    className={`text-xs font-serif italic ${
                      isLight ? 'text-[#4A2E35]' : 'text-[#F3E7D3]/90'
                    }`}
                  >
                    {t.settings.upgradeProSub}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-serif uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isLight
                          ? 'border-[#8A6D3B]/30 bg-[#8A6D3B]/10 text-[#8A6D3B]'
                          : 'border-[#C5A059]/30 bg-[#C5A059]/15 text-[#C5A059]'
                      }`}
                    >
                      {settings.isPro ? t.common.activeSubscriber : t.common.limitedAccess}
                    </span>
                    <span
                      className={`text-[10px] font-serif ${
                        isLight ? 'text-[#6A4750]' : 'text-[#E6D5B8]/60'
                      }`}
                    >
                      {t.settings.proPerksSummary}
                    </span>
                  </div>
                </div>

                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-transform duration-300 group-hover:translate-x-1 ${
                    isLight
                      ? 'border-[#8A6D3B]/40 bg-[#8A6D3B]/10 text-[#8A6D3B]'
                      : 'border-[#C5A059]/40 bg-[#C5A059]/15 text-[#C5A059]'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </motion.div>
          </section>

          {/* 2. SUPPORT & COMMUNITY ROWS */}
          <section
            id="support-community-section"
            className="mb-6 space-y-2"
          >
            {/* Support Chat */}
            <div
              onClick={() => {
                setSupportSent(false);
                setActiveModal('support');
              }}
              className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all duration-200 ${
                isLight
                  ? 'border-[#8A6D3B]/20 bg-[#FFFBF2]/90 hover:border-[#8A6D3B]/45 shadow-sm'
                  : 'border-[rgba(197,160,89,0.18)] bg-[#140407]/75 hover:border-[rgba(197,160,89,0.4)] shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`p-2 rounded-lg ${
                    isLight
                      ? 'bg-[#8A6D3B]/10 text-[#8A6D3B]'
                      : 'bg-[#290810] text-[#C5A059]'
                  }`}
                >
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3
                    className={`text-xs font-normal tracking-[0.14em] uppercase font-serif ${
                      isLight ? 'text-[#2A141A]' : 'text-[#F3E7D3]'
                    }`}
                    style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                  >
                    {t.settings.supportChatTitle}
                  </h3>
                  <p
                    className={`text-[11px] font-serif ${
                      isLight ? 'text-[#5F4048]' : 'text-[#E6D5B8]/65'
                    }`}
                  >
                    {t.settings.supportChatSub}
                  </p>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/70'
                }`}
              />
            </div>

            {/* Join Discord Channel */}
            <div
              onClick={() => setActiveModal('discord')}
              className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all duration-200 ${
                isLight
                  ? 'border-[#8A6D3B]/20 bg-[#FFFBF2]/90 hover:border-[#8A6D3B]/45 shadow-sm'
                  : 'border-[rgba(197,160,89,0.18)] bg-[#140407]/75 hover:border-[rgba(197,160,89,0.4)] shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`p-2 rounded-lg ${
                    isLight
                      ? 'bg-[#8A6D3B]/10 text-[#8A6D3B]'
                      : 'bg-[#290810] text-[#C5A059]'
                  }`}
                >
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3
                    className={`text-xs font-normal tracking-[0.14em] uppercase font-serif ${
                      isLight ? 'text-[#2A141A]' : 'text-[#F3E7D3]'
                    }`}
                    style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                  >
                    {t.settings.discordTitle}
                  </h3>
                  <p
                    className={`text-[11px] font-serif ${
                      isLight ? 'text-[#5F4048]' : 'text-[#E6D5B8]/65'
                    }`}
                  >
                    {t.settings.discordSub}
                  </p>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/70'
                }`}
              />
            </div>
          </section>

          {/* 3. CHAT SECTION */}
          <section
            id="chat-settings-section"
            className={`p-4 rounded-xl border mb-6 space-y-4 ${
              isLight
                ? 'border-[#8A6D3B]/20 bg-[#FFFBF2]/90 shadow-sm'
                : 'border-[rgba(197,160,89,0.18)] bg-[#140407]/70 shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
            }`}
          >
            <div className="border-b pb-2 flex items-center justify-between border-[rgba(197,160,89,0.12)]">
              <h2
                className={`text-xs sm:text-[13px] font-normal tracking-[0.2em] uppercase ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                {t.settings.chatHeader}
              </h2>
              <span className="text-[10px] text-[#C5A059]/60 font-serif italic">
                {t.settings.chatHeaderSub}
              </span>
            </div>

            {/* Language Row */}
            <div
              onClick={() => setActiveModal('language')}
              className="flex items-center justify-between py-1 cursor-pointer group"
            >
              <div className="flex items-center space-x-2.5">
                <Globe
                  className={`w-4 h-4 ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/80'
                  }`}
                />
                <div>
                  <span className="text-xs uppercase tracking-[0.14em] font-serif">
                    {t.settings.languageLabel}
                  </span>
                  <p
                    className={`text-[10px] font-serif ${
                      isLight ? 'text-[#6F4E56]' : 'text-[#E6D5B8]/50'
                    }`}
                  >
                    {t.settings.languageSub}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 text-xs font-serif text-[#C5A059]">
                <span>{currentLanguageItem.name}</span>
                <span className="text-[#C5A059]/60 group-hover:translate-x-0.5 transition-transform">
                  ›
                </span>
              </div>
            </div>

            {/* Font Size Row */}
            <div
              onClick={() => setActiveModal('fontSize')}
              className="flex items-center justify-between py-1 border-t border-[rgba(197,160,89,0.1)] cursor-pointer group"
            >
              <div className="flex items-center space-x-2.5">
                <Type
                  className={`w-4 h-4 ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/80'
                  }`}
                />
                <div>
                  <span className="text-xs uppercase tracking-[0.14em] font-serif">
                    {t.settings.fontSizeLabel}
                  </span>
                  <p
                    className={`text-[10px] font-serif ${
                      isLight ? 'text-[#6F4E56]' : 'text-[#E6D5B8]/50'
                    }`}
                  >
                    {t.settings.fontSizeSub}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 text-xs font-serif text-[#C5A059]">
                <span>{settings.fontSize}</span>
                <span className="text-[#C5A059]/60 group-hover:translate-x-0.5 transition-transform">
                  ›
                </span>
              </div>
            </div>

            {/* Appearance Row (Segmented Control) */}
            <div className="pt-2 border-t border-[rgba(197,160,89,0.1)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.14em] font-serif">
                  {t.settings.appearanceLabel}
                </span>
                <span className="text-[10px] font-serif italic text-[#C5A059]/75">
                  {t.settings.appearanceSub}
                </span>
              </div>

              {/* Segmented Control */}
              <div
                className={`w-full grid grid-cols-2 p-1 rounded-lg border ${
                  isLight
                    ? 'bg-[#EDE4D5] border-[#8A6D3B]/20'
                    : 'bg-[#0a0204] border-[rgba(197,160,89,0.2)]'
                }`}
              >
                {/* Light Mode Button */}
                <button
                  onClick={() => updateSetting('appearance', 'light')}
                  className={`py-2 px-3 rounded-md text-xs font-serif tracking-wider uppercase transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer ${
                    isLight
                      ? 'bg-[#C5A059] text-white shadow-sm font-semibold'
                      : 'text-[#E6D5B8]/60 hover:text-[#E6D5B8]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>{t.settings.lightMode}</span>
                </button>

                {/* Dark Mode Button */}
                <button
                  onClick={() => updateSetting('appearance', 'dark')}
                  className={`py-2 px-3 rounded-md text-xs font-serif tracking-wider uppercase transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer ${
                    !isLight
                      ? 'bg-[#C5A059] text-[#120306] shadow-[0_0_12px_rgba(197,160,89,0.3)] font-semibold'
                      : 'text-[#5C3D18]/70 hover:text-[#5C3D18]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>{t.settings.darkMode}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 4. LEGAL (VISUALLY QUIETER) */}
          <section id="legal-section" className="mb-6 pt-2">
            <div className="px-1 mb-2">
              <h2
                className={`text-[11px] font-normal tracking-[0.24em] uppercase ${
                  isLight ? 'text-[#8A6D3B]/80' : 'text-[#C5A059]/70'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                {t.settings.legalHeader}
              </h2>
            </div>

            <div
              className={`rounded-xl border divide-y overflow-hidden ${
                isLight
                  ? 'border-[#8A6D3B]/15 bg-[#FFFBF2]/60 divide-[#8A6D3B]/10'
                  : 'border-[rgba(197,160,89,0.12)] bg-[#140407]/40 divide-[rgba(197,160,89,0.08)]'
              }`}
            >
              {/* Terms of Service */}
              <div
                onClick={() => setActiveModal('terms')}
                className="p-3 flex items-center justify-between cursor-pointer hover:bg-[#C5A059]/5 transition-colors group"
              >
                <div className="flex items-center space-x-2.5">
                  <FileText className="w-3.5 h-3.5 text-[#C5A059]/60" />
                  <span className="text-xs font-serif tracking-wider">
                    {t.settings.termsOfService}
                  </span>
                </div>
                <span className="text-xs text-[#C5A059]/60 group-hover:translate-x-0.5 transition-transform">
                  →
                </span>
              </div>

              {/* Privacy Policy */}
              <div
                onClick={() => setActiveModal('privacy')}
                className="p-3 flex items-center justify-between cursor-pointer hover:bg-[#C5A059]/5 transition-colors group"
              >
                <div className="flex items-center space-x-2.5">
                  <Shield className="w-3.5 h-3.5 text-[#C5A059]/60" />
                  <span className="text-xs font-serif tracking-wider">
                    {t.settings.privacyPolicy}
                  </span>
                </div>
                <span className="text-xs text-[#C5A059]/60 group-hover:translate-x-0.5 transition-transform">
                  →
                </span>
              </div>
            </div>

            <p className="mt-3 text-center text-[10px] font-serif text-[#C5A059]/40 tracking-wider">
              {t.common.versionText}
            </p>
          </section>
        </div>
      </motion.div>

      {/* MODAL 1: HYBRID PRO SUBSCRIPTION */}
      <AnimatePresence>
        {activeModal === 'pro' && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl p-6 border border-[#C5A059]/50 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(197,160,89,0.2)] text-[#E6D5B8]"
              style={{
                background:
                  'linear-gradient(180deg, #2A0812 0%, #150307 100%)',
              }}
            >
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 text-[#C5A059]/60 hover:text-[#C5A059] p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center mb-5">
                <div className="inline-flex items-center justify-center p-2.5 rounded-full bg-[#3d0b19] border border-[#C5A059]/40 mb-2">
                  <Crown className="w-6 h-6 text-[#C5A059]" />
                </div>
                <h3
                  className="text-lg font-normal tracking-[0.24em] text-[#C5A059] uppercase font-serif"
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  {t.settings.proModalTitle}
                </h3>
                <p className="text-xs font-serif italic text-[#F3E7D3]/85 mt-1">
                  {t.settings.proModalQuote}
                </p>
              </div>

              {/* Perks List */}
              <div className="space-y-2.5 mb-6 text-xs font-serif">
                <div className="p-3 rounded-lg bg-[#180308] border border-[#C5A059]/20 flex items-start space-x-2.5">
                  <span className="text-[#C5A059] font-bold mt-0.5">✦</span>
                  <div>
                    <strong className="text-[#F3E7D3]">{t.settings.proPerk1Title}</strong>
                    <p className="text-[11px] text-[#E6D5B8]/70 mt-0.5">
                      {t.settings.proPerk1Desc}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#180308] border border-[#C5A059]/20 flex items-start space-x-2.5">
                  <span className="text-[#C5A059] font-bold mt-0.5">✦</span>
                  <div>
                    <strong className="text-[#F3E7D3]">{t.settings.proPerk2Title}</strong>
                    <p className="text-[11px] text-[#E6D5B8]/70 mt-0.5">
                      {t.settings.proPerk2Desc}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#180308] border border-[#C5A059]/20 flex items-start space-x-2.5">
                  <span className="text-[#C5A059] font-bold mt-0.5">✦</span>
                  <div>
                    <strong className="text-[#F3E7D3]">{t.settings.proPerk3Title}</strong>
                    <p className="text-[11px] text-[#E6D5B8]/70 mt-0.5">
                      {t.settings.proPerk3Desc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleTogglePro}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#DEB86D] to-[#C5A059] text-[#160307] font-serif uppercase tracking-[0.2em] font-semibold text-xs transition-transform hover:scale-[1.01] active:scale-[0.99] shadow-[0_0_20px_rgba(197,160,89,0.3)] cursor-pointer"
              >
                {settings.isPro ? t.settings.cancelProBtn : t.settings.claimProBtn}
              </button>

              {onNavigateToPro && (
                <button
                  onClick={() => {
                    setActiveModal(null);
                    onNavigateToPro();
                  }}
                  className="w-full mt-2.5 py-2.5 rounded-xl border border-[#C5A059]/40 text-[#C5A059] hover:bg-[#C5A059]/10 text-xs font-serif uppercase tracking-[0.16em] cursor-pointer transition-colors"
                >
                  View Full HYBRID PRO Screen
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: SUPPORT CHAT */}
      <AnimatePresence>
        {activeModal === 'support' && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl p-6 border border-[#C5A059]/35 shadow-[0_25px_60px_rgba(0,0,0,0.9)] text-[#E6D5B8]"
              style={{
                background:
                  'linear-gradient(180deg, #22050c 0%, #120205 100%)',
              }}
            >
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 text-[#C5A059]/60 hover:text-[#C5A059] p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-4">
                <div className="flex items-center space-x-2">
                  <MessageCircle className="w-4 h-4 text-[#C5A059]" />
                  <h3
                    className="text-base font-normal tracking-[0.16em] text-[#C5A059] uppercase font-serif"
                    style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                  >
                    {t.settings.supportModalTitle}
                  </h3>
                </div>
                <p className="text-xs font-serif italic text-[#E6D5B8]/75 mt-0.5">
                  {t.settings.supportModalSub}
                </p>
              </div>

              {supportSent ? (
                <div className="py-8 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#C5A059]/20 border border-[#C5A059] mx-auto flex items-center justify-center text-[#C5A059]">
                    <Check className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-serif uppercase tracking-wider text-[#F3E7D3]">
                    {t.settings.supportDispatched}
                  </h4>
                  <p className="text-xs font-serif text-[#E6D5B8]/70">
                    {t.settings.supportDispatchedDesc}
                  </p>
                  <button
                    onClick={() => setActiveModal(null)}
                    className="mt-4 px-4 py-2 rounded bg-[#2a0710] border border-[#C5A059]/40 text-xs font-serif uppercase tracking-wider cursor-pointer"
                  >
                    {t.common.close}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!supportMessage.trim()) return;
                    setSupportSent(true);
                  }}
                  className="space-y-4"
                >
                  <textarea
                    rows={4}
                    required
                    placeholder={t.settings.supportPlaceholder}
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0e0205] border border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.4)] focus:border-[#C5A059] focus:outline-none text-xs sm:text-sm text-[#F3E7D3] placeholder-[#E6D5B8]/30 font-sans leading-relaxed transition-colors resize-none"
                  />
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-4 py-2 rounded border border-[rgba(197,160,89,0.2)] text-xs text-[#E6D5B8]/70 font-serif uppercase cursor-pointer"
                    >
                      {t.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded bg-[#270810] border border-[#C5A059] text-xs text-[#F3E7D3] font-serif uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer shadow-md"
                    >
                      <Send className="w-3.5 h-3.5 text-[#C5A059]" />
                      <span>{t.common.send}</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: JOIN DISCORD CHANNEL */}
      <AnimatePresence>
        {activeModal === 'discord' && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl p-6 border border-[#C5A059]/35 shadow-[0_25px_60px_rgba(0,0,0,0.9)] text-[#E6D5B8]"
              style={{
                background:
                  'linear-gradient(180deg, #1A071A 0%, #10020E 100%)',
              }}
            >
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 text-[#C5A059]/60 hover:text-[#C5A059] p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[#5865F2]/20 border border-[#5865F2]/50 mx-auto flex items-center justify-center text-[#5865F2] mb-2">
                  <Users className="w-6 h-6" />
                </div>
                <h3
                  className="text-base font-normal tracking-[0.18em] text-[#C5A059] uppercase font-serif"
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  {t.settings.discordModalTitle}
                </h3>
                <p className="text-xs font-serif italic text-[#E6D5B8]/80 mt-1">
                  {t.settings.discordModalQuote}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0e020a] border border-[rgba(197,160,89,0.2)] text-xs font-serif space-y-2 mb-5">
                <div className="flex items-center justify-between text-[#C5A059]">
                  <span>{t.settings.discordMembers}</span>
                  <span className="text-[10px] text-emerald-400">● {t.settings.discordOnline}</span>
                </div>
                <p className="text-[#E6D5B8]/70 leading-relaxed text-[11px]">
                  {t.settings.discordDesc}
                </p>
              </div>

              <button
                onClick={() => {
                  showToast('Redirecting to Discord...');
                  setActiveModal(null);
                }}
                className="w-full py-3 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white font-serif uppercase tracking-widest text-xs font-medium cursor-pointer transition-colors shadow-lg"
              >
                {t.settings.discordBtn}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 4: LANGUAGE SELECTION */}
      <AnimatePresence>
        {activeModal === 'language' && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl p-6 border border-[#C5A059]/35 shadow-[0_25px_60px_rgba(0,0,0,0.9)] text-[#E6D5B8]"
              style={{
                background:
                  'linear-gradient(180deg, #22050c 0%, #120205 100%)',
              }}
            >
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 text-[#C5A059]/60 hover:text-[#C5A059] p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-4">
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-[#C5A059]" />
                  <h3
                    className="text-base font-normal tracking-[0.16em] text-[#C5A059] uppercase font-serif"
                    style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                  >
                    {t.settings.selectLanguageTitle}
                  </h3>
                </div>
                <p className="text-xs font-serif italic text-[#E6D5B8]/75 mt-0.5">
                  {t.settings.selectLanguageSub}
                </p>
              </div>

              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {availableLanguages.map((lang) => {
                  const isSelected = currentLangCode === lang.id;
                  return (
                    <div
                      key={lang.id}
                      onClick={() => {
                        updateSetting('language', lang.id);
                        setLanguage(lang.id);
                        showToast(lang.name);
                        setActiveModal(null);
                      }}
                      className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#290810] border-[#C5A059] text-[#F3E7D3]'
                          : 'bg-[#140407]/60 border-[rgba(197,160,89,0.15)] hover:border-[#C5A059]/40 text-[#E6D5B8]/80'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-serif tracking-wide">
                          {lang.name}
                        </div>
                        <div className="text-[10px] text-[#C5A059]/70 font-sans">
                          {lang.nativeName}
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#C5A059]" />}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 5: FONT SIZE SELECTION */}
      <AnimatePresence>
        {activeModal === 'fontSize' && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl p-6 border border-[#C5A059]/35 shadow-[0_25px_60px_rgba(0,0,0,0.9)] text-[#E6D5B8]"
              style={{
                background:
                  'linear-gradient(180deg, #22050c 0%, #120205 100%)',
              }}
            >
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 text-[#C5A059]/60 hover:text-[#C5A059] p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-4">
                <div className="flex items-center space-x-2">
                  <Type className="w-4 h-4 text-[#C5A059]" />
                  <h3
                    className="text-base font-normal tracking-[0.16em] text-[#C5A059] uppercase font-serif"
                    style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                  >
                    {t.settings.fontSizeModalTitle}
                  </h3>
                </div>
                <p className="text-xs font-serif italic text-[#E6D5B8]/75 mt-0.5">
                  {t.settings.fontSizeModalSub}
                </p>
              </div>

              {/* Options list */}
              <div className="space-y-2 mb-4">
                {(['Small', 'Default', 'Large', 'Extra Large'] as FontSizeOption[]).map(
                  (size) => {
                    const isSelected = settings.fontSize === size;
                    const map = FONT_SIZE_MAP[size];
                    return (
                      <div
                        key={size}
                        onClick={() => {
                          updateSetting('fontSize', size);
                          showToast(`Font size set to ${size}`);
                        }}
                        className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#290810] border-[#C5A059] text-[#F3E7D3]'
                            : 'bg-[#140407]/60 border-[rgba(197,160,89,0.15)] hover:border-[#C5A059]/40 text-[#E6D5B8]/80'
                        }`}
                      >
                        <span className={`font-serif ${map.scaleClass}`}>
                          {size}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#C5A059]" />}
                      </div>
                    );
                  }
                )}
              </div>

              {/* Live Preview Box */}
              <div className="p-3 rounded-lg bg-[#0e0205] border border-[rgba(197,160,89,0.2)]">
                <span className="text-[10px] uppercase font-serif text-[#C5A059]/70 tracking-wider block mb-1">
                  {t.settings.typographyPreview}
                </span>
                <p
                  className={`font-serif italic text-[#F3E7D3] ${
                    FONT_SIZE_MAP[settings.fontSize].scaleClass
                  }`}
                >
                  {t.settings.typographyPreviewQuote}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 6: TERMS OF SERVICE */}
      <AnimatePresence>
        {activeModal === 'terms' && (
          <TermsOfServiceModal onClose={() => setActiveModal(null)} />
        )}
      </AnimatePresence>

      {/* MODAL 7: PRIVACY POLICY */}
      <AnimatePresence>
        {activeModal === 'privacy' && (
          <PrivacyPolicyModal onClose={() => setActiveModal(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

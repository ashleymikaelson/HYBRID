/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Camera,
  Calendar,
  Info,
  X,
  Plus,
  AlertTriangle,
  Check,
  Sparkles,
  Shield,
  Trash2,
  Crown,
} from 'lucide-react';
import { UserProfile } from '../types.ts';
import { loadUserProfile, saveUserProfile, clearUserProfile } from '../data/accountData.ts';
import { useTheme } from '../context/ThemeContext.tsx';

interface AccountScreenProps {
  onBack: () => void;
  onSignOut: () => void;
  onAccountDeleted: () => void;
  onNavigateToPro?: () => void;
}

export const AccountScreen: React.FC<AccountScreenProps> = ({
  onBack,
  onSignOut,
  onAccountDeleted,
  onNavigateToPro,
}) => {
  const { isLight } = useTheme();
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [nicknameInput, setNicknameInput] = useState('');
  const [showBirthdayInfo, setShowBirthdayInfo] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [saveIndicator, setSaveIndicator] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateProfile = (partial: Partial<UserProfile>) => {
    setProfile((prev) => {
      const updated = { ...prev, ...partial };
      saveUserProfile(updated);
      return updated;
    });
    setSaveIndicator(true);
    setTimeout(() => setSaveIndicator(false), 1500);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        updateProfile({ avatarUrl: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateProfile({ avatarUrl: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddNickname = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = nicknameInput.trim();
    if (!trimmed) return;
    if (!profile.nicknames.includes(trimmed)) {
      const updatedNicknames = [...profile.nicknames, trimmed];
      updateProfile({ nicknames: updatedNicknames });
    }
    setNicknameInput('');
  };

  const handleRemoveNickname = (nicknameToRemove: string) => {
    const updatedNicknames = profile.nicknames.filter((n) => n !== nicknameToRemove);
    updateProfile({ nicknames: updatedNicknames });
  };

  const handleDeleteAccount = () => {
    clearUserProfile();
    setShowDeleteModal(false);
    onAccountDeleted();
  };

  return (
    <div
      id="hybrid-account-screen"
      className={`relative w-screen h-screen overflow-x-hidden overflow-y-auto select-none transition-colors duration-300 ${
        isLight ? 'text-[#291319]' : 'text-[#E6D5B8]'
      }`}
      style={{
        backgroundColor: isLight ? '#F4EFE6' : '#0e0306',
        backgroundImage: isLight
          ? 'radial-gradient(circle at 50% 10%, #FFFDF9 0%, #F5EDE0 60%, #EDE2D0 100%)'
          : 'radial-gradient(circle at 50% 10%, #1a060c 0%, #0e0306 60%, #080103 100%)',
      }}
    >
      {/* Subtle Atmospheric Grain & Vignette */}
      <div className={`fixed inset-0 pointer-events-none elegant-dark-grain ${isLight ? 'opacity-[0.015]' : 'opacity-[0.03]'}`} />
      <div className={`fixed inset-0 pointer-events-none ${isLight ? 'opacity-20' : 'elegant-dark-vignette'}`} />

      {/* Main Account Container */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md mx-auto min-h-screen flex flex-col justify-between px-5 py-6 sm:py-8"
      >
        <div>
          {/* Top Navigation & Header */}
          <header className="relative flex flex-col items-center text-center pt-1 pb-4">
            {/* Back Button */}
            <div className="w-full flex items-center justify-between mb-2">
              <button
                id="account-back-button"
                onClick={onBack}
                className={`group flex items-center space-x-1.5 py-1.5 px-2.5 -ml-2 rounded-lg transition-all cursor-pointer ${
                  isLight
                    ? 'text-[#8A6D3B] hover:text-[#5C3F46] hover:bg-[#8A6D3B]/10'
                    : 'text-[#C5A059]/75 hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
                }`}
                aria-label="Return to Home"
              >
                <ArrowLeft className={`w-4 h-4 group-hover:-translate-x-0.5 transition-transform ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`} />
                <span
                  className="text-xs uppercase tracking-[0.2em] font-serif"
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  Return
                </span>
              </button>

              {/* Auto-save notification indicator */}
              <AnimatePresence>
                {saveIndicator && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`flex items-center space-x-1 text-[11px] font-serif tracking-wider ${
                      isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Title: ACCOUNT */}
            <h1
              id="account-heading"
              className={`text-2xl sm:text-[26px] font-normal tracking-[0.26em] uppercase ${
                isLight ? 'text-[#291319]' : 'text-[#C5A059]'
              }`}
              style={{
                fontFamily: "'Cinzel', 'Georgia', serif",
                textShadow: isLight
                  ? 'none'
                  : '0 0 16px rgba(197, 160, 89, 0.25), 0 0 32px rgba(197, 160, 89, 0.1)',
              }}
            >
              ACCOUNT
            </h1>

            {/* Subtitle: “A little more about you.” */}
            <p
              id="account-subtitle"
              className={`mt-1.5 text-xs sm:text-[13px] font-serif italic tracking-[0.03em] ${
                isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/80'
              }`}
            >
              “A little more about you.”
            </p>

            {/* Thin Gold Divider */}
            <div className="mt-4 w-full flex items-center justify-center">
              <div className={`h-[1px] w-36 bg-gradient-to-r from-transparent ${
                isLight
                  ? 'via-[rgba(138,109,59,0.4)]'
                  : 'via-[rgba(197,160,89,0.35)]'
              } to-transparent`} />
            </div>
          </header>

          {/* 1. PROFILE PICTURE AREA */}
          <section
            id="profile-picture-section"
            className="flex flex-col items-center justify-center mt-2 mb-6"
          >
            <div className={`text-[11px] uppercase tracking-[0.22em] font-serif mb-2.5 flex items-center space-x-1.5 ${
              isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/80'
            }`}>
              <span className="text-[10px]">○</span>
              <span>Profile Picture</span>
            </div>

            <div className="relative group">
              {/* Circular Frame with thin gold border */}
              <div
                id="profile-picture-frame"
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full border p-1 transition-all duration-300 relative overflow-hidden ${
                  isLight
                    ? 'border-[rgba(138,109,59,0.4)] group-hover:border-[#8A6D3B] shadow-[0_0_20px_rgba(138,109,59,0.15)] bg-[#FAF6EE]'
                    : 'border-[rgba(197,160,89,0.4)] group-hover:border-[#C5A059] shadow-[0_0_20px_rgba(197,160,89,0.12)] bg-[#140407]'
                }`}
              >
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt="User Profile"
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  /* Subtle default HYBRID silhouette */
                  <div
                    id="default-hybrid-silhouette"
                    className={`w-full h-full rounded-full flex flex-col items-center justify-center relative overflow-hidden ${
                      isLight
                        ? 'bg-gradient-to-b from-[#F2ECE0] to-[#E3D7C5]'
                        : 'bg-gradient-to-b from-[#24080e] to-[#120306]'
                    }`}
                  >
                    {/* Atmospheric Silhouette Icon */}
                    <svg
                      viewBox="0 0 64 64"
                      className={`w-14 h-14 transition-colors ${
                        isLight
                          ? 'text-[#8A6D3B]/60 group-hover:text-[#8A6D3B]'
                          : 'text-[#C5A059]/45 group-hover:text-[#C5A059]/65'
                      }`}
                      fill="currentColor"
                    >
                      {/* Stylized Mikaelson Wolf & Crest Silhouette */}
                      <path d="M32 6 C28 14, 20 22, 14 26 C12 32, 14 42, 20 48 C24 52, 28 54, 32 58 C36 54, 40 52, 44 48 C50 42, 52 32, 50 26 C44 22, 36 14, 32 6 Z" />
                      <circle cx="26" cy="30" r="2" fill={isLight ? '#291319' : '#E6D5B8'} opacity="0.6" />
                      <circle cx="38" cy="30" r="2" fill={isLight ? '#291319' : '#E6D5B8'} opacity="0.6" />
                      <path
                        d="M32 38 L30 42 L34 42 Z"
                        fill={isLight ? '#8A6D3B' : '#C5A059'}
                        opacity="0.8"
                      />
                    </svg>
                    <span className={`text-[9px] uppercase tracking-[0.2em] font-serif -mt-1 ${
                      isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/60'
                    }`}>
                      HYBRID
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Remove photo button if uploaded */}
              {profile.avatarUrl && (
                <button
                  onClick={handleRemovePhoto}
                  title="Remove picture"
                  className={`absolute top-0 right-0 p-1.5 rounded-full border cursor-pointer shadow-md ${
                    isLight
                      ? 'bg-[#FAF6EE] border-[rgba(138,109,59,0.4)] text-[#8A6D3B] hover:bg-[#F0E8DA]'
                      : 'bg-[#20050b] border-[#C5A059]/40 text-[#C5A059] hover:bg-[#340812]'
                  }`}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Hidden native file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              className="hidden"
            />

            {/* Change Photo Button */}
            <button
              id="change-photo-button"
              onClick={() => fileInputRef.current?.click()}
              className={`mt-3 flex items-center space-x-1.5 text-xs tracking-[0.16em] uppercase font-serif transition-colors cursor-pointer py-1 px-3 rounded ${
                isLight
                  ? 'text-[#8A6D3B] hover:text-[#291319] hover:bg-[#8A6D3B]/10'
                  : 'text-[#C5A059] hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Change Photo</span>
            </button>
          </section>

          {/* HYBRID PRO MEMBERSHIP CARD */}
          {onNavigateToPro && (
            <motion.button
              id="account-pro-membership-card"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              onClick={onNavigateToPro}
              className={`w-full mb-6 p-3.5 rounded-xl border flex items-center justify-between text-left cursor-pointer transition-all ${
                isLight
                  ? 'border-[rgba(138,109,59,0.3)] bg-gradient-to-r from-[#FAF3E7] via-[#F5ECE0] to-[#EFE4D3] shadow-[0_4px_16px_rgba(138,109,59,0.1)] hover:border-[#8A6D3B]'
                  : 'border-[#C5A059]/35 bg-gradient-to-r from-[#2B080C]/80 via-[#1F050A]/90 to-[#140205] shadow-[0_4px_16px_rgba(0,0,0,0.4)] hover:border-[#C5A059]/60'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                  isLight
                    ? 'bg-[#EDE2D0] border-[rgba(138,109,59,0.4)] shadow-[0_0_10px_rgba(138,109,59,0.15)]'
                    : 'bg-[#3d0b1a] border-[#C5A059]/40 shadow-[0_0_10px_rgba(197,160,89,0.2)]'
                }`}>
                  <Crown className={`w-4 h-4 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />
                </div>
                <div>
                  <span className={`text-xs sm:text-[13px] font-bold tracking-wide font-serif block ${
                    isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                  }`}>
                    HYBRID PRO Membership
                  </span>
                  <span className={`text-[11px] font-serif block mt-0.5 ${
                    isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/75'
                  }`}>
                    Chat without ads • 35K Blood • Extended Memory
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-serif uppercase tracking-widest px-2.5 py-1 rounded border shrink-0 ml-2 ${
                isLight
                  ? 'text-[#8A6D3B] bg-[#8A6D3B]/10 border-[rgba(138,109,59,0.3)]'
                  : 'text-[#C5A059] bg-[#C5A059]/10 border-[#C5A059]/30'
              }`}>
                View
              </span>
            </motion.button>
          )}

          {/* 2. PERSONAL INFORMATION */}
          <section
            id="personal-information-section"
            className={`space-y-4 mb-7 p-4 rounded-xl border transition-colors ${
              isLight
                ? 'border-[rgba(138,109,59,0.22)] bg-[#FAF5EB]/90 shadow-[0_4px_16px_rgba(138,109,59,0.08)]'
                : 'border-[rgba(197,160,89,0.18)] bg-[#140407]/70 shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
            }`}
          >
            <div className={`flex items-center justify-between border-b pb-2 mb-1 ${
              isLight ? 'border-[rgba(138,109,59,0.18)]' : 'border-[rgba(197,160,89,0.12)]'
            }`}>
              <h2
                className={`text-xs sm:text-[13px] font-normal tracking-[0.2em] uppercase ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                PERSONAL INFORMATION
              </h2>
              <Shield className={`w-3.5 h-3.5 ${isLight ? 'text-[#8A6D3B]/60' : 'text-[#C5A059]/50'}`} />
            </div>

            {/* Name Field */}
            <div className="space-y-1.5">
              <label className={`block text-[11px] uppercase tracking-[0.16em] font-serif ${
                isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/85'
              }`}>
                Name
              </label>
              <input
                id="input-name"
                type="text"
                placeholder="Enter your name"
                value={profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-sans transition-colors focus:outline-none text-sm ${
                  isLight
                    ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] hover:border-[rgba(138,109,59,0.5)] focus:border-[#8A6D3B] text-[#291319] placeholder-[#8A6D3B]/40'
                    : 'bg-[#0e0205] border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.4)] focus:border-[#C5A059] text-[#F3E7D3] placeholder-[#E6D5B8]/30'
                }`}
              />
            </div>

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className={`block text-[11px] uppercase tracking-[0.16em] font-serif ${
                isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/85'
              }`}>
                Email
              </label>
              <input
                id="input-email"
                type="email"
                placeholder="Enter your email"
                value={profile.email}
                onChange={(e) => updateProfile({ email: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-sans transition-colors focus:outline-none text-sm ${
                  isLight
                    ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] hover:border-[rgba(138,109,59,0.5)] focus:border-[#8A6D3B] text-[#291319] placeholder-[#8A6D3B]/40'
                    : 'bg-[#0e0205] border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.4)] focus:border-[#C5A059] text-[#F3E7D3] placeholder-[#E6D5B8]/30'
                }`}
              />
            </div>

            {/* Phone Number Field */}
            <div className="space-y-1.5">
              <label className={`block text-[11px] uppercase tracking-[0.16em] font-serif ${
                isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/85'
              }`}>
                Phone Number
              </label>
              <input
                id="input-phone"
                type="tel"
                placeholder="+91 XXXXX XXXXX"
                value={profile.phone}
                onChange={(e) => updateProfile({ phone: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-lg border font-sans transition-colors focus:outline-none text-sm ${
                  isLight
                    ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] hover:border-[rgba(138,109,59,0.5)] focus:border-[#8A6D3B] text-[#291319] placeholder-[#8A6D3B]/40'
                    : 'bg-[#0e0205] border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.4)] focus:border-[#C5A059] text-[#F3E7D3] placeholder-[#E6D5B8]/30'
                }`}
              />
            </div>

            {/* Date of Birth Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className={`block text-[11px] uppercase tracking-[0.16em] font-serif ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/85'
                }`}>
                  Date of Birth
                </label>
                <button
                  type="button"
                  onClick={() => setShowBirthdayInfo(!showBirthdayInfo)}
                  className={`text-[10px] flex items-center space-x-1 cursor-pointer transition-colors ${
                    isLight ? 'text-[#8A6D3B] hover:text-[#5C3F46]' : 'text-[#C5A059]/70 hover:text-[#C5A059]'
                  }`}
                >
                  <Info className="w-3 h-3" />
                  <span>Why we ask</span>
                </button>
              </div>

              <div className="relative">
                <input
                  id="input-dob"
                  type="date"
                  value={profile.dob}
                  onChange={(e) => updateProfile({ dob: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-sans transition-colors focus:outline-none text-sm ${
                    isLight
                      ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] hover:border-[rgba(138,109,59,0.5)] focus:border-[#8A6D3B] text-[#291319] [color-scheme:light]'
                      : 'bg-[#0e0205] border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.4)] focus:border-[#C5A059] text-[#F3E7D3] [color-scheme:dark]'
                  }`}
                />
                <Calendar className={`w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                  isLight ? 'text-[#8A6D3B]/70' : 'text-[#C5A059]/60'
                }`} />
              </div>

              {/* Note beneath Date of Birth */}
              <p
                id="dob-special-note"
                className={`text-[11px] font-serif italic pt-1 tracking-[0.02em] ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`}
              >
                “Your birthday won't be forgotten.”
              </p>

              {/* Expandable Birthday perks explanation */}
              <AnimatePresence>
                {showBirthdayInfo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className={`mt-2 p-3 rounded-lg border text-[11px] leading-relaxed font-serif space-y-1 ${
                      isLight
                        ? 'bg-[#F2ECE0] border-[rgba(138,109,59,0.3)] text-[#3E252C]'
                        : 'bg-[#1a050d] border-[rgba(197,160,89,0.2)] text-[#E6D5B8]/80'
                    }`}>
                      <div className={`font-medium uppercase tracking-wider text-[10px] ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                      }`}>
                        What this unlocks:
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 pl-1">
                        <li>A personalized birthday greeting directly from Niklaus</li>
                        <li>Atmospheric birthday moments in the French Quarter</li>
                        <li>Eligible commemorative offers and curios in the Shop</li>
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Clear transparency notice */}
            <div className={`pt-2 border-t text-[10px] leading-relaxed italic font-serif ${
              isLight
                ? 'border-[rgba(138,109,59,0.15)] text-[#5C3F46]/70'
                : 'border-[rgba(197,160,89,0.1)] text-[#E6D5B8]/50'
            }`}>
              Information stored locally on your device. Stored only to personalize your experience with Niklaus Mikaelson.
            </div>
          </section>

          {/* 3. ABOUT YOU */}
          <section
            id="about-you-section"
            className={`space-y-2 mb-7 p-4 rounded-xl border transition-colors ${
              isLight
                ? 'border-[rgba(138,109,59,0.22)] bg-[#FAF5EB]/90 shadow-[0_4px_16px_rgba(138,109,59,0.08)]'
                : 'border-[rgba(197,160,89,0.18)] bg-[#140407]/70 shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
            }`}
          >
            <div className={`flex items-center justify-between border-b pb-2 mb-2 ${
              isLight ? 'border-[rgba(138,109,59,0.18)]' : 'border-[rgba(197,160,89,0.12)]'
            }`}>
              <h2
                className={`text-xs sm:text-[13px] font-normal tracking-[0.2em] uppercase ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                ABOUT YOU
              </h2>
              <Sparkles className={`w-3.5 h-3.5 ${isLight ? 'text-[#8A6D3B]/60' : 'text-[#C5A059]/50'}`} />
            </div>

            <p className={`text-[11px] font-serif italic ${
              isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/75'
            }`}>
              “Share only what you're comfortable sharing.”
            </p>

            {/* Larger Text Box */}
            <textarea
              id="input-about-you"
              rows={4}
              placeholder="Tell Niklaus a little about yourself..."
              value={profile.aboutYou}
              onChange={(e) => updateProfile({ aboutYou: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-lg border font-sans leading-relaxed transition-colors resize-none focus:outline-none text-sm ${
                isLight
                  ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] hover:border-[rgba(138,109,59,0.5)] focus:border-[#8A6D3B] text-[#291319] placeholder-[#8A6D3B]/40'
                  : 'bg-[#0e0205] border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.4)] focus:border-[#C5A059] text-[#F3E7D3] placeholder-[#E6D5B8]/30'
              }`}
            />

            <p className={`text-[10px] font-serif italic leading-snug ${
              isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/75'
            }`}>
              This becomes contextual memory for Niklaus during conversations, replacing repetitive inquiries with genuine familiarity.
            </p>
          </section>

          {/* 4. NICKNAMES */}
          <section
            id="nicknames-section"
            className={`space-y-3 mb-8 p-4 rounded-xl border transition-colors ${
              isLight
                ? 'border-[rgba(138,109,59,0.22)] bg-[#FAF5EB]/90 shadow-[0_4px_16px_rgba(138,109,59,0.08)]'
                : 'border-[rgba(197,160,89,0.18)] bg-[#140407]/70 shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
            }`}
          >
            <div className={`border-b pb-2 ${isLight ? 'border-[rgba(138,109,59,0.18)]' : 'border-[rgba(197,160,89,0.12)]'}`}>
              <h2
                className={`text-xs sm:text-[13px] font-normal tracking-[0.2em] uppercase ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                NICKNAMES
              </h2>
              <p className={`text-xs font-serif italic mt-1 ${
                isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/80'
              }`}>
                What would you like Niklaus to call you?
              </p>
            </div>

            {/* Nickname Chips List */}
            <div className="flex flex-wrap gap-2 pt-1">
              {profile.nicknames.map((nick) => (
                <div
                  key={nick}
                  className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border text-xs font-serif shadow-sm transition-colors ${
                    isLight
                      ? 'border-[rgba(138,109,59,0.35)] bg-[#EFE7D8] text-[#291319] hover:border-[#8A6D3B]'
                      : 'border-[rgba(197,160,89,0.3)] bg-[#20060d] text-[#F3E7D3] hover:border-[#C5A059]'
                  }`}
                >
                  <span>{nick}</span>
                  <button
                    onClick={() => handleRemoveNickname(nick)}
                    className={`p-0.5 rounded-full cursor-pointer transition-colors ${
                      isLight
                        ? 'text-[#8A6D3B] hover:text-[#291319] hover:bg-black/10'
                        : 'text-[#C5A059]/60 hover:text-[#C5A059] hover:bg-black/30'
                    }`}
                    aria-label={`Remove nickname ${nick}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Nickname Input */}
            <form onSubmit={handleAddNickname} className="flex items-center space-x-2 pt-1">
              <input
                id="input-nickname"
                type="text"
                placeholder="Add a nickname..."
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                className={`flex-1 px-3.5 py-2 rounded-lg border font-sans transition-colors focus:outline-none text-xs sm:text-sm ${
                  isLight
                    ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] hover:border-[rgba(138,109,59,0.5)] focus:border-[#8A6D3B] text-[#291319] placeholder-[#8A6D3B]/40'
                    : 'bg-[#0e0205] border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.4)] focus:border-[#C5A059] text-[#F3E7D3] placeholder-[#E6D5B8]/30'
                }`}
              />
              <button
                type="submit"
                className={`px-3 py-2 rounded-lg border text-xs font-serif uppercase tracking-wider flex items-center space-x-1 cursor-pointer shrink-0 transition-colors ${
                  isLight
                    ? 'bg-[#EAE1D1] border-[rgba(138,109,59,0.35)] text-[#8A6D3B] hover:bg-[#DFD3C0] hover:text-[#291319]'
                    : 'bg-[#270810] border-[rgba(197,160,89,0.3)] text-[#C5A059] hover:bg-[#340b15] hover:text-[#F3E7D3]'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </section>

          {/* 5. ACCOUNT ACTIONS */}
          <section
            id="account-actions-section"
            className={`pt-6 pb-4 space-y-4 border-t mt-6 ${
              isLight ? 'border-[rgba(138,109,59,0.18)]' : 'border-[rgba(197,160,89,0.12)]'
            }`}
          >
            {/* SIGN OUT: Subtle Button */}
            <button
              id="sign-out-button"
              onClick={onSignOut}
              className={`w-full py-3 rounded-lg border text-xs uppercase tracking-[0.24em] font-serif transition-all duration-300 cursor-pointer text-center ${
                isLight
                  ? 'border-[rgba(138,109,59,0.3)] bg-[#FAF5EB] hover:bg-[#F2ECE0] text-[#291319]'
                  : 'border-[rgba(197,160,89,0.2)] bg-[#120306] hover:bg-[#1a0509] text-[#E6D5B8]/80 hover:text-[#F3E7D3]'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              SIGN OUT
            </button>

            {/* DELETE ACCOUNT: Visually Distinct Destructive Button */}
            <button
              id="delete-account-button"
              onClick={() => setShowDeleteModal(true)}
              className={`w-full py-2.5 rounded-lg border text-xs uppercase tracking-[0.22em] font-serif transition-all duration-300 cursor-pointer text-center flex items-center justify-center space-x-2 ${
                isLight
                  ? 'border-red-300 bg-red-50/80 hover:bg-red-100 text-red-800'
                  : 'border-red-900/35 bg-[#170306]/70 hover:bg-red-950/40 text-red-300/75 hover:text-red-200'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              <Trash2 className="w-3.5 h-3.5 opacity-70" />
              <span>DELETE ACCOUNT</span>
            </button>
          </section>
        </div>
      </motion.div>

      {/* Confirmation Modal for Delete Account */}
      <AnimatePresence>
        {showDeleteModal && (
          <div
            id="delete-account-modal-backdrop"
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md ${
              isLight ? 'bg-black/50' : 'bg-black/85'
            }`}
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              id="delete-account-confirmation-dialog"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-sm rounded-xl p-6 border shadow-[0_20px_50px_rgba(0,0,0,0.5)] ${
                isLight
                  ? 'bg-[#FFFDF9] border-red-300 text-[#291319]'
                  : 'bg-[#140205] border-red-900/50 text-[#E6D5B8]'
              }`}
              style={{
                background: isLight
                  ? '#FFFDF9'
                  : 'linear-gradient(180deg, #220409 0%, #140205 100%)',
              }}
            >
              <div className="flex items-center space-x-3 mb-3 text-red-500">
                <div className={`p-2 rounded-full border ${
                  isLight ? 'bg-red-100/80 border-red-200' : 'bg-red-950/60 border-red-800/40'
                }`}>
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <h3
                  className={`text-base font-normal tracking-[0.14em] uppercase font-serif ${
                    isLight ? 'text-red-900' : 'text-red-200'
                  }`}
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  Delete your HYBRID account?
                </h3>
              </div>

              <p className={`text-xs font-serif leading-relaxed mb-6 ${
                isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/80'
              }`}>
                This will permanently remove your account and associated data. This action cannot be undone.
              </p>

              <div className="flex items-center justify-end space-x-3">
                <button
                  id="cancel-delete-account"
                  onClick={() => setShowDeleteModal(false)}
                  className={`px-4 py-2 rounded border text-xs font-serif uppercase tracking-wider cursor-pointer ${
                    isLight
                      ? 'border-[rgba(138,109,59,0.3)] text-[#291319] hover:bg-[#F2ECE0]'
                      : 'border-[rgba(197,160,89,0.25)] text-[#E6D5B8]/80 hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
                  }`}
                >
                  CANCEL
                </button>
                <button
                  id="confirm-delete-account"
                  onClick={handleDeleteAccount}
                  className={`px-4 py-2 rounded text-xs font-serif uppercase tracking-wider cursor-pointer ${
                    isLight
                      ? 'bg-red-700 hover:bg-red-800 text-white shadow-md'
                      : 'bg-red-950 border border-red-700/60 text-red-200 hover:bg-red-900 hover:text-white shadow-[0_0_15px_rgba(200,30,40,0.3)]'
                  }`}
                >
                  DELETE ACCOUNT
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

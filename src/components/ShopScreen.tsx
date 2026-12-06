/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  X,
  Sparkles,
  Info,
  CheckCircle2,
  Tv,
  Calendar,
  MessageSquare,
  Flame,
  Award,
  ShieldAlert,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext.tsx';
import { useBlood } from '../context/BloodContext.tsx';

interface ShopScreenProps {
  onBack: () => void;
}

interface BloodPack {
  id: string;
  name: string;
  amount: number;
  price: string;
  bagCount: number;
  popular?: boolean;
}

const BLOOD_PACKS: BloodPack[] = [
  { id: 'pack-1', name: 'Vial Transfusion', amount: 3000, price: '₹249', bagCount: 1 },
  { id: 'pack-2', name: 'Quarter Flask', amount: 6500, price: '₹499', bagCount: 2 },
  { id: 'pack-3', name: 'Mikaelson Reserve', amount: 13500, price: '₹999', bagCount: 3, popular: true },
  { id: 'pack-4', name: 'Ancient Harvest', amount: 20250, price: '₹1,499', bagCount: 4 },
  { id: 'pack-5', name: 'Lafayette Cache', amount: 28500, price: '₹1,999', bagCount: 5 },
  { id: 'pack-6', name: 'Original Sovereign', amount: 60000, price: '₹3,999', bagCount: 6 },
];

/**
 * Visual Blood Bag Stacking Component
 * Visually stacks 1 to 6 blood bags with neat offsets and depth.
 */
const BloodBagVisualStack: React.FC<{ count: number }> = ({ count }) => {
  const bloodBagImg = '/blood-bag.png';

  const renderBags = () => {
    switch (count) {
      case 1:
        return (
          <div className="relative w-20 h-24 flex items-center justify-center">
            <img
              src={bloodBagImg}
              alt="1 Blood Bag"
              className="w-16 h-20 object-contain drop-shadow-[0_8px_16px_rgba(200,20,40,0.4)] transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        );

      case 2:
        return (
          <div className="relative w-24 h-24 flex items-center justify-center">
            <img
              src={bloodBagImg}
              alt="Blood Bag 1"
              className="absolute left-1.5 bottom-1 w-14 h-18 object-contain -rotate-8 drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 2"
              className="absolute right-1.5 bottom-1 w-14 h-18 object-contain rotate-8 drop-shadow-[0_8px_16px_rgba(200,20,40,0.45)] z-20 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        );

      case 3:
        return (
          <div className="relative w-28 h-24 flex items-center justify-center">
            <img
              src={bloodBagImg}
              alt="Blood Bag 1"
              className="absolute left-0 bottom-1 w-13 h-17 object-contain -rotate-14 opacity-90 drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)] z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 2"
              className="absolute right-0 bottom-1 w-13 h-17 object-contain rotate-14 opacity-90 drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)] z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 3"
              className="relative bottom-0.5 w-15 h-19 object-contain drop-shadow-[0_10px_20px_rgba(200,20,40,0.5)] z-20 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        );

      case 4:
        return (
          <div className="relative w-28 h-24 flex items-center justify-center">
            <img
              src={bloodBagImg}
              alt="Blood Bag 1"
              className="absolute left-1 top-0.5 w-12 h-16 object-contain -rotate-16 opacity-85 z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 2"
              className="absolute right-1 top-0.5 w-12 h-16 object-contain rotate-16 opacity-85 z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 3"
              className="absolute left-3 bottom-0.5 w-13 h-17 object-contain -rotate-6 drop-shadow-[0_6px_14px_rgba(0,0,0,0.8)] z-20"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 4"
              className="absolute right-3 bottom-0.5 w-13 h-17 object-contain rotate-6 drop-shadow-[0_8px_18px_rgba(200,20,40,0.5)] z-30 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        );

      case 5:
        return (
          <div className="relative w-32 h-24 flex items-center justify-center">
            <img
              src={bloodBagImg}
              alt="Blood Bag 1"
              className="absolute left-0 top-1 w-11 h-15 object-contain -rotate-20 opacity-80 z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 2"
              className="absolute right-0 top-1 w-11 h-15 object-contain rotate-20 opacity-80 z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 3"
              className="absolute left-4 bottom-1 w-12 h-16 object-contain -rotate-10 z-20"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 4"
              className="absolute right-4 bottom-1 w-12 h-16 object-contain rotate-10 z-20"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 5"
              className="relative bottom-0 w-14 h-18 object-contain drop-shadow-[0_10px_22px_rgba(200,20,40,0.55)] z-30 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        );

      case 6:
      default:
        return (
          <div className="relative w-32 h-24 flex items-center justify-center">
            <img
              src={bloodBagImg}
              alt="Blood Bag 1"
              className="absolute left-0 top-0.5 w-10 h-14 object-contain -rotate-24 opacity-75 z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 2"
              className="absolute right-0 top-0.5 w-10 h-14 object-contain rotate-24 opacity-75 z-10"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 3"
              className="absolute left-2.5 top-2 w-11 h-15 object-contain -rotate-12 opacity-90 z-20"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 4"
              className="absolute right-2.5 top-2 w-11 h-15 object-contain rotate-12 opacity-90 z-20"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 5"
              className="absolute left-6 bottom-0 w-13 h-17 object-contain -rotate-4 drop-shadow-[0_6px_14px_rgba(0,0,0,0.8)] z-30"
            />
            <img
              src={bloodBagImg}
              alt="Blood Bag 6"
              className="absolute right-6 bottom-0 w-13 h-17 object-contain rotate-4 drop-shadow-[0_12px_24px_rgba(200,20,40,0.6)] z-30 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        );
    }
  };

  return (
    <div className="w-full h-26 flex items-center justify-center p-1 overflow-hidden">
      {renderBags()}
    </div>
  );
};

export const ShopScreen: React.FC<ShopScreenProps> = ({ onBack }) => {
  const { isLight } = useTheme();
  const {
    bloodBalance,
    dailyLoginClaimed,
    claimDailyLogin,
    quests,
    claimQuest,
    simulateBuyPack,
    streakDays,
  } = useBlood();

  const [showAboutModal, setShowAboutModal] = useState(false);
  const [selectedPackForPurchase, setSelectedPackForPurchase] = useState<BloodPack | null>(null);
  const [showWatchAdModal, setShowWatchAdModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleClaimDaily = () => {
    if (dailyLoginClaimed) return;
    const success = claimDailyLogin();
    if (success) {
      showToast('Daily Login Claimed: +50 🩸 credited to your vaults!');
    }
  };

  const handleClaimQuest = (questId: 'first_message' | 'streak_3' | 'streak_7') => {
    const q = quests[questId];
    if (!q.completed || q.claimed) return;
    const success = claimQuest(questId);
    if (success) {
      showToast(`Quest Completed: +${q.reward} 🩸 added to your balance!`);
    }
  };

  const handleConfirmPurchase = () => {
    if (!selectedPackForPurchase) return;
    simulateBuyPack(selectedPackForPurchase.amount, selectedPackForPurchase.price);
    showToast(`Acquisition complete: +${selectedPackForPurchase.amount.toLocaleString()} 🩸 credited!`);
    setSelectedPackForPurchase(null);
  };

  return (
    <div
      id="screen-7-shop"
      className={`relative w-screen h-screen overflow-x-hidden overflow-y-auto select-none transition-colors duration-300 ${
        isLight ? 'bg-[#F6EFE5] text-[#291319]' : 'bg-[#0b0204] text-[#E6D5B8]'
      }`}
      style={{
        background: isLight
          ? 'radial-gradient(circle at 50% 10%, #FFFDF9 0%, #F5ECE0 55%, #EADBCA 100%)'
          : 'radial-gradient(circle at 50% 10%, #20050b 0%, #120205 60%, #080103 100%)',
      }}
    >
      {/* Background Ambience / Glow */}
      <div
        className="fixed top-10 left-1/2 -translate-x-1/2 w-[380px] sm:w-[540px] h-[380px] rounded-full pointer-events-none blur-[110px]"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(200, 30, 45, 0.08) 0%, rgba(138, 109, 59, 0.1) 60%, transparent 80%)'
            : 'radial-gradient(circle, rgba(185, 20, 35, 0.2) 0%, rgba(35, 6, 12, 0.3) 60%, transparent 80%)',
        }}
      />

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-xl mx-auto px-4 sm:px-6 pt-5 pb-16 min-h-screen flex flex-col justify-between"
      >
        <div>
          {/* TOP BAR / NAVIGATION & BLOOD BALANCE COUNTER */}
          <header className="w-full flex items-center justify-between mb-6">
            {/* Back Button */}
            <button
              id="shop-back-button"
              onClick={onBack}
              className={`group flex items-center space-x-2 py-1.5 px-3 -ml-2 rounded-lg transition-all cursor-pointer ${
                isLight
                  ? 'text-[#8A6D3B] hover:text-[#5C3D18] hover:bg-[#8A6D3B]/10'
                  : 'text-[#C5A059]/80 hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
              }`}
              aria-label="Return to previous screen"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" />
              <span
                className="text-xs uppercase tracking-[0.2em] font-serif"
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Return
              </span>
            </button>

            {/* User's Blood Balance Counter in Corner */}
            <div
              id="shop-blood-counter"
              className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border shadow-sm transition-all duration-300 ${
                isLight
                  ? 'bg-[#FFF9F0] border-[rgba(138,109,59,0.35)] shadow-[0_2px_8px_rgba(138,109,59,0.1)] text-[#291319]'
                  : 'bg-[#1a0408]/90 border-[rgba(197,160,89,0.4)] shadow-[0_0_15px_rgba(197,160,89,0.18)] text-[#F3E7D3]'
              }`}
            >
              <span className="text-sm font-semibold font-serif tracking-wider">
                {bloodBalance.toLocaleString()}
              </span>
              <span className="text-base leading-none" role="img" aria-label="blood drops">
                🩸
              </span>
            </div>
          </header>

          {/* SCREEN TITLE & AURA */}
          <div className="text-center mb-6">
            <h1
              id="shop-title"
              className={`text-2xl sm:text-3xl font-bold tracking-[0.2em] uppercase font-serif ${
                isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
              }`}
              style={{
                fontFamily: "'Cinzel', 'Georgia', serif",
                textShadow: isLight
                  ? '0 1px 4px rgba(138,109,59,0.2)'
                  : '0 0 16px rgba(197, 160, 89, 0.35)',
              }}
            >
              The Blood Vault
            </h1>
            <p
              className={`text-xs sm:text-sm font-serif italic mt-1 max-w-md mx-auto ${
                isLight ? 'text-[#6D4952]' : 'text-[#E6D5B8]/80'
              }`}
            >
              “In the French Quarter, blood is leverage, sustenance, and immortality.”
            </p>
          </div>

          {/* ================================================== */}
          {/* SECTION 1 — BLOOD PACKS                           */}
          {/* ================================================== */}
          <section id="section-blood-packs" className="mb-8">
            <div className="mb-2">
              <h2
                className={`text-lg sm:text-xl font-bold tracking-[0.16em] uppercase font-serif flex items-center space-x-2 ${
                  isLight ? 'text-[#3B151E]' : 'text-[#F3E7D3]'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                <span>🩸 Blood Packs</span>
              </h2>
            </div>

            {/* SIX BLOOD PACK CARDS */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4 mt-4">
              {BLOOD_PACKS.map((pack, idx) => (
                <div
                  key={pack.id}
                  id={`blood-pack-card-${idx + 1}`}
                  className={`group relative rounded-xl p-3 sm:p-4 flex flex-col justify-between border transition-all duration-300 ${
                    isLight
                      ? 'bg-gradient-to-b from-[#FFFFFF] to-[#FBF6EE] border-[rgba(138,109,59,0.25)] hover:border-[#8A6D3B] shadow-[0_4px_14px_rgba(138,109,59,0.08)] hover:shadow-[0_8px_20px_rgba(138,109,59,0.18)]'
                      : 'bg-gradient-to-b from-[#1c0409] via-[#140206] to-[#0d0104] border-[rgba(197,160,89,0.22)] hover:border-[#C5A059] shadow-[0_4px_16px_rgba(0,0,0,0.6)] hover:shadow-[0_6px_22px_rgba(197,160,89,0.18)]'
                  }`}
                >
                  {/* Popular Badge */}
                  {pack.popular && (
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#C5A059] to-[#E5C788] text-[#120204] text-[10px] font-serif uppercase tracking-widest font-semibold shadow-md whitespace-nowrap">
                      Best Value
                    </div>
                  )}

                  {/* Visual Stack of Blood Bags */}
                  <BloodBagVisualStack count={pack.bagCount} />

                  {/* Blood Amount */}
                  <div className="text-center mt-2">
                    <div
                      className={`text-base sm:text-lg font-bold font-serif tracking-wide ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                      }`}
                    >
                      {pack.amount.toLocaleString()} 🩸
                    </div>
                    <div
                      className={`text-[11px] font-serif uppercase tracking-wider mt-0.5 ${
                        isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/65'
                      }`}
                    >
                      {pack.name}
                    </div>
                  </div>

                  {/* Price & Clickable Purchase Button */}
                  <div className="mt-3.5 pt-2.5 border-t border-[rgba(197,160,89,0.15)] flex flex-col items-center">
                    <div
                      className={`text-sm sm:text-base font-semibold font-serif mb-2 ${
                        isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                      }`}
                    >
                      {pack.price}
                    </div>
                    <button
                      id={`buy-pack-${idx + 1}`}
                      onClick={() => setSelectedPackForPurchase(pack)}
                      className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-[#C5A059] via-[#DEB86D] to-[#C5A059] text-[#160307] font-serif uppercase tracking-[0.14em] font-bold text-xs shadow-md hover:shadow-[0_0_15px_rgba(197,160,89,0.35)] active:scale-[0.98] transition-all cursor-pointer text-center truncate"
                    >
                      Acquire
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ================================================== */}
          {/* SECTION 2 — FREE BLOOD                            */}
          {/* ================================================== */}
          <section id="section-free-blood" className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h2
                className={`text-lg sm:text-xl font-bold tracking-[0.16em] uppercase font-serif ${
                  isLight ? 'text-[#3B151E]' : 'text-[#F3E7D3]'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Free Blood
              </h2>

              {/* Aligned to the right: clickable option "About Blood" */}
              <button
                id="shop-about-blood-btn"
                onClick={() => setShowAboutModal(true)}
                className={`inline-flex items-center space-x-1.5 text-xs font-serif uppercase tracking-[0.15em] py-1 px-2.5 rounded-lg border transition-colors cursor-pointer ${
                  isLight
                    ? 'border-[#8A6D3B]/30 text-[#8A6D3B] hover:bg-[#8A6D3B]/10 hover:border-[#8A6D3B]'
                    : 'border-[#C5A059]/30 text-[#C5A059] hover:bg-[#C5A059]/10 hover:border-[#C5A059]'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>About Blood</span>
              </button>
            </div>

            <div className="space-y-3">
              {/* 1. Watch Ad */}
              <div
                id="item-watch-ad"
                className={`p-3.5 sm:p-4 rounded-xl border flex items-center justify-between transition-all ${
                  isLight
                    ? 'bg-[#FFFFFF] border-[rgba(138,109,59,0.2)] shadow-[0_2px_8px_rgba(138,109,59,0.06)]'
                    : 'bg-[#150307] border-[rgba(197,160,89,0.2)]'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                      isLight
                        ? 'bg-[#F9F3EA] border-[#8A6D3B]/30 text-[#8A6D3B]'
                        : 'bg-[#22050c] border-[#C5A059]/30 text-[#C5A059]'
                    }`}
                  >
                    <Tv className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-sm sm:text-base font-semibold font-serif ${
                        isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                      }`}
                    >
                      Watch Ad
                    </h3>
                    <p
                      className={`text-xs font-serif font-medium mt-0.5 ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                      }`}
                    >
                      Reward: +100 🩸
                    </p>
                  </div>
                </div>

                <button
                  id="btn-watch-ad"
                  onClick={() => setShowWatchAdModal(true)}
                  className={`py-2 px-4 rounded-lg font-serif uppercase tracking-[0.15em] font-semibold text-xs transition-all cursor-pointer shrink-0 shadow-sm ${
                    isLight
                      ? 'bg-[#8A6D3B] hover:bg-[#72572C] text-white'
                      : 'bg-gradient-to-r from-[#C5A059] to-[#DEB86D] text-[#120204] hover:shadow-[0_0_12px_rgba(197,160,89,0.3)]'
                  }`}
                >
                  Watch
                </button>
              </div>

              {/* 2. Daily Login */}
              <div
                id="item-daily-login"
                className={`p-3.5 sm:p-4 rounded-xl border flex items-center justify-between transition-all ${
                  isLight
                    ? 'bg-[#FFFFFF] border-[rgba(138,109,59,0.2)] shadow-[0_2px_8px_rgba(138,109,59,0.06)]'
                    : 'bg-[#150307] border-[rgba(197,160,89,0.2)]'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                      isLight
                        ? 'bg-[#F9F3EA] border-[#8A6D3B]/30 text-[#8A6D3B]'
                        : 'bg-[#22050c] border-[#C5A059]/30 text-[#C5A059]'
                    }`}
                  >
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-sm sm:text-base font-semibold font-serif ${
                        isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                      }`}
                    >
                      Daily Login
                    </h3>
                    <p
                      className={`text-xs font-serif font-medium mt-0.5 ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                      }`}
                    >
                      Reward: +50 🩸
                    </p>
                  </div>
                </div>

                <button
                  id="btn-daily-login"
                  disabled={dailyLoginClaimed}
                  onClick={handleClaimDaily}
                  className={`py-2 px-4 rounded-lg font-serif uppercase tracking-[0.15em] font-semibold text-xs transition-all shrink-0 ${
                    dailyLoginClaimed
                      ? isLight
                        ? 'bg-[#EADCCB] text-[#7A5B64] cursor-not-allowed border border-[#D5C1AA]'
                        : 'bg-[#22080f] text-[#C5A059]/50 cursor-not-allowed border border-[#C5A059]/20'
                      : isLight
                      ? 'bg-[#8A6D3B] hover:bg-[#72572C] text-white shadow-sm cursor-pointer'
                      : 'bg-gradient-to-r from-[#C5A059] to-[#DEB86D] text-[#120204] hover:shadow-[0_0_12px_rgba(197,160,89,0.3)] cursor-pointer'
                  }`}
                >
                  {dailyLoginClaimed ? 'Claimed ✓' : 'Claim'}
                </button>
              </div>
            </div>
          </section>

          {/* ================================================== */}
          {/* SECTION 3 — QUEST                                 */}
          {/* ================================================== */}
          <section id="section-quest" className="mb-8">
            <h2
              className={`text-lg sm:text-xl font-bold tracking-[0.16em] uppercase font-serif mb-3 ${
                isLight ? 'text-[#3B151E]' : 'text-[#F3E7D3]'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              Quest
            </h2>

            <div className="space-y-3">
              {/* QUEST 1: Send your first message (+100 🩸) */}
              <div
                id="quest-first-message"
                className={`p-3.5 sm:p-4 rounded-xl border flex items-center justify-between transition-all ${
                  isLight
                    ? 'bg-[#FFFFFF] border-[rgba(138,109,59,0.2)] shadow-[0_2px_8px_rgba(138,109,59,0.06)]'
                    : 'bg-[#150307] border-[rgba(197,160,89,0.2)]'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                      quests.first_message.claimed
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400'
                        : isLight
                        ? 'bg-[#F9F3EA] border-[#8A6D3B]/30 text-[#8A6D3B]'
                        : 'bg-[#22050c] border-[#C5A059]/30 text-[#C5A059]'
                    }`}
                  >
                    {quests.first_message.claimed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <MessageSquare className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-sm sm:text-base font-semibold font-serif truncate ${
                        isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                      }`}
                    >
                      Send your first message
                    </h3>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <span
                        className={`text-xs font-serif font-medium ${
                          isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                        }`}
                      >
                        +100 🩸
                      </span>
                      <span
                        className={`text-[11px] font-serif ${
                          quests.first_message.completed ? 'text-emerald-500' : 'text-[#A0707D]'
                        }`}
                      >
                        • {quests.first_message.completed ? 'Completed' : 'Talk with Niklaus to unlock'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  id="btn-claim-quest-1"
                  disabled={!quests.first_message.completed || quests.first_message.claimed}
                  onClick={() => handleClaimQuest('first_message')}
                  className={`py-2 px-4 rounded-lg font-serif uppercase tracking-[0.15em] font-semibold text-xs transition-all shrink-0 ${
                    quests.first_message.claimed
                      ? isLight
                        ? 'bg-[#EADCCB] text-[#7A5B64] cursor-not-allowed border border-[#D5C1AA]'
                        : 'bg-[#22080f] text-[#C5A059]/50 cursor-not-allowed border border-[#C5A059]/20'
                      : quests.first_message.completed
                      ? isLight
                        ? 'bg-[#8A6D3B] hover:bg-[#72572C] text-white shadow-sm cursor-pointer'
                        : 'bg-gradient-to-r from-[#C5A059] to-[#DEB86D] text-[#120204] hover:shadow-[0_0_15px_rgba(197,160,89,0.4)] cursor-pointer'
                      : isLight
                      ? 'bg-[#F0E4D4] text-[#8C6D77] cursor-not-allowed border border-[#E0D0BF]'
                      : 'bg-[#1e0409]/60 text-[#E6D5B8]/40 cursor-not-allowed border border-[#C5A059]/15'
                  }`}
                >
                  {quests.first_message.claimed
                    ? 'Claimed ✓'
                    : quests.first_message.completed
                    ? 'Claim'
                    : 'Locked'}
                </button>
              </div>

              {/* QUEST 2: Message 3 days in row (+250 🩸) */}
              <div
                id="quest-streak-3"
                className={`p-3.5 sm:p-4 rounded-xl border flex items-center justify-between transition-all ${
                  isLight
                    ? 'bg-[#FFFFFF] border-[rgba(138,109,59,0.2)] shadow-[0_2px_8px_rgba(138,109,59,0.06)]'
                    : 'bg-[#150307] border-[rgba(197,160,89,0.2)]'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                      quests.streak_3.claimed
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400'
                        : isLight
                        ? 'bg-[#F9F3EA] border-[#8A6D3B]/30 text-[#8A6D3B]'
                        : 'bg-[#22050c] border-[#C5A059]/30 text-[#C5A059]'
                    }`}
                  >
                    {quests.streak_3.claimed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Flame className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-sm sm:text-base font-semibold font-serif truncate ${
                        isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                      }`}
                    >
                      Message 3 days in row
                    </h3>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <span
                        className={`text-xs font-serif font-medium ${
                          isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                        }`}
                      >
                        +250 🩸
                      </span>
                      <span className="text-[11px] font-serif text-[#A0707D]">
                        • Progress: {streakDays} / 3 days
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  id="btn-claim-quest-2"
                  disabled={!quests.streak_3.completed || quests.streak_3.claimed}
                  onClick={() => handleClaimQuest('streak_3')}
                  className={`py-2 px-4 rounded-lg font-serif uppercase tracking-[0.15em] font-semibold text-xs transition-all shrink-0 ${
                    quests.streak_3.claimed
                      ? isLight
                        ? 'bg-[#EADCCB] text-[#7A5B64] cursor-not-allowed border border-[#D5C1AA]'
                        : 'bg-[#22080f] text-[#C5A059]/50 cursor-not-allowed border border-[#C5A059]/20'
                      : quests.streak_3.completed
                      ? isLight
                        ? 'bg-[#8A6D3B] hover:bg-[#72572C] text-white shadow-sm cursor-pointer'
                        : 'bg-gradient-to-r from-[#C5A059] to-[#DEB86D] text-[#120204] hover:shadow-[0_0_15px_rgba(197,160,89,0.4)] cursor-pointer'
                      : isLight
                      ? 'bg-[#F0E4D4] text-[#8C6D77] cursor-not-allowed border border-[#E0D0BF]'
                      : 'bg-[#1e0409]/60 text-[#E6D5B8]/40 cursor-not-allowed border border-[#C5A059]/15'
                  }`}
                >
                  {quests.streak_3.claimed
                    ? 'Claimed ✓'
                    : quests.streak_3.completed
                    ? 'Claim'
                    : `${streakDays}/3`}
                </button>
              </div>

              {/* QUEST 3: Message 7 days in row (+250 🩸) */}
              <div
                id="quest-streak-7"
                className={`p-3.5 sm:p-4 rounded-xl border flex items-center justify-between transition-all ${
                  isLight
                    ? 'bg-[#FFFFFF] border-[rgba(138,109,59,0.2)] shadow-[0_2px_8px_rgba(138,109,59,0.06)]'
                    : 'bg-[#150307] border-[rgba(197,160,89,0.2)]'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                      quests.streak_7.claimed
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400'
                        : isLight
                        ? 'bg-[#F9F3EA] border-[#8A6D3B]/30 text-[#8A6D3B]'
                        : 'bg-[#22050c] border-[#C5A059]/30 text-[#C5A059]'
                    }`}
                  >
                    {quests.streak_7.claimed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Award className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-sm sm:text-base font-semibold font-serif truncate ${
                        isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                      }`}
                    >
                      Message 7 days in row
                    </h3>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <span
                        className={`text-xs font-serif font-medium ${
                          isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                        }`}
                      >
                        +250 🩸
                      </span>
                      <span className="text-[11px] font-serif text-[#A0707D]">
                        • Progress: {streakDays} / 7 days
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  id="btn-claim-quest-3"
                  disabled={!quests.streak_7.completed || quests.streak_7.claimed}
                  onClick={() => handleClaimQuest('streak_7')}
                  className={`py-2 px-4 rounded-lg font-serif uppercase tracking-[0.15em] font-semibold text-xs transition-all shrink-0 ${
                    quests.streak_7.claimed
                      ? isLight
                        ? 'bg-[#EADCCB] text-[#7A5B64] cursor-not-allowed border border-[#D5C1AA]'
                        : 'bg-[#22080f] text-[#C5A059]/50 cursor-not-allowed border border-[#C5A059]/20'
                      : quests.streak_7.completed
                      ? isLight
                        ? 'bg-[#8A6D3B] hover:bg-[#72572C] text-white shadow-sm cursor-pointer'
                        : 'bg-gradient-to-r from-[#C5A059] to-[#DEB86D] text-[#120204] hover:shadow-[0_0_15px_rgba(197,160,89,0.4)] cursor-pointer'
                      : isLight
                      ? 'bg-[#F0E4D4] text-[#8C6D77] cursor-not-allowed border border-[#E0D0BF]'
                      : 'bg-[#1e0409]/60 text-[#E6D5B8]/40 cursor-not-allowed border border-[#C5A059]/15'
                  }`}
                >
                  {quests.streak_7.claimed
                    ? 'Claimed ✓'
                    : quests.streak_7.completed
                    ? 'Claim'
                    : `${streakDays}/7`}
                </button>
              </div>
            </div>
          </section>
        </div>
      </motion.div>

      {/* ================================================== */}
      {/* ABOUT BLOOD MODAL                                  */}
      {/* ================================================== */}
      <AnimatePresence>
        {showAboutModal && (
          <div
            id="about-blood-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setShowAboutModal(false)}
          >
            <motion.div
              id="about-blood-modal"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl p-6 sm:p-7 border shadow-[0_25px_60px_rgba(0,0,0,0.95)] ${
                isLight
                  ? 'bg-gradient-to-b from-[#FFFDF9] via-[#F8F2E7] to-[#F0E5D5] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-gradient-to-b from-[#240810] via-[#160307] to-[#0d0104] border-[#C5A059]/40 text-[#E6D5B8]'
              }`}
            >
              {/* Close Button */}
              <button
                id="about-blood-close-btn"
                onClick={() => setShowAboutModal(false)}
                className={`absolute top-4 right-4 p-1.5 rounded-lg cursor-pointer transition-colors ${
                  isLight
                    ? 'text-[#8A6D3B]/70 hover:text-[#8A6D3B] hover:bg-[#8A6D3B]/10'
                    : 'text-[#C5A059]/70 hover:text-[#C5A059] hover:bg-[#C5A059]/10'
                }`}
                aria-label="Close About Blood modal"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title: 🩸 About Blood */}
              <div className="mb-4">
                <h3
                  className={`text-lg sm:text-xl font-normal tracking-[0.16em] uppercase font-serif flex items-center space-x-2 ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  <span>🩸 About Blood</span>
                </h3>
              </div>

              {/* Required Explanation Text */}
              <div className="space-y-3 font-serif leading-relaxed text-sm">
                <p
                  className={`font-semibold text-sm ${
                    isLight ? 'text-[#3E131E]' : 'text-[#F3E7D3]'
                  }`}
                >
                  There is always a price to pay 🩸.
                </p>
                <p className={`${isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/85'}`}>
                  Each reply you receive costs a few drops of Blood. Niklaus needs this Blood to think and give more thoughtful answers. The longer the reply, the more Blood it consumes.
                </p>
              </div>

              {/* Subsection: 🩸 Earn Free Blood */}
              <div
                className={`mt-6 p-4 rounded-xl border ${
                  isLight
                    ? 'bg-[#FAF4EB] border-[#8A6D3B]/25'
                    : 'bg-[#180308] border-[#C5A059]/25'
                }`}
              >
                <h4
                  className={`text-sm sm:text-base font-bold tracking-[0.12em] font-serif uppercase mb-2 ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                >
                  🩸 Earn Free Blood
                </h4>
                <ol
                  className={`space-y-2 text-xs sm:text-sm font-serif ${
                    isLight ? 'text-[#4A262E]' : 'text-[#E6D5B8]/85'
                  }`}
                >
                  <li className="flex items-start space-x-2">
                    <span className={isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}>1.</span>
                    <span>Watch a short ad.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className={isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}>2.</span>
                    <span>Free Blood every day.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className={isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}>3.</span>
                    <span>Complete quests.</span>
                  </li>
                </ol>
              </div>

              {/* Clear Close Button */}
              <button
                onClick={() => setShowAboutModal(false)}
                className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#DEB86D] to-[#C5A059] text-[#120204] font-serif uppercase tracking-[0.18em] font-bold text-xs shadow-md cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99]"
              >
                Understood
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================== */}
      {/* PURCHASE INTERACTION / SAFE CHECKOUT MODAL          */}
      {/* ================================================== */}
      <AnimatePresence>
        {selectedPackForPurchase && (
          <div
            id="purchase-pack-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setSelectedPackForPurchase(null)}
          >
            <motion.div
              id="purchase-pack-modal"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-md rounded-2xl p-6 border shadow-[0_25px_60px_rgba(0,0,0,0.95)] ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-gradient-to-b from-[#250711] to-[#120206] border-[#C5A059]/40 text-[#E6D5B8]'
              }`}
            >
              <button
                onClick={() => setSelectedPackForPurchase(null)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-[#C5A059]/70 hover:text-[#C5A059] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-4">
                <div className="w-16 h-16 mx-auto mb-2 flex items-center justify-center">
                  <img
                    src="/blood-bag.png"
                    alt="Blood Bag"
                    className="w-14 h-16 object-contain drop-shadow-[0_4px_12px_rgba(200,20,40,0.5)]"
                  />
                </div>
                <h3
                  className={`text-lg font-bold tracking-[0.16em] uppercase font-serif ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  {selectedPackForPurchase.name}
                </h3>
                <p className="text-xl font-bold font-serif text-[#DE2A3C] mt-1">
                  +{selectedPackForPurchase.amount.toLocaleString()} 🩸
                </p>
                <p
                  className={`text-xs font-serif mt-0.5 ${
                    isLight ? 'text-[#6D4952]' : 'text-[#E6D5B8]/70'
                  }`}
                >
                  Amount: {selectedPackForPurchase.price}
                </p>
              </div>

              <div
                className={`p-3 rounded-lg border text-xs font-serif mb-5 leading-relaxed ${
                  isLight
                    ? 'bg-[#FAF4EB] border-[#8A6D3B]/25 text-[#5C3F46]'
                    : 'bg-[#180308] border-[#C5A059]/25 text-[#E6D5B8]/75'
                }`}
              >
                Safe Sandbox Mode: Real payment gateway is not yet configured in this deployment. You can confirm this simulated acquisition to credit blood to your vaults for testing conversation flows.
              </div>

              <div className="space-y-2">
                <button
                  id="confirm-purchase-btn"
                  onClick={handleConfirmPurchase}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#DEB86D] to-[#C5A059] text-[#120204] font-serif uppercase tracking-[0.16em] font-bold text-xs shadow-md cursor-pointer hover:shadow-[0_0_15px_rgba(197,160,89,0.4)]"
                >
                  Confirm Transfusion ({selectedPackForPurchase.price})
                </button>
                <button
                  onClick={() => setSelectedPackForPurchase(null)}
                  className={`w-full py-2.5 rounded-xl border text-xs font-serif uppercase tracking-wider cursor-pointer ${
                    isLight
                      ? 'border-[rgba(138,109,59,0.3)] text-[#5C3F46] hover:bg-[#8A6D3B]/10'
                      : 'border-[rgba(197,160,89,0.25)] text-[#E6D5B8]/70 hover:bg-[#C5A059]/10'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================== */}
      {/* REWARDED AD PLACEHOLDER / PROVIDER CONNECT MODAL   */}
      {/* ================================================== */}
      <AnimatePresence>
        {showWatchAdModal && (
          <div
            id="watch-ad-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setShowWatchAdModal(false)}
          >
            <motion.div
              id="watch-ad-modal"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-md rounded-2xl p-6 border shadow-[0_25px_60px_rgba(0,0,0,0.95)] ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-gradient-to-b from-[#240810] to-[#120206] border-[#C5A059]/40 text-[#E6D5B8]'
              }`}
            >
              <button
                onClick={() => setShowWatchAdModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-[#C5A059]/70 hover:text-[#C5A059] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/40 mx-auto flex items-center justify-center text-[#C5A059] mb-2">
                  <Tv className="w-6 h-6" />
                </div>
                <h3
                  className={`text-lg font-bold tracking-[0.16em] uppercase font-serif ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  Rewarded Ad Network
                </h3>
                <p className="text-sm font-serif text-[#C5A059] font-medium mt-1">
                  Reward: +100 🩸
                </p>
              </div>

              <div
                className={`p-3.5 rounded-lg border text-xs font-serif leading-relaxed mb-5 ${
                  isLight
                    ? 'bg-[#FAF4EB] border-[#8A6D3B]/25 text-[#5C3F46]'
                    : 'bg-[#180308] border-[#C5A059]/25 text-[#E6D5B8]/80'
                }`}
              >
                <div className="flex items-start space-x-2">
                  <ShieldAlert className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <p>
                    No third-party advertising SDK (e.g. Google AdMob or Unity Ads) is currently connected to this environment. In production, viewing a sponsored 30-second transmission will grant +100 🩸.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    useBlood().addBlood(100, 'Test Ad Reward');
                    showToast('Rewarded transmission simulated: +100 🩸 credited!');
                    setShowWatchAdModal(false);
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#DEB86D] to-[#C5A059] text-[#120204] font-serif uppercase tracking-[0.16em] font-bold text-xs shadow-md cursor-pointer hover:shadow-[0_0_15px_rgba(197,160,89,0.4)]"
                >
                  Simulate Ad Reward (+100 🩸)
                </button>
                <button
                  onClick={() => setShowWatchAdModal(false)}
                  className={`w-full py-2.5 rounded-xl border text-xs font-serif uppercase tracking-wider cursor-pointer ${
                    isLight
                      ? 'border-[rgba(138,109,59,0.3)] text-[#5C3F46] hover:bg-[#8A6D3B]/10'
                      : 'border-[rgba(197,160,89,0.25)] text-[#E6D5B8]/70 hover:bg-[#C5A059]/10'
                  }`}
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================== */}
      {/* TOAST NOTIFICATION                                 */}
      {/* ================================================== */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl border shadow-2xl flex items-center space-x-2 text-xs font-serif tracking-wide ${
              isLight
                ? 'bg-[#FFFDF9] border-[#8A6D3B] text-[#291319]'
                : 'bg-[#21060d] border-[#C5A059] text-[#F3E7D3]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

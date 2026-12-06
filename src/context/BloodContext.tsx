/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface QuestState {
  id: 'first_message' | 'streak_3' | 'streak_7';
  title: string;
  reward: number;
  completed: boolean;
  claimed: boolean;
  progress: number;
  target: number;
}

export interface BloodContextType {
  bloodBalance: number;
  addBlood: (amount: number, reason?: string) => void;
  spendBlood: (amount: number, reason?: string) => boolean;
  calculateBloodCost: (replyText: string) => number;
  dailyLoginClaimed: boolean;
  claimDailyLogin: () => boolean;
  quests: {
    first_message: QuestState;
    streak_3: QuestState;
    streak_7: QuestState;
  };
  claimQuest: (questId: 'first_message' | 'streak_3' | 'streak_7') => boolean;
  recordMessageSent: () => void;
  recordReplyReceived: (replyText: string) => { cost: number; remaining: number };
  simulateBuyPack: (bloodAmount: number, priceLabel: string) => void;
  streakDays: number;
  hasSentFirstMessage: boolean;
  totalMessagesSent: number;
}

const STORAGE_KEYS = {
  BALANCE: 'hybrid_blood_balance',
  LAST_DAILY: 'hybrid_blood_last_daily_date',
  MESSAGE_DATES: 'hybrid_blood_message_dates',
  TOTAL_MESSAGES: 'hybrid_blood_total_messages',
  CLAIMED_QUESTS: 'hybrid_blood_claimed_quests',
};

const BloodContext = createContext<BloodContextType | undefined>(undefined);

function getTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function calculateStreak(dates: string[]): number {
  if (!dates || dates.length === 0) return 0;
  const uniqueSorted = Array.from(new Set(dates)).sort().reverse();
  const today = getTodayString();

  // Check if today or yesterday is the most recent active day
  const mostRecent = uniqueSorted[0];
  const mostRecentDate = new Date(mostRecent + 'T00:00:00');
  const todayDate = new Date(today + 'T00:00:00');
  const diffDays = Math.round((todayDate.getTime() - mostRecentDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays > 1) {
    // Streak broken
    return 0;
  }

  let streak = 1;
  let currentDate = mostRecentDate;

  for (let i = 1; i < uniqueSorted.length; i++) {
    const prevDate = new Date(uniqueSorted[i] + 'T00:00:00');
    const dayGap = Math.round((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    if (dayGap === 1) {
      streak += 1;
      currentDate = prevDate;
    } else {
      break;
    }
  }

  return streak;
}

export const BloodProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Blood Balance (Default 500 initial drops)
  const [bloodBalance, setBloodBalance] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BALANCE);
      if (saved !== null) {
        const val = parseInt(saved, 10);
        return isNaN(val) ? 500 : val;
      }
    } catch {
      // fallback
    }
    return 500;
  });

  // Daily Claim tracking
  const [lastDailyDate, setLastDailyDate] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.LAST_DAILY) || '';
    } catch {
      return '';
    }
  });

  // Message activity tracking for streaks and quests
  const [messageDates, setMessageDates] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MESSAGE_DATES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [totalMessages, setTotalMessages] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TOTAL_MESSAGES);
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  // Claimed Quests set
  const [claimedQuests, setClaimedQuests] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLAIMED_QUESTS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Persist balance changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BALANCE, bloodBalance.toString());
    } catch (e) {
      console.error('Failed to save blood balance', e);
    }
  }, [bloodBalance]);

  const addBlood = (amount: number, _reason?: string) => {
    if (amount <= 0) return;
    setBloodBalance((prev) => prev + amount);
  };

  const spendBlood = (amount: number, _reason?: string): boolean => {
    if (amount <= 0) return true;
    if (bloodBalance < amount) {
      return false;
    }
    setBloodBalance((prev) => Math.max(0, prev - amount));
    return true;
  };

  /**
   * Deterministic Blood calculation based on generated reply length:
   * Minimum cost: 5 drops
   * +1 drop per 25 characters
   * Longer replies consume more blood as stated in lore.
   */
  const calculateBloodCost = (replyText: string): number => {
    if (!replyText) return 5;
    const len = replyText.trim().length;
    const cost = 5 + Math.floor(len / 25);
    return Math.max(5, cost);
  };

  const dailyLoginClaimed = lastDailyDate === getTodayString();

  const claimDailyLogin = (): boolean => {
    const today = getTodayString();
    if (lastDailyDate === today) {
      return false; // already claimed today
    }
    setLastDailyDate(today);
    try {
      localStorage.setItem(STORAGE_KEYS.LAST_DAILY, today);
    } catch (e) {
      console.error(e);
    }
    addBlood(50, 'Daily Login Reward');
    return true;
  };

  const streakDays = calculateStreak(messageDates);
  const hasSentFirstMessage = totalMessages > 0;

  // Record user messaging
  const recordMessageSent = () => {
    const today = getTodayString();
    const updatedDates = messageDates.includes(today) ? messageDates : [...messageDates, today];
    const newTotal = totalMessages + 1;

    setMessageDates(updatedDates);
    setTotalMessages(newTotal);

    try {
      localStorage.setItem(STORAGE_KEYS.MESSAGE_DATES, JSON.stringify(updatedDates));
      localStorage.setItem(STORAGE_KEYS.TOTAL_MESSAGES, newTotal.toString());
    } catch (e) {
      console.error(e);
    }
  };

  // Record reply received and deduct blood
  const recordReplyReceived = (replyText: string) => {
    const cost = calculateBloodCost(replyText);
    spendBlood(cost, 'Niklaus Dialogue Transfusion');
    return { cost, remaining: Math.max(0, bloodBalance - cost) };
  };

  // Quests configuration & statuses
  const quests = {
    first_message: {
      id: 'first_message' as const,
      title: 'Send your first message',
      reward: 100,
      completed: hasSentFirstMessage,
      claimed: !!claimedQuests['first_message'],
      progress: hasSentFirstMessage ? 1 : 0,
      target: 1,
    },
    streak_3: {
      id: 'streak_3' as const,
      title: 'Message 3 days in row',
      reward: 250,
      completed: streakDays >= 3,
      claimed: !!claimedQuests['streak_3'],
      progress: Math.min(streakDays, 3),
      target: 3,
    },
    streak_7: {
      id: 'streak_7' as const,
      title: 'Message 7 days in row',
      reward: 250,
      completed: streakDays >= 7,
      claimed: !!claimedQuests['streak_7'],
      progress: Math.min(streakDays, 7),
      target: 7,
    },
  };

  const claimQuest = (questId: 'first_message' | 'streak_3' | 'streak_7'): boolean => {
    const q = quests[questId];
    if (!q || !q.completed || q.claimed) {
      return false;
    }
    const updated = { ...claimedQuests, [questId]: true };
    setClaimedQuests(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.CLAIMED_QUESTS, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    addBlood(q.reward, `Quest Reward: ${q.title}`);
    return true;
  };

  const simulateBuyPack = (bloodAmount: number, _priceLabel?: string) => {
    addBlood(bloodAmount, 'Blood Pack Purchase');
  };

  return (
    <BloodContext.Provider
      value={{
        bloodBalance,
        addBlood,
        spendBlood,
        calculateBloodCost,
        dailyLoginClaimed,
        claimDailyLogin,
        quests,
        claimQuest,
        recordMessageSent,
        recordReplyReceived,
        simulateBuyPack,
        streakDays,
        hasSentFirstMessage,
        totalMessagesSent: totalMessages,
      }}
    >
      {children}
    </BloodContext.Provider>
  );
};

export const useBlood = (): BloodContextType => {
  const context = useContext(BloodContext);
  if (!context) {
    throw new Error('useBlood must be used within a BloodProvider');
  }
  return context;
};

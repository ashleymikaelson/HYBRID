/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  Mic,
  MessageSquare,
  Bookmark,
  Settings,
  ShoppingBag,
  Send,
  Volume2,
  Sparkles,
  RotateCcw,
  Flame,
  Check,
  Plus,
} from 'lucide-react';
import { ActiveModal, MemoryItem, ChatMessage } from '../types.ts';
import { INITIAL_MEMORIES, INITIAL_CHAT_MESSAGES, NIKLAUS_RESPONSES } from '../data/niklausData.ts';
import { useTheme } from '../context/ThemeContext.tsx';
import { useBlood } from '../context/BloodContext.tsx';

interface NiklausModalsProps {
  activeModal: ActiveModal;
  onClose: () => void;
  onReplaySplash: () => void;
  candleFlicker: boolean;
  setCandleFlicker: (val: boolean) => void;
}

export const NiklausModals: React.FC<NiklausModalsProps> = ({
  activeModal,
  onClose,
  onReplaySplash,
  candleFlicker,
  setCandleFlicker,
}) => {
  const { isLight } = useTheme();
  const { bloodBalance, recordMessageSent, recordReplyReceived, calculateBloodCost } = useBlood();

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [lastBloodCost, setLastBloodCost] = useState<number | null>(null);

  // Talk state
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<'listening' | 'speaking' | 'idle'>('idle');

  // Memory state
  const [memories, setMemories] = useState<MemoryItem[]>(INITIAL_MEMORIES);
  const [newMemoryTitle, setNewMemoryTitle] = useState('');
  const [newMemoryText, setNewMemoryText] = useState('');
  const [showAddMemory, setShowAddMemory] = useState(false);

  // Account state
  const [userName, setUserName] = useState('Chosen Ally');
  const [userBloodline, setUserBloodline] = useState('Original Hybrid Inner Circle');

  const handleSendMessage = async (e: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isTyping || !inputMessage.trim()) return;

    const trimmed = inputMessage.trim();
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: 'Just now',
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputMessage('');
    setIsTyping(true);

    // Track user message in BloodContext (registers quest completions & streaks)
    recordMessageSent();

    let replyText = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(-30).map((m) => ({ sender: m.sender, text: m.text })),
          userProfile: { name: userName },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.reply) {
          replyText = data.reply;
        }
      }
    } catch (err) {
      console.warn('Failed to call /api/chat in NiklausModals:', err);
    }

    if (!replyText) {
      const lower = trimmed.toLowerCase();
      const addr = userName || 'love';
      if (lower.includes('why') || lower.includes('what') || lower.includes('how') || lower.includes('who')) {
        replyText = `A curious question, ${addr}. In my thousand years, curiosity has often led to rather fascinating consequences.`;
      } else {
        replyText = `You speak with conviction, ${addr}. That will either keep you alive in my quarter, or make you my favorite sparring partner.`;
      }
    }

    // Deduct blood proportional to reply length
    const { cost } = recordReplyReceived(replyText);
    setLastBloodCost(cost);

    const botMsg: ChatMessage = {
      id: `msg-${Date.now() + 1}`,
      sender: 'niklaus',
      text: replyText,
      timestamp: 'Just now',
    };
    setMessages((prev) => [...prev, botMsg]);
    setIsTyping(false);
  };

  const handleVoiceToggle = () => {
    if (!isVoiceActive) {
      setIsVoiceActive(true);
      setVoiceStatus('listening');
      setTimeout(() => {
        setVoiceStatus('speaking');
      }, 2500);
    } else {
      setIsVoiceActive(false);
      setVoiceStatus('idle');
    }
  };

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryTitle.trim() || !newMemoryText.trim()) return;
    const newMem: MemoryItem = {
      id: `mem-${Date.now()}`,
      date: 'Tonight in the Quarter',
      title: newMemoryTitle.trim(),
      excerpt: newMemoryText.trim(),
      category: 'Observation',
    };
    setMemories([newMem, ...memories]);
    setNewMemoryTitle('');
    setNewMemoryText('');
    setShowAddMemory(false);
  };

  return (
    <AnimatePresence>
      {activeModal && (
        <div
          id="modal-backdrop-overlay"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-md ${
            isLight ? 'bg-black/50' : 'bg-black/80'
          }`}
          onClick={onClose}
        >
          <motion.div
            id={`modal-container-${activeModal}`}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-lg max-h-[88vh] flex flex-col rounded-xl overflow-hidden border ${
              isLight
                ? 'border-[rgba(138,109,59,0.35)] shadow-[0_15px_45px_rgba(138,109,59,0.18),0_0_30px_rgba(138,109,59,0.1)] text-[#291319]'
                : 'border-[rgba(197,160,89,0.25)] shadow-[0_15px_45px_rgba(0,0,0,0.85),0_0_30px_rgba(197,160,89,0.12)] text-[#E6D5B8]'
            }`}
            style={{
              background: isLight
                ? 'linear-gradient(180deg, #FFFDF9 0%, #F9F5EC 35%, #F1E9DC 100%)'
                : 'linear-gradient(180deg, #24080e 0%, #170408 30%, #0d0205 100%)',
            }}
          >
            {/* Modal Header */}
            <div className={`relative z-10 flex items-center justify-between px-6 py-4 border-b ${
              isLight
                ? 'border-[rgba(138,109,59,0.2)] bg-[#F5EDE0]'
                : 'border-[rgba(197,160,89,0.15)] bg-[#1e060b]/70'
            }`}>
              <div className="flex items-center space-x-3">
                {activeModal === 'account' && <User className={`w-5 h-5 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />}
                {activeModal === 'talk' && <Mic className={`w-5 h-5 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />}
                {activeModal === 'chat' && <MessageSquare className={`w-5 h-5 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />}
                {activeModal === 'memory' && <Bookmark className={`w-5 h-5 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />}
                {activeModal === 'settings' && <Settings className={`w-5 h-5 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />}
                {activeModal === 'shop' && <ShoppingBag className={`w-5 h-5 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />}
                <h3
                  className={`text-base sm:text-lg font-normal tracking-[0.14em] uppercase ${
                    isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                  }`}
                  style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
                >
                  {activeModal === 'account' && 'Account & Profile'}
                  {activeModal === 'talk' && 'Talk with Niklaus'}
                  {activeModal === 'chat' && 'Dialogue with Niklaus'}
                  {activeModal === 'memory' && 'Niklaus’s Memory Vault'}
                  {activeModal === 'settings' && 'App Settings'}
                  {activeModal === 'shop' && 'French Quarter Curios'}
                </h3>
              </div>
              <div className="flex items-center space-x-3">
                {activeModal === 'chat' && (
                  <span
                    className={`text-xs font-serif font-semibold px-2 py-0.5 rounded-full border ${
                      isLight
                        ? 'bg-[#FFF9F0] border-[#8A6D3B]/40 text-[#291319]'
                        : 'bg-[#1b0409] border-[#C5A059]/40 text-[#F3E7D3]'
                    }`}
                    title="Current Blood Balance"
                  >
                    {bloodBalance.toLocaleString()} 🩸
                  </span>
                )}
                <button
                  id="modal-close-button"
                  onClick={onClose}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    isLight
                      ? 'text-[#8A6D3B]/80 hover:text-[#8A6D3B] hover:bg-[#8A6D3B]/10'
                      : 'text-[#C5A059]/70 hover:text-[#C5A059] hover:bg-[#C5A059]/10'
                  }`}
                  aria-label="Close dialog"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-6">
              {/* 1. ACCOUNT */}
              {activeModal === 'account' && (
                <div className="space-y-6">
                  <div className="p-4 rounded-lg bg-[#140306]/80 border border-[rgba(197,160,89,0.18)] flex items-center space-x-4">
                    <div className="w-14 h-14 rounded-full border border-[#C5A059]/40 bg-[#28080f] flex items-center justify-center text-xl font-serif text-[#C5A059] shadow-[0_0_15px_rgba(197,160,89,0.15)]">
                      N•M
                    </div>
                    <div>
                      <div className="text-xs tracking-[0.2em] uppercase text-[#C5A059]/70">
                        Sanctuary Status
                      </div>
                      <div className="text-lg font-medium text-[#F3E7D3] font-serif">
                        {userName}
                      </div>
                      <div className="text-xs text-[#E6D5B8]/60 italic">
                        {userBloodline}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-xs uppercase tracking-[0.18em] text-[#C5A059]/80 font-serif">
                      Your Identity / Alias
                    </label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded bg-[#160408] border border-[rgba(197,160,89,0.2)] text-[#E6D5B8] focus:outline-none focus:border-[#C5A059] text-sm"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-xs uppercase tracking-[0.18em] text-[#C5A059]/80 font-serif">
                      Relationship with the Original Hybrid
                    </label>
                    <select
                      value={userBloodline}
                      onChange={(e) => setUserBloodline(e.target.value)}
                      className="w-full px-4 py-2.5 rounded bg-[#160408] border border-[rgba(197,160,89,0.2)] text-[#E6D5B8] focus:outline-none focus:border-[#C5A059] text-sm"
                    >
                      <option value="Original Hybrid Inner Circle">Inner Circle (Loyal Confidant)</option>
                      <option value="French Quarter Ally">French Quarter Ally</option>
                      <option value="Intrigued Wanderer">Intrigued Wanderer</option>
                      <option value="Witch of the French Quarter">Witch of the French Quarter</option>
                    </select>
                  </div>

                  <div className="p-4 rounded-lg bg-[#140306]/50 border border-[rgba(197,160,89,0.12)]">
                    <div className="text-xs uppercase tracking-[0.16em] text-[#C5A059] mb-1">
                      Niklaus's Assessment
                    </div>
                    <p className="text-xs text-[#E6D5B8]/75 leading-relaxed italic">
                      “Trust is not given freely in my court. But you... you have piqued my curiosity. Stay close.”
                    </p>
                  </div>
                </div>
              )}

              {/* 2. TALK TO HIM */}
              {activeModal === 'talk' && (
                <div className="flex flex-col items-center justify-center py-4 text-center space-y-6">
                  {/* Atmospheric Voice Orb */}
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <motion.div
                      animate={{
                        scale: isVoiceActive ? [1, 1.25, 1.1, 1.3, 1] : 1,
                        opacity: isVoiceActive ? [0.4, 0.7, 0.5, 0.8, 0.4] : 0.25,
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 3,
                        ease: 'easeInOut',
                      }}
                      className={`absolute inset-0 rounded-full blur-xl ${
                        isLight
                          ? 'bg-gradient-to-tr from-[#EEDCC4] to-[#8A6D3B]/35'
                          : 'bg-gradient-to-tr from-[#3a0a14] to-[#C5A059]/30'
                      }`}
                    />
                    <div
                      className={`relative w-28 h-28 rounded-full border flex items-center justify-center transition-all duration-500 ${
                        isLight
                          ? isVoiceActive
                            ? 'border-[#8A6D3B] bg-[#FFF9EE] shadow-[0_0_30px_rgba(138,109,59,0.35)]'
                            : 'border-[rgba(138,109,59,0.3)] bg-[#F5EDE0]'
                          : isVoiceActive
                          ? 'border-[#C5A059] bg-[#22070e] shadow-[0_0_30px_rgba(197,160,89,0.35)]'
                          : 'border-[rgba(197,160,89,0.25)] bg-[#170408]'
                      }`}
                    >
                      <Mic
                        className={`w-10 h-10 transition-colors ${
                          isLight
                            ? isVoiceActive ? 'text-[#8A6D3B]' : 'text-[#8A6D3B]/60'
                            : isVoiceActive ? 'text-[#C5A059]' : 'text-[#C5A059]/50'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className={`text-xs uppercase tracking-[0.24em] font-serif mb-1 ${
                      isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/80'
                    }`}>
                      {voiceStatus === 'idle' && 'Voice Chamber Ready'}
                      {voiceStatus === 'listening' && 'Niklaus is listening to you...'}
                      {voiceStatus === 'speaking' && 'Niklaus is speaking'}
                    </div>
                    <p className={`text-sm font-serif italic max-w-xs ${
                      isLight ? 'text-[#4A2832]' : 'text-[#E6D5B8]/80'
                    }`}>
                      {voiceStatus === 'idle' &&
                        '“Tap the chamber below to speak with me directly. Do not hesitate.”'}
                      {voiceStatus === 'listening' &&
                        '“Go on, love. Speak your mind. I am all ears.”'}
                      {voiceStatus === 'speaking' &&
                        '“A millennium taught me that power means nothing without someone worthy to share it with.”'}
                    </p>
                  </div>

                  {/* Frequency Visualizer Bars */}
                  <div className="flex items-center space-x-1.5 h-8">
                    {[12, 24, 16, 32, 28, 18, 30, 20, 14].map((height, i) => (
                      <motion.div
                        key={i}
                        animate={{
                          height: isVoiceActive ? [8, height, 12, height + 4, 8] : 6,
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.8 + (i % 4) * 0.2,
                          ease: 'easeInOut',
                        }}
                        className={`w-1 rounded-full ${
                          isLight ? 'bg-[#8A6D3B]/80' : 'bg-[#C5A059]/70'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={handleVoiceToggle}
                    className={`px-8 py-3 rounded-full border text-xs tracking-[0.2em] uppercase font-serif transition-all cursor-pointer ${
                      isLight
                        ? isVoiceActive
                          ? 'border-[#8A6D3B] bg-[#8A6D3B] text-white shadow-[0_0_20px_rgba(138,109,59,0.3)]'
                          : 'border-[rgba(138,109,59,0.35)] bg-[#FAF6EF] text-[#8A6D3B] hover:bg-[#F2ECE0]'
                        : isVoiceActive
                        ? 'border-[#C5A059] bg-[#2a0910] text-[#F3E7D3] shadow-[0_0_20px_rgba(197,160,89,0.25)]'
                        : 'border-[rgba(197,160,89,0.3)] bg-[#180408] text-[#C5A059] hover:bg-[#23060d]'
                    }`}
                  >
                    {isVoiceActive ? 'End Voice Communion' : 'Commence Speaking'}
                  </button>
                </div>
              )}

              {/* 3. CHAT WITH HIM */}
              {activeModal === 'chat' && (
                <div className="flex flex-col h-[52vh] sm:h-[56vh] -my-2">
                  <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.sender === 'user' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div className={`text-[10px] uppercase tracking-[0.16em] mb-1 font-serif ${
                          isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/60'
                        }`}>
                          {msg.sender === 'user' ? 'You' : 'Niklaus'}
                        </div>
                        <div
                          className={`max-w-[85%] rounded-lg p-3.5 text-xs sm:text-sm font-serif leading-relaxed ${
                            msg.sender === 'user'
                              ? isLight
                                ? 'bg-[#4A121E] border border-[#8A6D3B]/35 text-[#FFF9EE] shadow-sm'
                                : 'bg-[#310b14] border border-[rgba(197,160,89,0.25)] text-[#F3E7D3]'
                              : isLight
                              ? 'bg-[#FFFFFF] border border-[rgba(138,109,59,0.22)] text-[#291319] shadow-sm'
                              : 'bg-[#180408] border border-[rgba(197,160,89,0.18)] text-[#E6D5B8]'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className={`flex items-center space-x-2 text-xs italic font-serif py-1 ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/70'
                      }`}>
                        <span>Niklaus is formulating a response...</span>
                      </div>
                    )}
                  </div>

                  {/* Input Form */}
                  <form
                    onSubmit={handleSendMessage}
                    className={`pt-3 border-t flex items-center space-x-2 ${
                      isLight ? 'border-[rgba(138,109,59,0.2)]' : 'border-[rgba(197,160,89,0.15)]'
                    }`}
                  >
                    <input
                      type="text"
                      placeholder="Address Niklaus..."
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      className={`flex-1 px-4 py-2.5 rounded-lg text-xs sm:text-sm focus:outline-none transition-colors ${
                        isLight
                          ? 'bg-[#FFFFFF] border border-[rgba(138,109,59,0.3)] text-[#291319] placeholder-[#8A6D3B]/45 focus:border-[#8A6D3B]'
                          : 'bg-[#140306] border border-[rgba(197,160,89,0.2)] text-[#E6D5B8] placeholder-[#C5A059]/35 focus:border-[#C5A059]'
                      }`}
                    />
                    <button
                      type="submit"
                      className={`p-2.5 rounded-lg transition-colors cursor-pointer ${
                        isLight
                          ? 'bg-[#8A6D3B] border border-[#8A6D3B] text-white hover:bg-[#72572C]'
                          : 'bg-[#270810] border border-[rgba(197,160,89,0.3)] text-[#C5A059] hover:bg-[#340b15] hover:text-[#F3E7D3]'
                      }`}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}

              {/* 4. MEMORY */}
              {activeModal === 'memory' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-serif italic text-[#C5A059]/80">
                      “Every moment we share leaves an imprint on a thousand-year-old soul.”
                    </p>
                    <button
                      onClick={() => setShowAddMemory(!showAddMemory)}
                      className="flex items-center space-x-1 text-xs text-[#C5A059] border border-[rgba(197,160,89,0.3)] px-3 py-1.5 rounded hover:bg-[#250810] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Etch Memory</span>
                    </button>
                  </div>

                  {showAddMemory && (
                    <form
                      onSubmit={handleAddMemory}
                      className="p-4 rounded-lg bg-[#180408] border border-[rgba(197,160,89,0.25)] space-y-3"
                    >
                      <input
                        type="text"
                        placeholder="Memory Title (e.g. Evening by the Hearth)"
                        value={newMemoryTitle}
                        onChange={(e) => setNewMemoryTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded bg-[#100204] border border-[rgba(197,160,89,0.2)] text-[#E6D5B8] focus:outline-none focus:border-[#C5A059]"
                      />
                      <textarea
                        rows={3}
                        placeholder="What transpired between you and Niklaus?"
                        value={newMemoryText}
                        onChange={(e) => setNewMemoryText(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded bg-[#100204] border border-[rgba(197,160,89,0.2)] text-[#E6D5B8] focus:outline-none focus:border-[#C5A059]"
                      />
                      <div className="flex justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => setShowAddMemory(false)}
                          className="px-3 py-1.5 text-xs text-[#E6D5B8]/60 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 text-xs bg-[#2b0912] border border-[#C5A059]/40 text-[#C5A059] rounded hover:bg-[#380c18]"
                        >
                          Inscribe
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {memories.map((mem) => (
                      <div
                        key={mem.id}
                        className="p-4 rounded-lg bg-[#150307]/80 border border-[rgba(197,160,89,0.18)] hover:border-[rgba(197,160,89,0.35)] transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11px] uppercase tracking-[0.16em] text-[#C5A059]/80 font-serif">
                            {mem.category}
                          </span>
                          <span className="text-[10px] text-[#C5A059]/50 italic">
                            {mem.date}
                          </span>
                        </div>
                        <h4 className="text-sm font-medium text-[#F3E7D3] font-serif mb-1">
                          {mem.title}
                        </h4>
                        <p className="text-xs text-[#E6D5B8]/75 leading-relaxed italic">
                          {mem.excerpt}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. SETTINGS */}
              {activeModal === 'settings' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-3.5 rounded bg-[#140306] border border-[rgba(197,160,89,0.15)]">
                    <div>
                      <div className="text-xs uppercase tracking-[0.16em] text-[#F3E7D3] font-serif">
                        Candlelight Flicker
                      </div>
                      <div className="text-[11px] text-[#E6D5B8]/60 italic">
                        Subtle breathing atmospheric illumination
                      </div>
                    </div>
                    <button
                      onClick={() => setCandleFlicker(!candleFlicker)}
                      className={`w-10 h-6 rounded-full transition-colors relative cursor-pointer ${
                        candleFlicker ? 'bg-[#C5A059]' : 'bg-[#29070f]'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-black transition-transform absolute top-1 ${
                          candleFlicker ? 'left-5' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded bg-[#140306] border border-[rgba(197,160,89,0.15)]">
                    <div>
                      <div className="text-xs uppercase tracking-[0.16em] text-[#F3E7D3] font-serif">
                        Replay Splash Sequence
                      </div>
                      <div className="text-[11px] text-[#E6D5B8]/60 italic">
                        Re-experience Screen 01 with gothic transition
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onReplaySplash();
                      }}
                      className="px-3 py-1.5 rounded border border-[#C5A059]/40 bg-[#250810] text-[#C5A059] text-xs font-serif hover:bg-[#340b15] cursor-pointer"
                    >
                      Replay
                    </button>
                  </div>

                  <div className="p-4 rounded bg-[#140306]/50 border border-[rgba(197,160,89,0.1)] text-center">
                    <p className="text-xs text-[#C5A059]/70 font-serif italic">
                      “Always and Forever — The Mikaelson Oath”
                    </p>
                    <p className="text-[10px] text-[#E6D5B8]/40 mt-1 uppercase tracking-widest">
                      HYBRID APP v1.0.0 • Elegant Dark Engine
                    </p>
                  </div>
                </div>
              )}

              {/* 6. SHOP */}
              {activeModal === 'shop' && (
                <div className="space-y-4">
                  <p className={`text-xs font-serif italic text-center ${
                    isLight ? 'text-[#6F4E56]' : 'text-[#C5A059]/80'
                  }`}>
                    “Treasures from the Mikaelson vaults and the Quarter’s clandestine dealers.”
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        name: 'Vintage 1914 Bourbon',
                        desc: 'From Niklaus’s private French Quarter cellar.',
                        price: '350 Coins',
                      },
                      {
                        name: 'Mikaelson Signet Ring',
                        desc: 'Lapis lazuli daylight stone set in aged silver.',
                        price: '750 Coins',
                      },
                      {
                        name: 'Charcoal Sketch of Royal St.',
                        desc: 'Hand-drawn by Niklaus during a quiet midnight.',
                        price: '500 Coins',
                      },
                      {
                        name: 'Grimoire Parchment Fragment',
                        desc: 'Ancient Esther Mikaelson protective boundary runes.',
                        price: '1,200 Coins',
                      },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded flex flex-col justify-between transition-all ${
                          isLight
                            ? 'bg-[#FFFFFF]/90 border border-[rgba(138,109,59,0.22)] hover:border-[#8A6D3B]/60 shadow-[0_2px_8px_rgba(138,109,59,0.06)]'
                            : 'bg-[#160408] border border-[rgba(197,160,89,0.18)] hover:border-[#C5A059]/40'
                        }`}
                      >
                        <div>
                          <h4 className={`text-xs font-serif tracking-[0.08em] ${
                            isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                          }`}>
                            {item.name}
                          </h4>
                          <p className={`text-[11px] mt-1 italic leading-tight ${
                            isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/60'
                          }`}>
                            {item.desc}
                          </p>
                        </div>
                        <div className={`mt-3 flex items-center justify-between pt-2 border-t ${
                          isLight ? 'border-[rgba(138,109,59,0.15)]' : 'border-[rgba(197,160,89,0.1)]'
                        }`}>
                          <span className={`text-xs font-serif font-medium ${
                            isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                          }`}>
                            {item.price}
                          </span>
                          <button className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded cursor-pointer transition-colors ${
                            isLight
                              ? 'bg-[#8A6D3B] text-white hover:bg-[#72572C]'
                              : 'bg-[#270810] border border-[rgba(197,160,89,0.3)] text-[#C5A059] hover:bg-[#360b16]'
                          }`}>
                            Acquire
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

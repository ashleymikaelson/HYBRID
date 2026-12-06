/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Pin,
  Plus,
  Edit3,
  Trash2,
  X,
  Check,
  ChevronRight,
  MessageSquare,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { PinnedMessage, MemoryVaultItem, MemoryType } from '../types.ts';
import {
  loadPinnedMessages,
  savePinnedMessages,
  loadMemories,
  saveMemories,
} from '../data/memoryData.ts';
import { useTheme } from '../context/ThemeContext.tsx';

interface MemoryScreenProps {
  onBack: () => void;
  onNavigateToChat?: () => void;
}

export const MemoryScreen: React.FC<MemoryScreenProps> = ({ onBack, onNavigateToChat }) => {
  const { isLight } = useTheme();
  const [pinnedMessages, setPinnedMessages] = useState<PinnedMessage[]>(() =>
    loadPinnedMessages()
  );
  const [memories, setMemories] = useState<MemoryVaultItem[]>(() => loadMemories());
  const [selectedPinContext, setSelectedPinContext] = useState<PinnedMessage | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMemory, setEditingMemory] = useState<MemoryVaultItem | null>(null);

  // Form states
  const [newMemoryText, setNewMemoryText] = useState('');
  const [activeTypeFilter, setActiveTypeFilter] = useState<'all' | MemoryType>('all');
  const [showAllPinned, setShowAllPinned] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const handleUnpin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = pinnedMessages.filter((p) => p.id !== id);
    setPinnedMessages(updated);
    savePinnedMessages(updated);
    triggerToast('Message unpinned');
  };

  const handleSaveNewMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryText.trim()) return;

    if (editingMemory) {
      const updated = memories.map((m) =>
        m.id === editingMemory.id ? { ...m, text: newMemoryText.trim() } : m
      );
      setMemories(updated);
      saveMemories(updated);
      triggerToast('Memory updated');
      setEditingMemory(null);
    } else {
      const newEntry: MemoryVaultItem = {
        id: `mem-${Date.now()}`,
        text: newMemoryText.trim(),
        type: 'user',
        dateAdded: 'Just now',
      };
      const updated = [newEntry, ...memories];
      setMemories(updated);
      saveMemories(updated);
      triggerToast('Memory saved for Niklaus');
    }

    setNewMemoryText('');
    setShowAddModal(false);
  };

  const handleOpenEdit = (item: MemoryVaultItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingMemory(item);
    setNewMemoryText(item.text);
    setShowAddModal(true);
  };

  const handleDeleteMemory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = memories.filter((m) => m.id !== id);
    setMemories(updated);
    saveMemories(updated);
    triggerToast('Memory removed');
  };

  const exampleMemories = [
    'I love rainy evenings.',
    'My favorite music is romantic music.',
    "I don't like being called by my full name.",
    'I want Niklaus to remember that I love reading.',
  ];

  const displayedPinned = showAllPinned
    ? pinnedMessages
    : pinnedMessages.slice(0, 2);

  const filteredMemories =
    activeTypeFilter === 'all'
      ? memories
      : memories.filter((m) => m.type === activeTypeFilter);

  return (
    <div
      id="hybrid-memory-screen"
      className={`relative w-screen h-screen overflow-x-hidden overflow-y-auto select-none transition-colors duration-300 ${
        isLight ? 'text-[#291319]' : 'text-[#E6D5B8]'
      }`}
      style={{
        backgroundColor: isLight ? '#FFFDF9' : '#0e0306',
        backgroundImage: isLight
          ? 'radial-gradient(circle at 50% 10%, #FAF3E7 0%, #FFFDF9 60%, #F5ECE0 100%)'
          : 'radial-gradient(circle at 50% 10%, #1a060c 0%, #0e0306 60%, #080103 100%)',
      }}
    >
      {/* Subtle Atmospheric Grain & Vignette */}
      <div className={`fixed inset-0 pointer-events-none ${isLight ? 'opacity-[0.015]' : 'opacity-[0.03]'} elegant-dark-grain`} />
      <div className={`fixed inset-0 pointer-events-none ${isLight ? 'opacity-30' : ''} elegant-dark-vignette`} />

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md mx-auto min-h-screen flex flex-col justify-between px-5 py-6 sm:py-8"
      >
        <div>
          {/* TOP HEADER */}
          <header className="relative flex flex-col items-center text-center pt-1 pb-4">
            {/* Top Return Button & Status */}
            <div className="w-full flex items-center justify-between mb-2">
              <button
                id="memory-back-button"
                onClick={onBack}
                className={`group flex items-center space-x-1.5 py-1.5 px-2.5 -ml-2 rounded-lg transition-all cursor-pointer ${
                  isLight
                    ? 'text-[#8A6D3B] hover:text-[#291319] hover:bg-[#8A6D3B]/10'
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

              <AnimatePresence>
                {toastMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex items-center space-x-1.5 text-[11px] font-serif px-2.5 py-1 rounded border shadow-md ${
                      isLight
                        ? 'text-[#8A6D3B] bg-[#F8F1E5] border-[#8A6D3B]/40'
                        : 'text-[#C5A059] bg-[#1d050c] border-[#C5A059]/30'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{toastMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Title: MEMORY */}
            <h1
              id="memory-main-heading"
              className={`text-2xl sm:text-[26px] font-normal tracking-[0.26em] uppercase ${
                isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
              }`}
              style={{
                fontFamily: "'Cinzel', 'Georgia', serif",
                textShadow: isLight
                  ? 'none'
                  : '0 0 16px rgba(197, 160, 89, 0.25), 0 0 32px rgba(197, 160, 89, 0.1)',
              }}
            >
              MEMORY
            </h1>

            {/* Subtitle: “Some things are worth remembering.” */}
            <p
              id="memory-main-subtitle"
              className={`mt-1.5 text-xs sm:text-[13px] font-serif italic tracking-[0.03em] ${
                isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/80'
              }`}
              style={{ textShadow: isLight ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.6)' }}
            >
              “Some things are worth remembering.”
            </p>

            {/* Subtle Divider */}
            <div className="mt-4 w-full flex items-center justify-center">
              <div className={`h-[1px] w-36 bg-gradient-to-r from-transparent ${
                isLight ? 'via-[rgba(138,109,59,0.3)]' : 'via-[rgba(197,160,89,0.35)]'
              } to-transparent`} />
            </div>
          </header>

          {/* SECTION 1: PINNED MESSAGES */}
          <section id="pinned-messages-section" className="mt-2 mb-7">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center space-x-2">
                <span className={`text-xs ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`}>📌</span>
                <h2
                  className={`text-xs sm:text-[13px] font-normal tracking-[0.2em] uppercase ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  PINNED MESSAGES
                </h2>
              </div>

              {pinnedMessages.length > 2 && (
                <button
                  onClick={() => setShowAllPinned(!showAllPinned)}
                  className={`text-[11px] font-serif tracking-wider flex items-center space-x-1 cursor-pointer transition-colors ${
                    isLight ? 'text-[#8A6D3B] hover:text-[#291319]' : 'text-[#C5A059]/70 hover:text-[#C5A059]'
                  }`}
                >
                  <span>{showAllPinned ? 'Show Less' : 'View All →'}</span>
                </button>
              )}
            </div>

            {/* Sub-description */}
            <p className={`text-[11px] font-serif italic mb-3 px-1 ${
              isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/60'
            }`}>
              Messages from conversations that you have specifically chosen to keep.
            </p>

            {/* Pinned message cards list */}
            {pinnedMessages.length === 0 ? (
              <div
                id="empty-pinned-messages"
                className={`p-5 rounded-xl border border-dashed text-center space-y-1 ${
                  isLight
                    ? 'border-[rgba(138,109,59,0.3)] bg-[#FAF5EB]/60'
                    : 'border-[rgba(197,160,89,0.2)] bg-[#140407]/40'
                }`}
              >
                <p className={`text-xs font-serif ${isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/75'}`}>
                  “Nothing pinned yet.”
                </p>
                <p className={`text-[11px] font-serif italic ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/60'}`}>
                  “When something is worth keeping, pin it.”
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {displayedPinned.map((pin) => (
                  <motion.div
                    key={pin.id}
                    onClick={() => setSelectedPinContext(pin)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`group relative p-4 rounded-xl text-left transition-all duration-300 cursor-pointer overflow-hidden border shadow-md ${
                      isLight
                        ? 'border-[rgba(138,109,59,0.25)] hover:border-[#8A6D3B] bg-gradient-to-r from-[#FAF3E7] to-[#F5EBE0]'
                        : 'border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.45)] shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
                    }`}
                    style={{
                      background: isLight
                        ? undefined
                        : 'linear-gradient(95deg, rgba(32, 6, 10, 0.85) 0%, rgba(18, 3, 6, 0.9) 100%)',
                    }}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-xs font-normal tracking-[0.18em] uppercase ${
                          isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                        }`}
                        style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                      >
                        {pin.author}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center space-x-1 text-[10px] font-serif px-2 py-0.5 rounded-full border ${
                          isLight
                            ? 'text-[#8A6D3B] bg-[#EDE2D0] border-[#8A6D3B]/30'
                            : 'text-[#C5A059]/80 bg-[#290810] border-[#C5A059]/20'
                        }`}>
                          <span>📌</span>
                          <span>Pinned</span>
                        </span>
                        <button
                          onClick={(e) => handleUnpin(pin.id, e)}
                          className={`p-1 cursor-pointer transition-colors ${
                            isLight
                              ? 'text-[#5C3F46]/50 hover:text-red-700'
                              : 'text-[#E6D5B8]/40 hover:text-red-300'
                          }`}
                          title="Unpin message"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Quote */}
                    <p className={`text-xs sm:text-[13px] font-serif italic leading-relaxed mb-2.5 ${
                      isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                    }`}>
                      “{pin.quote}”
                    </p>

                    {/* Footer */}
                    <div className={`flex items-center justify-between pt-1 border-t text-[10px] font-serif ${
                      isLight
                        ? 'border-[rgba(138,109,59,0.18)] text-[#5C3F46]/70'
                        : 'border-[rgba(197,160,89,0.1)] text-[#E6D5B8]/50'
                    }`}>
                      <span>
                        {pin.source} • {pin.date}
                      </span>
                      <span className={`flex items-center space-x-0.5 transition-colors ${
                        isLight ? 'text-[#8A6D3B] group-hover:text-[#291319]' : 'text-[#C5A059]/70 group-hover:text-[#C5A059]'
                      }`}>
                        <span>Go to conversation</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Thin Gold Divider */}
          <div className="my-6 w-full flex items-center justify-center">
            <div className={`h-[1px] w-full bg-gradient-to-r from-transparent ${
              isLight ? 'via-[rgba(138,109,59,0.25)]' : 'via-[rgba(197,160,89,0.25)]'
            } to-transparent`} />
          </div>

          {/* SECTION 2: MEMORY (LARGER SECTION) */}
          <section id="niklaus-memory-hub-section" className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2 px-1">
              <div>
                <div className="flex items-center space-x-2">
                  <BookOpen className={`w-3.5 h-3.5 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />
                  <h2
                    className={`text-xs sm:text-[13px] font-normal tracking-[0.2em] uppercase ${
                      isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                    }`}
                    style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                  >
                    MEMORY
                  </h2>
                </div>
                <p className={`mt-1 text-xs font-serif italic ${
                  isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/80'
                }`}>
                  “Tell Niklaus what you want him to remember.”
                </p>
              </div>
            </div>

            {/* Large + Add Memory Button */}
            <motion.button
              id="add-memory-button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => {
                setEditingMemory(null);
                setNewMemoryText('');
                setShowAddModal(true);
              }}
              className={`w-full my-3 py-3.5 px-4 rounded-xl border text-xs sm:text-[13px] uppercase tracking-[0.2em] font-serif transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer ${
                isLight
                  ? 'border-[rgba(138,109,59,0.35)] hover:border-[#8A6D3B] bg-gradient-to-r from-[#FAF3E7] via-[#F4ECE0] to-[#EFE2CE] text-[#291319] hover:text-[#180A0E] shadow-[0_4px_16px_rgba(138,109,59,0.12)]'
                  : 'border-[rgba(197,160,89,0.35)] hover:border-[#C5A059] bg-gradient-to-r from-[#290710] to-[#1a0409] text-[#F3E7D3] hover:text-[#FFF5DC] shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_4px_24px_rgba(197,160,89,0.15)]'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              <Plus className={`w-4 h-4 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />
              <span>+ Add Memory</span>
            </motion.button>

            {/* Filter Tabs: All / USER ADDED / FROM CONVERSATION */}
            <div className="flex items-center space-x-2 mt-4 mb-2 overflow-x-auto pb-1 text-[11px] font-serif">
              <button
                onClick={() => setActiveTypeFilter('all')}
                className={`px-3 py-1 rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                  activeTypeFilter === 'all'
                    ? isLight
                      ? 'bg-[#FAF3E7] text-[#291319] border-[#8A6D3B]'
                      : 'bg-[#290810] text-[#F3E7D3] border-[#C5A059]'
                    : isLight
                    ? 'text-[#5C3F46]/70 border-transparent hover:border-[#8A6D3B]/30 hover:text-[#291319]'
                    : 'text-[#E6D5B8]/60 border-transparent hover:border-[#C5A059]/30 hover:text-[#E6D5B8]'
                }`}
              >
                All ({memories.length})
              </button>
              <button
                onClick={() => setActiveTypeFilter('user')}
                className={`px-3 py-1 rounded-full border transition-all cursor-pointer whitespace-nowrap flex items-center space-x-1.5 ${
                  activeTypeFilter === 'user'
                    ? isLight
                      ? 'bg-[#FAF3E7] text-[#291319] border-[#8A6D3B]'
                      : 'bg-[#290810] text-[#F3E7D3] border-[#C5A059]'
                    : isLight
                    ? 'text-[#5C3F46]/70 border-transparent hover:border-[#8A6D3B]/30 hover:text-[#291319]'
                    : 'text-[#E6D5B8]/60 border-transparent hover:border-[#C5A059]/30 hover:text-[#E6D5B8]'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-[#8A6D3B]' : 'bg-[#C5A059]'}`} />
                <span>USER ADDED</span>
              </button>
              <button
                onClick={() => setActiveTypeFilter('conversation')}
                className={`px-3 py-1 rounded-full border transition-all cursor-pointer whitespace-nowrap flex items-center space-x-1.5 ${
                  activeTypeFilter === 'conversation'
                    ? isLight
                      ? 'bg-[#FAF3E7] text-[#291319] border-[#8A6D3B]'
                      : 'bg-[#290810] text-[#F3E7D3] border-[#C5A059]'
                    : isLight
                    ? 'text-[#5C3F46]/70 border-transparent hover:border-[#8A6D3B]/30 hover:text-[#291319]'
                    : 'text-[#E6D5B8]/60 border-transparent hover:border-[#C5A059]/30 hover:text-[#E6D5B8]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#8E44AD]" />
                <span>FROM CONVERSATION</span>
              </button>
            </div>

            {/* Type Distinction Subtitle Note */}
            <div className={`px-1 mb-3 text-[10px] font-serif leading-relaxed ${
              isLight ? 'text-[#5C3F46]/80' : 'text-[#E6D5B8]/55'
            }`}>
              {activeTypeFilter === 'all' && (
                <span>
                  <strong className={`font-normal ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/80'}`}>USER MEMORY:</strong> Things you explicitly ask Niklaus to remember. <strong className={`font-normal ml-1 ${isLight ? 'text-[#6C3483]' : 'text-[#D7BDE2]/80'}`}>CONVERSATION MEMORY:</strong> Key details retained from conversations.
                </span>
              )}
              {activeTypeFilter === 'user' && (
                <span>
                  <strong className={`font-normal ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/90'}`}>USER MEMORY:</strong> Things you explicitly told Niklaus to remember.
                </span>
              )}
              {activeTypeFilter === 'conversation' && (
                <span>
                  <strong className={`font-normal ${isLight ? 'text-[#6C3483]' : 'text-[#D7BDE2]/90'}`}>CONVERSATION MEMORY:</strong> Important details HYBRID saved from dialogue.
                </span>
              )}
            </div>

            {/* Memory Items List */}
            {filteredMemories.length === 0 ? (
              <div className={`p-6 rounded-xl border border-dashed text-center space-y-1 ${
                isLight
                  ? 'border-[rgba(138,109,59,0.3)] bg-[#FAF5EB]/60'
                  : 'border-[rgba(197,160,89,0.2)] bg-[#140407]/40'
              }`}>
                <p className={`text-xs font-serif ${isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/70'}`}>
                  No memories found in this category.
                </p>
                <p className={`text-[11px] font-serif italic ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/60'}`}>
                  Tap “+ Add Memory” to bestow new knowledge unto Niklaus.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredMemories.map((item) => {
                  const isUserAdded = item.type === 'user';
                  return (
                    <div
                      key={item.id}
                      className={`group relative p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between shadow-sm ${
                        isLight
                          ? 'border-[rgba(138,109,59,0.22)] hover:border-[#8A6D3B] bg-[#FAF5EB]/95'
                          : 'border-[rgba(197,160,89,0.18)] hover:border-[rgba(197,160,89,0.4)] bg-[#140407]/75'
                      }`}
                    >
                      {/* Top status bar of card */}
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`text-[9px] uppercase tracking-[0.18em] font-serif px-2 py-0.5 rounded-full border ${
                            isUserAdded
                              ? isLight
                                ? 'text-[#8A6D3B] bg-[#EDE2D0] border-[#8A6D3B]/30'
                                : 'text-[#C5A059] bg-[#22070e] border-[#C5A059]/35'
                              : isLight
                              ? 'text-[#6C3483] bg-[#F4ECF7] border-[#8E44AD]/30'
                              : 'text-[#D7BDE2] bg-[#1e0724] border-[#8E44AD]/35'
                          }`}
                        >
                          {isUserAdded ? 'USER ADDED' : 'FROM CONVERSATION'}
                        </span>

                        {/* Edit and Delete controls for EVERY memory */}
                        <div className="flex items-center space-x-1 opacity-85 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => handleOpenEdit(item, e)}
                            className={`p-1 rounded cursor-pointer transition-colors ${
                              isLight
                                ? 'text-[#8A6D3B] hover:text-[#291319] hover:bg-[#8A6D3B]/10'
                                : 'text-[#C5A059]/70 hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
                            }`}
                            title="Edit memory"
                            aria-label="Edit memory"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteMemory(item.id, e)}
                            className={`p-1 rounded cursor-pointer transition-colors ${
                              isLight
                                ? 'text-red-700/70 hover:text-red-800 hover:bg-red-100'
                                : 'text-red-400/65 hover:text-red-300 hover:bg-red-950/40'
                            }`}
                            title="Delete memory"
                            aria-label="Delete memory"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Memory Text */}
                      <p className={`text-xs sm:text-[13px] font-sans leading-relaxed pr-2 ${
                        isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                      }`}>
                        {item.text}
                      </p>

                      {/* Date footprint */}
                      <div className={`mt-2 pt-1.5 border-t text-[9px] font-serif flex items-center justify-between ${
                        isLight
                          ? 'border-[rgba(138,109,59,0.15)] text-[#5C3F46]/60'
                          : 'border-[rgba(197,160,89,0.08)] text-[#E6D5B8]/45'
                      }`}>
                        <span>{item.dateAdded}</span>
                        <span className="italic">
                          {isUserAdded
                            ? 'Deliberately shared with Niklaus'
                            : 'Retained from past conversations'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </motion.div>

      {/* MODAL: ADD / EDIT MEMORY */}
      <AnimatePresence>
        {showAddModal && (
          <div
            id="add-memory-modal-backdrop"
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md ${
              isLight ? 'bg-black/50' : 'bg-black/85'
            }`}
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              id="add-memory-dialog"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-md rounded-xl p-5 sm:p-6 border shadow-2xl ${
                isLight
                  ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] text-[#291319]'
                  : 'border-[rgba(197,160,89,0.3)] text-[#E6D5B8] shadow-[0_20px_50px_rgba(0,0,0,0.9),0_0_25px_rgba(197,160,89,0.12)]'
              }`}
              style={{
                background: isLight
                  ? '#FFFDF9'
                  : 'linear-gradient(180deg, #22050c 0%, #120205 100%)',
              }}
            >
              {/* Close Button */}
              <button
                onClick={() => setShowAddModal(false)}
                className={`absolute top-4 right-4 p-1 rounded cursor-pointer transition-colors ${
                  isLight ? 'text-[#8A6D3B]/70 hover:text-[#291319]' : 'text-[#C5A059]/60 hover:text-[#C5A059]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>

              {/* Modal Header */}
              <div className="mb-4">
                <h3
                  className={`text-base sm:text-lg font-normal tracking-[0.16em] uppercase font-serif ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  {editingMemory ? 'Edit Memory' : 'Add a Memory'}
                </h3>
                <p className={`text-xs font-serif italic mt-0.5 ${
                  isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/75'
                }`}>
                  What should Niklaus remember?
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSaveNewMemory} className="space-y-4">
                <textarea
                  id="new-memory-textarea"
                  rows={4}
                  required
                  placeholder="Write something you'd like him to know..."
                  value={newMemoryText}
                  onChange={(e) => setNewMemoryText(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-lg border font-sans leading-relaxed transition-colors resize-none focus:outline-none text-xs sm:text-sm ${
                    isLight
                      ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] hover:border-[rgba(138,109,59,0.5)] focus:border-[#8A6D3B] text-[#291319] placeholder-[#8A6D3B]/40'
                      : 'bg-[#0e0205] border-[rgba(197,160,89,0.2)] hover:border-[rgba(197,160,89,0.4)] focus:border-[#C5A059] text-[#F3E7D3] placeholder-[#E6D5B8]/30'
                  }`}
                />

                {/* Inspiration chips */}
                {!editingMemory && (
                  <div>
                    <div className={`text-[10px] uppercase tracking-wider font-serif mb-1.5 flex items-center space-x-1 ${
                      isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/70'
                    }`}>
                      <Sparkles className="w-3 h-3" />
                      <span>Examples:</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {exampleMemories.map((eg) => (
                        <button
                          key={eg}
                          type="button"
                          onClick={() => setNewMemoryText(eg)}
                          className={`text-[11px] font-serif px-2.5 py-1 rounded-full border transition-colors text-left cursor-pointer ${
                            isLight
                              ? 'text-[#291319] bg-[#F2ECE0] hover:bg-[#EAE0CF] border-[rgba(138,109,59,0.25)]'
                              : 'text-[#E6D5B8]/80 bg-[#160307] hover:bg-[#25060e] hover:text-[#F3E7D3] border-[rgba(197,160,89,0.2)]'
                          }`}
                        >
                          “{eg}”
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className={`flex items-center justify-end space-x-2.5 pt-2 border-t ${
                  isLight ? 'border-[rgba(138,109,59,0.18)]' : 'border-[rgba(197,160,89,0.15)]'
                }`}>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className={`px-4 py-2 rounded border text-xs font-serif uppercase tracking-wider cursor-pointer ${
                      isLight
                        ? 'border-[rgba(138,109,59,0.3)] text-[#291319] hover:bg-[#F2ECE0]'
                        : 'border-[rgba(197,160,89,0.2)] text-[#E6D5B8]/70 hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="save-memory-submit"
                    className={`px-4 py-2 rounded text-xs font-serif uppercase tracking-widest cursor-pointer shadow-md ${
                      isLight
                        ? 'bg-[#8A6D3B] hover:bg-[#72582D] text-white border border-[#8A6D3B]'
                        : 'bg-[#270810] border border-[#C5A059] text-[#F3E7D3] hover:bg-[#380b16] hover:text-white shadow-[0_0_12px_rgba(197,160,89,0.2)]'
                    }`}
                  >
                    SAVE MEMORY
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: CONVERSATION POINT PREVIEW (Tapping Pinned Message) */}
      <AnimatePresence>
        {selectedPinContext && (
          <div
            id="pin-context-modal-backdrop"
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md ${
              isLight ? 'bg-black/50' : 'bg-black/85'
            }`}
            onClick={() => setSelectedPinContext(null)}
          >
            <motion.div
              id="pin-context-dialog"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-md rounded-xl p-5 sm:p-6 border shadow-2xl ${
                isLight
                  ? 'bg-[#FFFDF9] border-[rgba(138,109,59,0.3)] text-[#291319]'
                  : 'border-[rgba(197,160,89,0.3)] text-[#E6D5B8] shadow-[0_20px_50px_rgba(0,0,0,0.9),0_0_25px_rgba(197,160,89,0.12)]'
              }`}
              style={{
                background: isLight
                  ? '#FFFDF9'
                  : 'linear-gradient(180deg, #20040a 0%, #100204 100%)',
              }}
            >
              <button
                onClick={() => setSelectedPinContext(null)}
                className={`absolute top-4 right-4 p-1 rounded cursor-pointer transition-colors ${
                  isLight ? 'text-[#8A6D3B]/70 hover:text-[#291319]' : 'text-[#C5A059]/60 hover:text-[#C5A059]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center space-x-2 mb-3">
                <span className="text-xs">📌</span>
                <span
                  className={`text-xs font-normal tracking-[0.2em] uppercase font-serif ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  Conversation Point
                </span>
              </div>

              <div className={`p-3.5 rounded-lg border font-serif text-xs leading-relaxed space-y-2 mb-4 ${
                isLight
                  ? 'bg-[#FAF5EB] border-[rgba(138,109,59,0.25)]'
                  : 'bg-[#0e0205] border-[rgba(197,160,89,0.2)]'
              }`}>
                <div className={`text-[10px] uppercase tracking-wider ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/60'
                }`}>
                  {selectedPinContext.source} • {selectedPinContext.date}
                </div>
                {selectedPinContext.chatSnippet ? (
                  <div className={`whitespace-pre-line space-y-1 font-serif text-xs ${
                    isLight ? 'text-[#291319]' : 'text-[#E6D5B8]/85'
                  }`}>
                    {selectedPinContext.chatSnippet}
                  </div>
                ) : (
                  <div className={`italic ${isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'}`}>
                    “{selectedPinContext.quote}”
                  </div>
                )}
              </div>

              <p className={`text-[11px] font-serif italic mb-4 leading-normal ${
                isLight ? 'text-[#5C3F46]' : 'text-[#C5A059]/75'
              }`}>
                Tapping this pinned memory restores the exact conversational atmosphere and context with Niklaus.
              </p>

              <div className="flex items-center justify-end space-x-2">
                <button
                  onClick={() => setSelectedPinContext(null)}
                  className={`px-3.5 py-1.5 rounded border text-xs font-serif uppercase cursor-pointer ${
                    isLight
                      ? 'border-[rgba(138,109,59,0.3)] text-[#291319] hover:bg-[#F2ECE0]'
                      : 'border-[rgba(197,160,89,0.2)] text-[#E6D5B8]/70 hover:text-[#F3E7D3]'
                  }`}
                >
                  Close
                </button>
                {onNavigateToChat && (
                  <button
                    onClick={() => {
                      setSelectedPinContext(null);
                      onNavigateToChat();
                    }}
                    className={`px-4 py-1.5 rounded text-xs font-serif uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer shadow-md ${
                      isLight
                        ? 'bg-[#8A6D3B] hover:bg-[#72582D] text-white border border-[#8A6D3B]'
                        : 'bg-[#2a0710] border border-[#C5A059] text-[#F3E7D3] hover:bg-[#380b16]'
                    }`}
                  >
                    <MessageSquare className={`w-3.5 h-3.5 ${isLight ? 'text-white' : 'text-[#C5A059]'}`} />
                    <span>Open Chat</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  MoreVertical,
  Paperclip,
  Send,
  Copy,
  Edit3,
  Pin,
  Trash2,
  Check,
  X,
  Bookmark,
  ShoppingBag,
  Sparkles,
  RotateCcw,
  Shield,
  FileText,
  Heart,
  Image as ImageIcon,
  User,
  MessageSquarePlus,
  History,
  Lock,
  Sliders,
  ChevronRight,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { ChatMessage, PinnedMessage, MemoryVaultItem, ArchivedConversation } from '../types.ts';
import {
  loadChatHistory,
  saveChatHistory,
  clearChatHistory,
  loadArchivedChats,
  saveArchivedChats,
  archiveCurrentChat,
  deleteArchivedChat,
  loadSafetyFilter,
  saveSafetyFilter,
  loadReplyLength,
  saveReplyLength,
  DEFAULT_CHAT_MESSAGES,
  IN_CHARACTER_RESPONSES,
} from '../data/chatData.ts';
import {
  loadPinnedMessages,
  savePinnedMessages,
  loadMemories,
  saveMemories,
} from '../data/memoryData.ts';
import { loadUserProfile } from '../data/accountData.ts';
import { loadSettings } from '../data/settingsData.ts';
import { useTheme } from '../context/ThemeContext.tsx';
import { useBlood } from '../context/BloodContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';

interface ChatScreenProps {
  onBack: () => void;
  onNavigateToMemory?: () => void;
  onNavigateToShop?: () => void;
  onNavigateToAccount?: () => void;
  onNavigateToPro?: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  onBack,
  onNavigateToMemory,
  onNavigateToShop,
  onNavigateToAccount,
  onNavigateToPro,
}) => {
  const { isLight } = useTheme();
  const { bloodBalance, recordMessageSent, recordReplyReceived } = useBlood();
  const { language } = useLanguage();

  // Settings & Pro status
  const [settings] = useState(() => loadSettings());
  const isPro = Boolean(settings.isPro);

  // Chat conversation state
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatHistory());
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // User Profile
  const [userProfile] = useState(() => loadUserProfile());

  // Safety Filter (Default OFF, persisted)
  const [safetyFilter, setSafetyFilter] = useState<boolean>(() => loadSafetyFilter());

  // Reply Length (Default 150 words, editable for Pro)
  const [replyLength, setReplyLength] = useState<number>(() => loadReplyLength());

  // Archived Chat History
  const [archivedChats, setArchivedChats] = useState<ArchivedConversation[]>(() => loadArchivedChats());
  const [showChatHistoryModal, setShowChatHistoryModal] = useState(false);
  const [selectedArchivedChat, setSelectedArchivedChat] = useState<ArchivedConversation | null>(null);
  const [archivedChatToDelete, setArchivedChatToDelete] = useState<string | null>(null);

  // Confirmations & Modals
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [showStartNewChatConfirm, setShowStartNewChatConfirm] = useState(false);
  const [showDeleteChatConfirm, setShowDeleteChatConfirm] = useState(false);
  const [showProPromptModal, setShowProPromptModal] = useState(false);
  const [showLoreModal, setShowLoreModal] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);

  // Message Action Menu state
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editInputText, setEditInputText] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auto-scroll ref
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2400);
  };

  // Scroll to bottom smoothly
  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
  };

  useEffect(() => {
    scrollToBottom(false);
  }, []);

  useEffect(() => {
    scrollToBottom(true);
  }, [messages, isTyping]);

  // Handle sending a message
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isTyping) return;
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = [...messages, userMessage];
    setMessages(updated);
    saveChatHistory(updated);
    setInputValue('');
    setSelectedMessageId(null);

    // Blood tracking
    recordMessageSent();

    // AI typing response
    setIsTyping(true);

    const sanitizedPayload = {
      messages: updated.slice(-30).map((m) => ({ sender: m.sender, text: m.text })),
      userProfile: {
        name: userProfile.name,
        nicknames: userProfile.nicknames,
        aboutYou: userProfile.aboutYou,
      },
      safetyFilter,
      replyLength: isPro ? replyLength : 150,
      language,
    };

    const fetchAiReply = async (): Promise<string> => {
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sanitizedPayload),
        });

        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) {
            return data.reply;
          }
        } else {
          const errorText = await res.text().catch(() => '');
          console.warn('/api/chat returned non-ok status:', res.status, errorText);
        }
      } catch (err) {
        console.warn('Could not reach /api/chat, retrying once:', err);
      }

      // Retry once if first attempt experienced temporary network blip
      try {
        const retryRes = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sanitizedPayload),
        });

        if (retryRes.ok) {
          const retryData = await retryRes.json();
          if (retryData && retryData.reply) {
            return retryData.reply;
          }
        } else {
          const retryErrorText = await retryRes.text().catch(() => '');
          console.warn('Retry /api/chat failed with status:', retryRes.status, retryErrorText);
        }
      } catch (retryErr) {
        console.error('Retry to /api/chat also failed:', retryErr);
      }

      // Context-aware dynamic fallback preventing verbatim sentence repetitions
      const lower = trimmed.toLowerCase();
      const addr = userProfile.name ? userProfile.name : 'love';
      if (lower.includes('why') || lower.includes('what') || lower.includes('how') || lower.includes('who')) {
        return `A curious question, ${addr}. In my thousand years, curiosity has often led to rather fascinating consequences.`;
      }
      if (lower.includes('family') || lower.includes('brother') || lower.includes('sister') || lower.includes('dagger')) {
        return `Family is an intricate burden, ${addr}. Always and forever is not merely sentiment; it is a blood oath.`;
      }
      if (lower.includes('art') || lower.includes('paint')) {
        return `Art demands vulnerability, ${addr}. It is the one domain where I do not permit anyone else to hold the brush.`;
      }
      return `You speak with conviction, ${addr}. That will either keep you alive in my quarter, or make you my favorite sparring partner.`;
    };

    fetchAiReply().then((replyText) => {
      // Strip any wrapping quotes or markdown quote block formatting
      let cleanText = replyText.trim().replace(/^>\s*/gm, '');
      if (
        (cleanText.startsWith('“') && cleanText.endsWith('”')) ||
        (cleanText.startsWith('"') && cleanText.endsWith('"')) ||
        (cleanText.startsWith("'") && cleanText.endsWith("'"))
      ) {
        cleanText = cleanText.slice(1, -1).trim();
      }

      recordReplyReceived(cleanText);

      const aiMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'niklaus',
        text: cleanText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => {
        const nextList = [...prev, aiMessage];
        saveChatHistory(nextList);
        return nextList;
      });
      setIsTyping(false);
    });
  };

  // Message Actions
  const handleCopyMessage = (text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast('Copied to clipboard');
    }
    setSelectedMessageId(null);
  };

  const handleStartEdit = (msg: ChatMessage) => {
    if (msg.sender !== 'user') return;
    setEditingMessageId(msg.id);
    setEditInputText(msg.text);
    setSelectedMessageId(null);
  };

  const handleSaveEdit = (msgId: string) => {
    if (!editInputText.trim()) return;
    const updated = messages.map((m) =>
      m.id === msgId ? { ...m, text: editInputText.trim() } : m
    );
    setMessages(updated);
    saveChatHistory(updated);
    setEditingMessageId(null);
    setEditInputText('');
    showToast('Message updated');
  };

  const handlePinMessage = (msg: ChatMessage) => {
    const currentPinned = loadPinnedMessages();
    const alreadyPinned = currentPinned.some((p) => p.quote === msg.text || p.id === msg.id);

    if (alreadyPinned) {
      showToast('Already pinned in Memory Vault');
      setSelectedMessageId(null);
      return;
    }

    const newPin: PinnedMessage = {
      id: `pin-${Date.now()}`,
      author: 'NIKLAUS',
      quote: msg.text,
      source: msg.sender === 'niklaus' ? 'From Niklaus' : 'From You',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      chatSnippet: `${msg.sender === 'niklaus' ? 'Niklaus' : userProfile.name || 'You'}: ${msg.text}`,
    };

    const nextPinned = [newPin, ...currentPinned];
    savePinnedMessages(nextPinned);

    // Also persist as a Memory Vault conversation observation
    const currentMemories = loadMemories();
    const newMemoryItem: MemoryVaultItem = {
      id: `mem-${Date.now()}`,
      text: msg.text,
      type: 'conversation',
      dateAdded: 'Just now',
    };
    saveMemories([newMemoryItem, ...currentMemories]);

    showToast('Saved to Memory Vault');
    setSelectedMessageId(null);
  };

  const handleDeleteMessage = (msgId: string) => {
    const updated = messages.filter((m) => m.id !== msgId);
    setMessages(updated);
    saveChatHistory(updated);
    setSelectedMessageId(null);
    showToast('Message deleted');
  };

  // Toggle Safety Filter
  const handleToggleSafetyFilter = () => {
    const nextVal = !safetyFilter;
    setSafetyFilter(nextVal);
    saveSafetyFilter(nextVal);
    showToast(nextVal ? 'Safety Filter turned ON' : 'Safety Filter turned OFF');
  };

  // Select Reply Length (Pro only, Free locked)
  const handleSelectReplyLength = (words: number) => {
    if (!isPro) {
      setShowProPromptModal(true);
      return;
    }
    setReplyLength(words);
    saveReplyLength(words);
    showToast(`Reply length set to ${words} words`);
  };

  // Start a New Chat: Archive current conversation and start clean
  const handleConfirmStartNewChat = () => {
    if (messages.length > 0) {
      const archived = archiveCurrentChat(messages);
      if (archived) {
        setArchivedChats(loadArchivedChats());
      }
    }
    setMessages(DEFAULT_CHAT_MESSAGES);
    saveChatHistory(DEFAULT_CHAT_MESSAGES);
    setShowStartNewChatConfirm(false);
    setShowHeaderMenu(false);
    showToast('Previous conversation moved to Chat History');
  };

  // Delete Chat: Permanently delete current active conversation
  const handleConfirmDeleteChat = () => {
    clearChatHistory();
    setMessages(DEFAULT_CHAT_MESSAGES);
    saveChatHistory(DEFAULT_CHAT_MESSAGES);
    setShowDeleteChatConfirm(false);
    setShowHeaderMenu(false);
    showToast('Conversation permanently deleted');
  };

  // Delete an archived conversation from history
  const handleConfirmDeleteArchived = (id: string) => {
    const remaining = deleteArchivedChat(id);
    setArchivedChats(remaining);
    if (selectedArchivedChat?.id === id) {
      setSelectedArchivedChat(null);
    }
    setArchivedChatToDelete(null);
    showToast('Archived conversation deleted');
  };

  const handleSendAttachment = (tributeName: string) => {
    setShowAttachmentModal(false);
    const attachMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: `[Offered Artifact]: ${tributeName}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updated = [...messages, attachMsg];
    setMessages(updated);
    saveChatHistory(updated);
    recordMessageSent();

    setIsTyping(true);
    setTimeout(() => {
      const reaction = `${tributeName}... You have an exquisite eye for what captures my attention, love. I shall keep it in my study.`;
      recordReplyReceived(reaction);
      const aiReply: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'niklaus',
        text: reaction,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => {
        const nextList = [...prev, aiReply];
        saveChatHistory(nextList);
        return nextList;
      });
      setIsTyping(false);
    }, 1300);
  };

  return (
    <div
      id="hybrid-chat-screen"
      className={`relative w-screen h-screen h-[100dvh] flex flex-col overflow-hidden select-none transition-colors duration-300 ${
        isLight ? 'bg-[#F4EFE6] text-[#291319]' : 'bg-[#0c0204] text-[#E6D5B8]'
      }`}
      style={{
        backgroundImage: isLight
          ? 'radial-gradient(circle at 50% 10%, #FFFDF9 0%, #F5ECE0 60%, #EAE0D0 100%)'
          : 'radial-gradient(circle at 50% 12%, #1e050c 0%, #0e0205 60%, #060102 100%)',
      }}
      onClick={() => {
        if (selectedMessageId) setSelectedMessageId(null);
        if (showHeaderMenu) setShowHeaderMenu(false);
      }}
    >
      {/* Background grain & atmospheric glow */}
      <div
        className={`fixed inset-0 pointer-events-none ${
          isLight ? 'opacity-[0.02]' : 'opacity-[0.035]'
        } elegant-dark-grain`}
      />
      <div
        className={`fixed inset-0 pointer-events-none ${
          isLight ? 'opacity-20' : 'elegant-dark-vignette'
        }`}
      />

      {/* Atmospheric candlelight glow behind header */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[340px] sm:w-[480px] h-[160px] rounded-full pointer-events-none blur-[70px]"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(138, 109, 59, 0.14) 0%, transparent 75%)'
            : 'radial-gradient(circle, rgba(197, 160, 89, 0.12) 0%, rgba(56, 12, 22, 0.25) 50%, transparent 75%)',
        }}
      />

      {/* MAX-WIDTH CENTERING CONTAINER */}
      <div className="relative z-10 w-full max-w-2xl mx-auto h-full flex flex-col shadow-2xl">
        {/* -------------------------------------------------- */}
        {/* 1. CHAT HEADER                                     */}
        {/* -------------------------------------------------- */}
        <header
          id="chat-header"
          className={`shrink-0 w-full px-4 py-3 sm:py-3.5 flex items-center justify-between border-b backdrop-blur-md transition-colors z-20 ${
            isLight
              ? 'bg-[#FFFDF9]/90 border-[rgba(138,109,59,0.22)] shadow-[0_2px_15px_rgba(138,109,59,0.06)]'
              : 'bg-[#120306]/90 border-[rgba(197,160,89,0.2)] shadow-[0_4px_25px_rgba(0,0,0,0.6)]'
          }`}
        >
          {/* Left Side: Back button + Avatar + Character Name & Online */}
          <div className="flex items-center space-x-3 sm:space-x-3.5">
            {/* Back Button */}
            <button
              id="chat-back-button"
              onClick={onBack}
              className={`p-1.5 -ml-1 rounded-full transition-all cursor-pointer ${
                isLight
                  ? 'text-[#8A6D3B] hover:text-[#5C3F18] hover:bg-[#8A6D3B]/10'
                  : 'text-[#C5A059] hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
              }`}
              title="Return to Home"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {/* Circular profile picture / avatar of Niklaus Mikaelson */}
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full shrink-0">
              <div
                className={`w-full h-full rounded-full overflow-hidden border p-[1px] relative flex items-center justify-center ${
                  isLight
                    ? 'border-[#8A6D3B]/50 bg-[#F5EDE0] shadow-[0_0_12px_rgba(138,109,59,0.2)]'
                    : 'border-[#C5A059]/60 bg-[#25080e] shadow-[0_0_14px_rgba(197,160,89,0.25)]'
                }`}
              >
                <div className="absolute inset-0 flex items-center justify-center text-xs font-serif font-bold text-[#C5A059]">
                  N•M
                </div>
                <img
                  src="/NIKLAUS.jpg"
                  alt="Niklaus Mikaelson"
                  className="w-full h-full object-cover rounded-full relative z-10"
                  onError={(e) => {
                    // Fallback to stylized monogram if local asset is loading
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              {/* Online Indicator Badge on Avatar */}
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#120306] shadow-sm z-20" />
            </div>

            {/* Name and Online status */}
            <div className="flex flex-col">
              <h1
                id="chat-character-name"
                className={`text-sm sm:text-base font-normal tracking-[0.18em] uppercase leading-tight font-serif ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`}
                style={{
                  fontFamily: "'Cinzel', 'Georgia', serif",
                  textShadow: isLight
                    ? '0 0 12px rgba(138, 109, 59, 0.15)'
                    : '0 0 16px rgba(197, 160, 89, 0.28)',
                }}
              >
                NIKLAUS MIKAELSON
              </h1>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span
                  className={`text-[10.5px] sm:text-[11px] font-sans tracking-wider ${
                    isLight ? 'text-emerald-700 font-medium' : 'text-emerald-400 font-normal'
                  }`}
                >
                  Online
                </span>
              </div>
            </div>
          </div>

          {/* Right Side: Blood Pill & Three-Dot Menu */}
          <div className="flex items-center space-x-2">
            {/* Blood Indicator */}
            {onNavigateToShop ? (
              <button
                onClick={onNavigateToShop}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-full border text-[11px] font-serif transition-all cursor-pointer ${
                  isLight
                    ? 'bg-[#FAF3E7] border-[#8A6D3B]/30 text-[#8A6D3B] hover:border-[#8A6D3B]'
                    : 'bg-[#21070e] border-[#C5A059]/30 text-[#C5A059] hover:border-[#C5A059]'
                }`}
                title="Your Blood Vault - Tap to visit Shop"
              >
                <span>🩸</span>
                <span className="font-semibold">{bloodBalance.toLocaleString()}</span>
              </button>
            ) : (
              <div
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-full border text-[11px] font-serif ${
                  isLight
                    ? 'bg-[#FAF3E7] border-[#8A6D3B]/30 text-[#8A6D3B]'
                    : 'bg-[#21070e] border-[#C5A059]/30 text-[#C5A059]'
                }`}
              >
                <span>🩸</span>
                <span className="font-semibold">{bloodBalance.toLocaleString()}</span>
              </div>
            )}

            {/* Three-Dot Menu Button */}
            <div className="relative">
              <button
                id="chat-three-dot-menu-button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowHeaderMenu((prev) => !prev);
                  setSelectedMessageId(null);
                }}
                className={`p-2 rounded-full transition-all cursor-pointer ${
                  isLight
                    ? 'text-[#8A6D3B] hover:text-[#5C3F18] hover:bg-[#8A6D3B]/10'
                    : 'text-[#C5A059] hover:text-[#F3E7D3] hover:bg-[#C5A059]/10'
                }`}
                aria-label="Chat options"
                title="Chat Options"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {/* -------------------------------------------------- */}
              {/* 6. THREE-DOT HEADER MENU DROPDOWN                  */}
              {/* -------------------------------------------------- */}
              <AnimatePresence>
                {showHeaderMenu && (
                  <>
                    {/* Invisible backdrop to dismiss menu on click outside */}
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowHeaderMenu(false)}
                    />

                    <motion.div
                      id="chat-three-dot-dropdown"
                      initial={{ opacity: 0, scale: 0.95, y: -6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -6 }}
                      transition={{ duration: 0.18 }}
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute right-0 top-full mt-2 w-72 sm:w-80 max-h-[85vh] overflow-y-auto rounded-2xl p-2.5 border shadow-2xl z-50 ${
                        isLight
                          ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                          : 'bg-gradient-to-b from-[#22070f] via-[#1a050c] to-[#120206] border-[#C5A059]/40 text-[#E6D5B8]'
                      }`}
                    >
                      <div className="space-y-1.5 py-0.5">
                        {/* 1. SAFETY FILTER TOGGLE */}
                        <div
                          id="menu-safety-filter-toggle"
                          onClick={handleToggleSafetyFilter}
                          className={`w-full p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            isLight
                              ? 'bg-[#FAF4EB]/80 border-[#8A6D3B]/20 hover:bg-[#8A6D3B]/10'
                              : 'bg-[#180308]/80 border-[#C5A059]/20 hover:bg-[#C5A059]/10'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                            <div
                              className={`p-1.5 rounded-lg shrink-0 ${
                                safetyFilter
                                  ? 'bg-[#C5A059]/25 text-[#C5A059]'
                                  : 'bg-white/5 text-stone-400'
                              }`}
                            >
                              <Shield className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 text-left">
                              <div className="flex items-center space-x-1.5">
                                <span className="font-semibold text-xs font-serif">Safety Filter</span>
                                <span
                                  className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider ${
                                    safetyFilter
                                      ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-600/40'
                                      : 'bg-stone-800/80 text-stone-400 border border-stone-700/40'
                                  }`}
                                >
                                  {safetyFilter ? 'ON' : 'OFF'}
                                </span>
                              </div>
                              <p className="text-[10px] opacity-75 font-serif truncate">
                                Filter out offensive language
                              </p>
                            </div>
                          </div>

                          {/* Switch element */}
                          <div
                            role="switch"
                            aria-checked={safetyFilter}
                            className={`w-10 h-5 rounded-full p-0.5 transition-colors relative shrink-0 ${
                              safetyFilter ? 'bg-[#C5A059]' : 'bg-stone-700/70'
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded-full bg-white shadow-md transition-transform transform ${
                                safetyFilter ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </div>
                        </div>

                        {/* 2. START A NEW CHAT */}
                        <button
                          id="menu-start-new-chat"
                          onClick={() => {
                            setShowHeaderMenu(false);
                            setShowStartNewChatConfirm(true);
                          }}
                          className={`w-full p-2.5 rounded-xl text-left text-xs font-serif flex items-center justify-between transition-colors cursor-pointer ${
                            isLight
                              ? 'hover:bg-[#8A6D3B]/10 text-[#4A2832]'
                              : 'hover:bg-[#C5A059]/10 text-[#E6D5B8]'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded-lg bg-[#C5A059]/15 text-[#C5A059] shrink-0">
                              <MessageSquarePlus className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-semibold text-xs">Start a New Chat</div>
                              <div className="text-[10px] opacity-75">Archive active chat & begin fresh</div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 opacity-40 shrink-0" />
                        </button>

                        {/* 3. CHAT HISTORY */}
                        <button
                          id="menu-chat-history"
                          onClick={() => {
                            setShowHeaderMenu(false);
                            setShowChatHistoryModal(true);
                          }}
                          className={`w-full p-2.5 rounded-xl text-left text-xs font-serif flex items-center justify-between transition-colors cursor-pointer ${
                            isLight
                              ? 'hover:bg-[#8A6D3B]/10 text-[#4A2832]'
                              : 'hover:bg-[#C5A059]/10 text-[#E6D5B8]'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded-lg bg-[#C5A059]/15 text-[#C5A059] shrink-0">
                              <History className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-semibold text-xs">Chat History</div>
                              <div className="text-[10px] opacity-75">
                                {archivedChats.length === 0
                                  ? 'No archived conversations'
                                  : `${archivedChats.length} saved conversation${archivedChats.length === 1 ? '' : 's'}`}
                              </div>
                            </div>
                          </div>
                          {archivedChats.length > 0 ? (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/30 font-mono">
                              {archivedChats.length}
                            </span>
                          ) : (
                            <ChevronRight className="w-4 h-4 opacity-40 shrink-0" />
                          )}
                        </button>

                        {/* 4. REPLY LENGTH */}
                        <div
                          id="menu-reply-length-section"
                          className={`w-full p-2.5 rounded-xl border transition-all ${
                            isLight
                              ? 'bg-[#FAF4EB]/80 border-[#8A6D3B]/20'
                              : 'bg-[#180308]/80 border-[#C5A059]/20'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center space-x-2">
                              <Sliders className="w-3.5 h-3.5 text-[#C5A059]" />
                              <span className="font-semibold text-xs font-serif">
                                Reply Length — {isPro ? replyLength : 150} words
                              </span>
                            </div>
                            {!isPro ? (
                              <button
                                onClick={() => {
                                  setShowHeaderMenu(false);
                                  setShowProPromptModal(true);
                                }}
                                className="text-[9px] px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-600/30 to-yellow-600/30 text-amber-300 border border-amber-500/40 flex items-center space-x-1 font-bold cursor-pointer hover:bg-amber-600/40"
                              >
                                <Lock className="w-2.5 h-2.5" />
                                <span>HYBRID PRO</span>
                              </button>
                            ) : (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/30 font-bold uppercase tracking-wider">
                                PRO UNLOCKED
                              </span>
                            )}
                          </div>

                          {!isPro ? (
                            <div
                              onClick={() => {
                                setShowHeaderMenu(false);
                                setShowProPromptModal(true);
                              }}
                              className="cursor-pointer"
                            >
                              <p className="text-[10px] opacity-75 font-serif leading-relaxed mb-2">
                                Locked at 150 words default. Unlock 75 to 350 words with HYBRID PRO.
                              </p>
                              <div className="grid grid-cols-4 gap-1 opacity-60">
                                {([75, 150, 250, 350] as const).map((len) => (
                                  <div
                                    key={len}
                                    className={`py-1 text-center text-[10px] rounded-lg border font-mono ${
                                      len === 150
                                        ? 'bg-[#C5A059]/20 border-[#C5A059]/50 text-[#C5A059] font-bold'
                                        : 'border-white/10 text-stone-400'
                                    }`}
                                  >
                                    {len}w
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <p className="text-[10px] opacity-75 font-serif mb-2">
                                Select response depth for Niklaus:
                              </p>
                              <div className="grid grid-cols-4 gap-1">
                                {([75, 150, 250, 350] as const).map((len) => (
                                  <button
                                    key={len}
                                    onClick={() => handleSelectReplyLength(len)}
                                    className={`py-1 text-center text-[10px] rounded-lg border font-mono transition-all cursor-pointer ${
                                      replyLength === len
                                        ? 'bg-[#C5A059] text-[#120206] font-bold border-[#C5A059] shadow-sm'
                                        : isLight
                                        ? 'border-[#8A6D3B]/25 hover:bg-[#8A6D3B]/10 text-[#4A2832]'
                                        : 'border-[#C5A059]/25 hover:bg-[#C5A059]/10 text-[#E6D5B8]'
                                    }`}
                                  >
                                    {len}w
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Subtle Divider */}
                        <div
                          className={`my-1.5 h-[1px] ${
                            isLight ? 'bg-[#8A6D3B]/20' : 'bg-[#C5A059]/20'
                          }`}
                        />

                        {/* Secondary Options */}
                        <button
                          onClick={() => {
                            setShowHeaderMenu(false);
                            setShowLoreModal(true);
                          }}
                          className={`w-full px-3 py-2 rounded-lg text-left text-xs font-serif flex items-center space-x-2.5 transition-colors cursor-pointer ${
                            isLight
                              ? 'hover:bg-[#8A6D3B]/10 text-[#4A2832]'
                              : 'hover:bg-[#C5A059]/10 text-[#E6D5B8]'
                          }`}
                        >
                          <Shield className="w-4 h-4 text-[#C5A059]" />
                          <span>Klaus Mikaelson Lore</span>
                        </button>

                        {onNavigateToMemory && (
                          <button
                            onClick={() => {
                              setShowHeaderMenu(false);
                              onNavigateToMemory();
                            }}
                            className={`w-full px-3 py-2 rounded-lg text-left text-xs font-serif flex items-center space-x-2.5 transition-colors cursor-pointer ${
                              isLight
                                ? 'hover:bg-[#8A6D3B]/10 text-[#4A2832]'
                                : 'hover:bg-[#C5A059]/10 text-[#E6D5B8]'
                            }`}
                          >
                            <Bookmark className="w-4 h-4 text-[#C5A059]" />
                            <span>View Memory Vault</span>
                          </button>
                        )}

                        {onNavigateToShop && (
                          <button
                            onClick={() => {
                              setShowHeaderMenu(false);
                              onNavigateToShop();
                            }}
                            className={`w-full px-3 py-2 rounded-lg text-left text-xs font-serif flex items-center space-x-2.5 transition-colors cursor-pointer ${
                              isLight
                                ? 'hover:bg-[#8A6D3B]/10 text-[#4A2832]'
                                : 'hover:bg-[#C5A059]/10 text-[#E6D5B8]'
                            }`}
                          >
                            <ShoppingBag className="w-4 h-4 text-[#C5A059]" />
                            <span>Blood Vault & Packs</span>
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setShowHeaderMenu(false);
                            const transcript = messages
                              .map(
                                (m) =>
                                  `[${m.timestamp}] ${
                                    m.sender === 'niklaus' ? 'Niklaus' : userProfile.name || 'You'
                                  }: ${m.text}`
                              )
                              .join('\n\n');
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(transcript);
                              showToast('Full transcript copied');
                            }
                          }}
                          className={`w-full px-3 py-2 rounded-lg text-left text-xs font-serif flex items-center space-x-2.5 transition-colors cursor-pointer ${
                            isLight
                              ? 'hover:bg-[#8A6D3B]/10 text-[#4A2832]'
                              : 'hover:bg-[#C5A059]/10 text-[#E6D5B8]'
                          }`}
                        >
                          <FileText className="w-4 h-4 text-[#C5A059]" />
                          <span>Copy Transcript</span>
                        </button>

                        {/* Subtle Divider */}
                        <div
                          className={`my-1.5 h-[1px] ${
                            isLight ? 'bg-rose-900/20' : 'bg-rose-900/30'
                          }`}
                        />

                        {/* 5. DELETE CHAT (Destructive styling at bottom) */}
                        <button
                          id="menu-delete-chat"
                          onClick={() => {
                            setShowHeaderMenu(false);
                            setShowDeleteChatConfirm(true);
                          }}
                          className="w-full p-2.5 rounded-xl text-left text-xs font-serif flex items-center justify-between transition-all cursor-pointer text-rose-400 hover:text-rose-200 hover:bg-rose-950/40 border border-rose-900/40 mt-1"
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded-lg bg-rose-950/60 border border-rose-800/40 text-rose-400 shrink-0">
                              <Trash2 className="w-4 h-4 text-rose-400" />
                            </div>
                            <div>
                              <div className="font-semibold text-xs text-rose-400">Delete Chat</div>
                              <div className="text-[10px] text-rose-300/70">Permanently delete active conversation</div>
                            </div>
                          </div>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-950/70 text-rose-300 border border-rose-800/40 font-bold uppercase tracking-wider">
                            Clear
                          </span>
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* -------------------------------------------------- */}
        {/* 2. CHAT MESSAGES CONTAINER                         */}
        {/* -------------------------------------------------- */}
        <div
          id="chat-messages-scroll-area"
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto px-4 py-4 sm:py-6 space-y-4 sm:space-y-5 scroll-smooth"
        >
          {/* Subtle Timestamp / Intro separator */}
          <div className="flex items-center justify-center my-2">
            <div
              className={`h-[1px] w-12 sm:w-20 ${
                isLight ? 'bg-[#8A6D3B]/25' : 'bg-[#C5A059]/20'
              }`}
            />
            <span
              className={`px-3 text-[10.5px] uppercase tracking-[0.2em] font-serif ${
                isLight ? 'text-[#8A6D3B]/70' : 'text-[#C5A059]/60'
              }`}
            >
              Quarter of New Orleans
            </span>
            <div
              className={`h-[1px] w-12 sm:w-20 ${
                isLight ? 'bg-[#8A6D3B]/25' : 'bg-[#C5A059]/20'
              }`}
            />
          </div>

          {/* Messages list */}
          {messages.map((msg) => {
            const isNiklaus = msg.sender === 'niklaus';
            const isSelected = selectedMessageId === msg.id;
            const isEditing = editingMessageId === msg.id;

            return (
              <div
                key={msg.id}
                className={`w-full flex items-end gap-2.5 sm:gap-3 ${
                  isNiklaus ? 'justify-start' : 'justify-end'
                }`}
              >
                {/* Niklaus Avatar beside message (LEFT) */}
                {isNiklaus && (
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden shrink-0 border p-[1px] mb-1 relative flex items-center justify-center ${
                      isLight
                        ? 'border-[#8A6D3B]/40 bg-[#F5EDE0] shadow-sm'
                        : 'border-[#C5A059]/50 bg-[#25080e] shadow-[0_0_8px_rgba(197,160,89,0.2)]'
                    }`}
                  >
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] font-serif font-bold text-[#C5A059]">
                      N
                    </div>
                    <img
                      src="/NIKLAUS.jpg"
                      alt="Niklaus"
                      className="w-full h-full object-cover rounded-full relative z-10"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* MESSAGE BUBBLE & CONTEXT MENU WRAPPER */}
                <div className="relative max-w-[82%] sm:max-w-[75%]">
                  {/* EDITING MODE FOR USER MESSAGE */}
                  {isEditing ? (
                    <div
                      className={`p-3 rounded-2xl border ${
                        isLight
                          ? 'bg-[#FFFDF9] border-[#8A6D3B] text-[#291319]'
                          : 'bg-[#250810] border-[#C5A059] text-[#FFF9EE]'
                      }`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <textarea
                        value={editInputText}
                        onChange={(e) => setEditInputText(e.target.value)}
                        rows={2}
                        className={`w-full p-2 text-xs sm:text-sm font-serif rounded-lg border focus:outline-none resize-none ${
                          isLight
                            ? 'bg-[#FAF6EE] border-[#8A6D3B]/30 text-[#291319]'
                            : 'bg-[#140306] border-[#C5A059]/30 text-[#E6D5B8]'
                        }`}
                      />
                      <div className="flex items-center justify-end space-x-2 mt-2">
                        <button
                          onClick={() => setEditingMessageId(null)}
                          className="px-2.5 py-1 text-xs font-serif rounded hover:opacity-75 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSaveEdit(msg.id)}
                          className="px-3 py-1 text-xs font-serif bg-gradient-to-r from-[#C5A059] to-[#DEB86D] text-[#120204] font-bold rounded shadow cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* REGULAR BUBBLE */
                    <motion.div
                      layout
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowHeaderMenu(false);
                        setSelectedMessageId(isSelected ? null : msg.id);
                      }}
                      className={`group relative rounded-2xl px-4 py-3 cursor-pointer transition-all duration-200 ${
                        isNiklaus
                          ? isLight
                            ? 'bg-[#FFFFFF] border border-[rgba(138,109,59,0.25)] text-[#291319] shadow-[0_2px_10px_rgba(138,109,59,0.06)] rounded-tl-sm hover:border-[#8A6D3B]/60'
                            : 'bg-gradient-to-b from-[#1a050b] to-[#120206] border border-[rgba(197,160,89,0.22)] text-[#E6D5B8] shadow-[0_4px_16px_rgba(0,0,0,0.5)] rounded-tl-sm hover:border-[#C5A059]/50'
                          : isLight
                          ? 'bg-gradient-to-r from-[#4A1420] to-[#380e18] border border-[#8A6D3B]/30 text-[#FFF9EE] shadow-[0_2px_12px_rgba(74,20,32,0.18)] rounded-tr-sm'
                          : 'bg-gradient-to-r from-[#380e18] via-[#2f0b14] to-[#20050c] border border-[rgba(197,160,89,0.32)] text-[#FFF9EE] shadow-[0_4px_18px_rgba(0,0,0,0.6)] rounded-tr-sm hover:border-[#C5A059]/60'
                      } ${
                        isSelected
                          ? isLight
                            ? 'ring-2 ring-[#8A6D3B]'
                            : 'ring-2 ring-[#C5A059] shadow-[0_0_15px_rgba(197,160,89,0.35)]'
                          : ''
                      }`}
                    >
                      {/* Message Sender Header inside bubble for subtle elegance */}
                      <div className="flex items-center justify-between space-x-3 mb-1">
                        <span
                          className={`text-[10px] tracking-[0.18em] uppercase font-serif font-medium ${
                            isNiklaus
                              ? isLight
                                ? 'text-[#8A6D3B]'
                                : 'text-[#C5A059]'
                              : isLight
                              ? 'text-[#C5A059]'
                              : 'text-[#C5A059]/90'
                          }`}
                        >
                          {isNiklaus ? 'Niklaus Mikaelson' : userProfile.name || 'You'}
                        </span>
                        <span
                          className={`text-[9.5px] font-mono tracking-tighter opacity-60 ${
                            !isNiklaus && isLight ? 'text-[#FAF6EE]' : ''
                          }`}
                        >
                          {msg.timestamp}
                        </span>
                      </div>

                      {/* Message Text Body */}
                      <p
                        className={`text-xs sm:text-[13.5px] font-serif leading-relaxed tracking-[0.01em] whitespace-pre-wrap ${
                          isNiklaus
                            ? isLight
                              ? 'text-[#291319]'
                              : 'text-[#EFE2CE]'
                            : isLight
                            ? 'text-[#FAF6EE]'
                            : 'text-[#FFF5EA]'
                        }`}
                      >
                        {msg.text}
                      </p>

                      {/* Click prompt tooltip helper (only when selected or hover hint) */}
                      <div
                        className={`text-[9px] uppercase tracking-widest mt-1 opacity-0 group-hover:opacity-40 transition-opacity text-right ${
                          !isNiklaus && isLight ? 'text-[#FFF9EE]' : 'text-[#C5A059]'
                        }`}
                      >
                        Options ✦
                      </div>
                    </motion.div>
                  )}

                  {/* -------------------------------------------------- */}
                  {/* 3. MESSAGE ACTION MENU (Contextual Menu)           */}
                  {/* -------------------------------------------------- */}
                  <AnimatePresence>
                    {isSelected && !isEditing && (
                      <motion.div
                        id={`message-action-menu-${msg.id}`}
                        initial={{ opacity: 0, scale: 0.9, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 4 }}
                        transition={{ duration: 0.16 }}
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute z-30 top-full mt-1.5 flex items-center p-1 rounded-xl border shadow-2xl space-x-1 ${
                          isNiklaus ? 'left-0' : 'right-0'
                        } ${
                          isLight
                            ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 shadow-[0_8px_30px_rgba(138,109,59,0.18)]'
                            : 'bg-[#1c040a] border-[#C5A059]/40 shadow-[0_10px_35px_rgba(0,0,0,0.9)]'
                        }`}
                      >
                        {/* Option: Copy */}
                        <button
                          onClick={() => handleCopyMessage(msg.text)}
                          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-serif transition-colors cursor-pointer ${
                            isLight
                              ? 'text-[#4A2832] hover:bg-[#8A6D3B]/10 hover:text-[#8A6D3B]'
                              : 'text-[#E6D5B8] hover:bg-[#C5A059]/15 hover:text-[#F3E7D3]'
                          }`}
                          title="Copy text"
                        >
                          <Copy className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Copy</span>
                        </button>

                        {/* Option: Edit (ONLY FOR USER MESSAGES) */}
                        {!isNiklaus && (
                          <button
                            onClick={() => handleStartEdit(msg)}
                            className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-serif transition-colors cursor-pointer ${
                              isLight
                                ? 'text-[#4A2832] hover:bg-[#8A6D3B]/10 hover:text-[#8A6D3B]'
                                : 'text-[#E6D5B8] hover:bg-[#C5A059]/15 hover:text-[#F3E7D3]'
                            }`}
                            title="Edit message"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#C5A059]" />
                            <span>Edit</span>
                          </button>
                        )}

                        {/* Option: Pin / Save to Memory */}
                        <button
                          onClick={() => handlePinMessage(msg)}
                          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-serif transition-colors cursor-pointer ${
                            isLight
                              ? 'text-[#4A2832] hover:bg-[#8A6D3B]/10 hover:text-[#8A6D3B]'
                              : 'text-[#E6D5B8] hover:bg-[#C5A059]/15 hover:text-[#F3E7D3]'
                          }`}
                          title="Save to Memory Vault"
                        >
                          <Pin className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Pin / Save</span>
                        </button>

                        {/* Option: Delete */}
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-serif text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                          title="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* User Avatar beside message (RIGHT) */}
                {!isNiklaus && (
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden shrink-0 border p-[1px] mb-1 flex items-center justify-center ${
                      isLight
                        ? 'border-[#8A6D3B]/40 bg-[#FAF3E7]'
                        : 'border-[#C5A059]/40 bg-[#340b15]'
                    }`}
                  >
                    {userProfile.avatarUrl ? (
                      <img
                        src={userProfile.avatarUrl}
                        alt="You"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <User className="w-3.5 h-3.5 text-[#C5A059]" />
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-end space-x-2.5"
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden shrink-0 border p-[1px] ${
                  isLight
                    ? 'border-[#8A6D3B]/40 bg-[#F5EDE0]'
                    : 'border-[#C5A059]/50 bg-[#25080e]'
                }`}
              >
                <img
                  src="/NIKLAUS.jpg"
                  alt="Niklaus"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>

              <div
                className={`px-4 py-3 rounded-2xl rounded-tl-sm border text-xs font-serif flex items-center space-x-2.5 ${
                  isLight
                    ? 'bg-[#FFFFFF] border-[#8A6D3B]/25 text-[#8A6D3B]'
                    : 'bg-[#180408] border-[#C5A059]/20 text-[#C5A059]'
                }`}
              >
                <span className="italic">Niklaus is formulating a response</span>
                <span className="flex space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-bounce" />
                </span>
              </div>
            </motion.div>
          )}

          {/* Scroll anchor */}
          <div ref={messagesEndRef} className="h-2" />
        </div>

        {/* -------------------------------------------------- */}
        {/* 4. MESSAGE INPUT BAR (Fixed at bottom)              */}
        {/* -------------------------------------------------- */}
        <div
          id="chat-input-bar-container"
          className={`shrink-0 w-full px-3 sm:px-4 py-3 sm:py-3.5 border-t backdrop-blur-md transition-colors z-20 ${
            isLight
              ? 'bg-[#FFFDF9]/95 border-[rgba(138,109,59,0.2)] shadow-[0_-4px_20px_rgba(138,109,59,0.06)]'
              : 'bg-[#120205]/95 border-[rgba(197,160,89,0.2)] shadow-[0_-8px_30px_rgba(0,0,0,0.8)]'
          }`}
        >
          <form
            onSubmit={handleSendMessage}
            className="flex items-center space-x-2 sm:space-x-3 w-full"
          >
            {/* LEFT: Attachment / Paperclip button */}
            <button
              id="chat-attachment-button"
              type="button"
              onClick={() => setShowAttachmentModal(true)}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer ${
                isLight
                  ? 'border-[rgba(138,109,59,0.35)] bg-[#FAF4EB] text-[#8A6D3B] hover:border-[#8A6D3B] hover:bg-[#F3ECE0]'
                  : 'border-[rgba(197,160,89,0.3)] bg-[#1e050c] text-[#C5A059] hover:border-[#C5A059] hover:bg-[#280810] shadow-[0_0_12px_rgba(197,160,89,0.08)]'
              }`}
              title="Attach artifact or tribute"
              aria-label="Attach"
            >
              <Paperclip className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* CENTER: Rounded message input field */}
            <div className="flex-1 relative">
              <input
                id="chat-message-input"
                ref={inputRef}
                type="text"
                placeholder={isTyping ? 'Niklaus is answering...' : 'Message'}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isTyping}
                className={`w-full px-4 sm:px-5 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-serif transition-all focus:outline-none ${
                  isTyping
                    ? 'opacity-70 cursor-not-allowed'
                    : ''
                } ${
                  isLight
                    ? 'bg-[#FAF4EB] border border-[rgba(138,109,59,0.3)] text-[#291319] placeholder-[#8A6D3B]/45 focus:border-[#8A6D3B] focus:bg-[#FFFFFF]'
                    : 'bg-[#1a0409] border border-[rgba(197,160,89,0.25)] text-[#FFF9EE] placeholder-[#C5A059]/40 focus:border-[#C5A059] focus:bg-[#22060d]'
                }`}
              />
            </div>

            {/* RIGHT: Send button with paper-plane / send icon */}
            <button
              id="chat-send-button"
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer ${
                inputValue.trim() && !isTyping
                  ? 'bg-gradient-to-r from-[#C5A059] via-[#DEB86D] to-[#C5A059] text-[#120204] shadow-[0_0_15px_rgba(197,160,89,0.4)] hover:scale-105 active:scale-95'
                  : isLight
                  ? 'bg-[#EAE1D3] text-[#8A6D3B]/40 cursor-not-allowed'
                  : 'bg-[#1b050a] text-[#C5A059]/30 border border-[#C5A059]/15 cursor-not-allowed'
              }`}
              title="Send message to Niklaus"
              aria-label="Send"
            >
              <Send className="w-4 h-4 sm:w-4.5 sm:h-4.5 -ml-0.5" />
            </button>
          </form>
        </div>
      </div>

      {/* -------------------------------------------------- */}
      {/* ATTACHMENT / TRIBUTE MODAL                         */}
      {/* -------------------------------------------------- */}
      <AnimatePresence>
        {showAttachmentModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowAttachmentModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-sm rounded-2xl p-5 border shadow-2xl ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-gradient-to-b from-[#240810] to-[#120206] border-[#C5A059]/40 text-[#E6D5B8]'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3
                  className={`text-sm uppercase tracking-[0.16em] font-serif font-bold ${
                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                  }`}
                  style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                >
                  Offer An Artifact
                </h3>
                <button
                  onClick={() => setShowAttachmentModal(false)}
                  className="p-1 rounded-full text-[#C5A059]/70 hover:text-[#C5A059]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs font-serif leading-relaxed mb-4 opacity-80">
                Present an offering or artifact to Niklaus Mikaelson to provoke his keen interest.
              </p>

              <div className="space-y-2">
                {[
                  { name: '1914 Vintage Bourbon Glass', icon: '🥃' },
                  { name: 'Charcoal Sketch of the Quarter', icon: '🎨' },
                  { name: 'Wax-Sealed Letter of Alliance', icon: '📜' },
                  { name: 'Vial of Pure Hybrid Essence', icon: '🩸' },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => handleSendAttachment(item.name)}
                    className={`w-full p-2.5 rounded-xl border text-left text-xs font-serif flex items-center space-x-3 transition-colors cursor-pointer ${
                      isLight
                        ? 'bg-[#FAF4EB] border-[#8A6D3B]/25 hover:bg-[#8A6D3B]/10 text-[#4A2832]'
                        : 'bg-[#180308] border-[#C5A059]/25 hover:bg-[#C5A059]/10 text-[#E6D5B8]'
                    }`}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span className="font-medium">{item.name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------------------------------------- */}
      {/* 1. START A NEW CHAT CONFIRMATION MODAL             */}
      {/* -------------------------------------------------- */}
      <AnimatePresence>
        {showStartNewChatConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowStartNewChatConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-2xl p-5 border text-center ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-[#1c040a] border-[#C5A059]/40 text-[#E6D5B8]'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-[#C5A059]/20 text-[#C5A059] flex items-center justify-center mx-auto mb-3">
                <MessageSquarePlus className="w-5 h-5" />
              </div>
              <h3
                className={`text-base font-bold font-serif mb-2 ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Start a New Chat?
              </h3>
              <p className="text-xs font-serif leading-relaxed mb-5 opacity-80">
                Your current active conversation will be safely archived to your Chat History. A fresh, uninterrupted dialogue with Niklaus will begin immediately.
              </p>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowStartNewChatConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[rgba(197,160,89,0.3)] text-xs font-serif uppercase cursor-pointer hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmStartNewChat}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#911d2e] to-[#60121e] hover:from-[#aa2237] hover:to-[#781827] text-white text-xs font-serif uppercase font-bold cursor-pointer shadow-lg"
                >
                  Start New Chat
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------------------------------------- */}
      {/* 2. DELETE CHAT PERMANENT CONFIRMATION MODAL        */}
      {/* -------------------------------------------------- */}
      <AnimatePresence>
        {showDeleteChatConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowDeleteChatConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-2xl p-5 border text-center ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-[#1c040a] border-rose-800/50 text-[#E6D5B8]'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-rose-950/60 text-rose-400 flex items-center justify-center mx-auto mb-3 border border-rose-800/40">
                <Trash2 className="w-5 h-5 text-rose-400" />
              </div>
              <h3
                className="text-base font-bold font-serif mb-2 text-rose-400"
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Delete This Chat?
              </h3>
              <p className="text-xs font-serif leading-relaxed mb-5 opacity-80">
                This conversation will be permanently deleted and cannot be recovered. Saved quotes and memories in your vault will remain intact.
              </p>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowDeleteChatConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[rgba(197,160,89,0.3)] text-xs font-serif uppercase cursor-pointer hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDeleteChat}
                  className="flex-1 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-serif uppercase font-bold cursor-pointer shadow-lg"
                >
                  Delete Permanently
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------------------------------------- */}
      {/* 3. CHAT HISTORY MODAL (WITH READ-ONLY VIEWER)       */}
      {/* -------------------------------------------------- */}
      <AnimatePresence>
        {showChatHistoryModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md"
            onClick={() => {
              if (!selectedArchivedChat) {
                setShowChatHistoryModal(false);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-gradient-to-b from-[#20060e] via-[#160309] to-[#0d0104] border-[#C5A059]/40 text-[#E6D5B8]'
              }`}
            >
              {/* Header */}
              <div className={`px-4 sm:px-6 py-3.5 border-b flex items-center justify-between shrink-0 ${
                isLight ? 'border-[#8A6D3B]/20 bg-[#FAF4EB]' : 'border-[#C5A059]/20 bg-[#170308]'
              }`}>
                <div className="flex items-center space-x-2.5">
                  {selectedArchivedChat ? (
                    <button
                      onClick={() => setSelectedArchivedChat(null)}
                      className={`p-1.5 rounded-lg border flex items-center space-x-1 text-xs font-serif cursor-pointer ${
                        isLight
                          ? 'border-[#8A6D3B]/30 hover:bg-[#8A6D3B]/10 text-[#8A6D3B]'
                          : 'border-[#C5A059]/30 hover:bg-[#C5A059]/10 text-[#C5A059]'
                      }`}
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">All Chats</span>
                    </button>
                  ) : (
                    <div className="p-1.5 rounded-lg bg-[#C5A059]/20 text-[#C5A059]">
                      <History className="w-4 h-4" />
                    </div>
                  )}

                  <div>
                    <h3
                      className={`text-sm sm:text-base font-bold font-serif ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                      }`}
                      style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                    >
                      {selectedArchivedChat ? selectedArchivedChat.title : 'Chat History'}
                    </h3>
                    <p className="text-[10px] sm:text-xs opacity-70 font-serif">
                      {selectedArchivedChat
                        ? `${selectedArchivedChat.date} • ${selectedArchivedChat.messages.length} messages (Read-Only)`
                        : `${archivedChats.length} archived conversation${archivedChats.length === 1 ? '' : 's'}`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedArchivedChat(null);
                    setShowChatHistoryModal(false);
                  }}
                  className="p-1.5 rounded-full hover:bg-white/10 text-[#C5A059] cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
                {selectedArchivedChat ? (
                  // Read-Only Archived Conversation View
                  <div className="space-y-3">
                    <div className={`p-2.5 rounded-xl border text-center text-xs font-serif ${
                      isLight ? 'bg-[#FAF4EB] border-[#8A6D3B]/20 text-[#6B4652]' : 'bg-[#180308] border-[#C5A059]/20 text-[#C5A059]/80'
                    }`}>
                      📖 Viewing archived conversation from {selectedArchivedChat.date}. This conversation is read-only.
                    </div>

                    {selectedArchivedChat.messages.map((m) => {
                      const isKlaus = m.sender === 'niklaus';
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col ${isKlaus ? 'items-start' : 'items-end'}`}
                        >
                          <div className="flex items-center space-x-1.5 mb-1 text-[10px] opacity-60 font-serif px-1">
                            <span className="font-semibold">
                              {isKlaus ? 'Niklaus Mikaelson' : userProfile.name || 'You'}
                            </span>
                            <span>•</span>
                            <span>{m.timestamp}</span>
                          </div>
                          <div
                            className={`max-w-[85%] sm:max-w-[78%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-serif leading-relaxed ${
                              isKlaus
                                ? isLight
                                  ? 'bg-[#FAF4EB] text-[#291319] border border-[#8A6D3B]/30'
                                  : 'bg-[#1c040a] text-[#E6D5B8] border border-[#C5A059]/25'
                                : isLight
                                ? 'bg-gradient-to-r from-[#8A6D3B] to-[#5C3F18] text-white'
                                : 'bg-gradient-to-r from-[#7a1827] to-[#4d0b17] text-white'
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  // List of Archived Conversations
                  <>
                    {archivedChats.length === 0 ? (
                      <div className="py-12 text-center space-y-3">
                        <div className="w-14 h-14 rounded-full bg-[#C5A059]/15 text-[#C5A059] flex items-center justify-center mx-auto">
                          <History className="w-7 h-7" />
                        </div>
                        <h4 className="text-sm font-serif font-bold opacity-90">
                          No Archived Chats Yet
                        </h4>
                        <p className="text-xs font-serif opacity-70 max-w-xs mx-auto leading-relaxed">
                          When you tap <span className="text-[#C5A059] font-semibold">Start a New Chat</span> from the options menu, your current conversation will be safely cataloged here for you to read anytime.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {archivedChats.map((chat) => (
                          <div
                            key={chat.id}
                            className={`p-3.5 rounded-xl border transition-all flex items-center justify-between space-x-3 cursor-pointer ${
                              isLight
                                ? 'bg-[#FAF4EB]/70 border-[#8A6D3B]/20 hover:border-[#8A6D3B]/50 hover:bg-[#FAF4EB]'
                                : 'bg-[#180308]/70 border-[#C5A059]/20 hover:border-[#C5A059]/50 hover:bg-[#180308]'
                            }`}
                            onClick={() => setSelectedArchivedChat(chat)}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h4
                                  className={`text-xs sm:text-sm font-semibold font-serif truncate ${
                                    isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                                  }`}
                                >
                                  {chat.title}
                                </h4>
                                <span className="text-[10px] opacity-60 font-mono shrink-0">
                                  {chat.date}
                                </span>
                              </div>
                              <p className="text-[11px] opacity-75 font-serif line-clamp-2 leading-relaxed">
                                {chat.preview}
                              </p>
                              <div className="flex items-center space-x-3 mt-1.5 text-[10px] opacity-60 font-serif">
                                <span>{chat.messages.length} messages</span>
                              </div>
                            </div>

                            <div className="flex items-center space-x-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => setSelectedArchivedChat(chat)}
                                className="p-2 rounded-lg text-[#C5A059] hover:bg-[#C5A059]/10 cursor-pointer"
                                title="Read archived conversation"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setArchivedChatToDelete(chat.id)}
                                className="p-2 rounded-lg text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                                title="Delete archived conversation"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Footer */}
              <div className={`px-4 sm:px-6 py-3 border-t flex items-center justify-between shrink-0 ${
                isLight ? 'border-[#8A6D3B]/20 bg-[#FAF4EB]' : 'border-[#C5A059]/20 bg-[#170308]'
              }`}>
                {selectedArchivedChat ? (
                  <button
                    onClick={() => setSelectedArchivedChat(null)}
                    className="text-xs font-serif text-[#C5A059] hover:underline cursor-pointer flex items-center space-x-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Chat History</span>
                  </button>
                ) : (
                  <span className="text-[11px] font-serif opacity-60">
                    Archived conversations are kept locally on your device.
                  </span>
                )}
                <button
                  onClick={() => {
                    setSelectedArchivedChat(null);
                    setShowChatHistoryModal(false);
                  }}
                  className="px-3.5 py-1.5 rounded-lg border border-[rgba(197,160,89,0.3)] text-xs font-serif uppercase cursor-pointer hover:bg-white/5"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------------------------------------- */}
      {/* 3B. CONFIRM DELETE ARCHIVED CHAT MODAL             */}
      {/* -------------------------------------------------- */}
      <AnimatePresence>
        {archivedChatToDelete && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setArchivedChatToDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-2xl p-5 border text-center ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-[#1c040a] border-rose-800/50 text-[#E6D5B8]'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-rose-950/60 text-rose-400 flex items-center justify-center mx-auto mb-3 border border-rose-800/40">
                <Trash2 className="w-5 h-5 text-rose-400" />
              </div>
              <h3
                className="text-base font-bold font-serif mb-2 text-rose-400"
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Delete Archived Conversation?
              </h3>
              <p className="text-xs font-serif leading-relaxed mb-5 opacity-80">
                This archived conversation will be removed from your records permanently.
              </p>
              <div className="flex space-x-2">
                <button
                  onClick={() => setArchivedChatToDelete(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[rgba(197,160,89,0.3)] text-xs font-serif uppercase cursor-pointer hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleConfirmDeleteArchived(archivedChatToDelete)}
                  className="flex-1 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-serif uppercase font-bold cursor-pointer shadow-lg"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------------------------------------- */}
      {/* 4. PRO PROMPT MODAL FOR REPLY LENGTH               */}
      {/* -------------------------------------------------- */}
      <AnimatePresence>
        {showProPromptModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            onClick={() => setShowProPromptModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-2xl p-6 border text-center relative ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-gradient-to-b from-[#250810] to-[#120206] border-[#C5A059]/50 text-[#E6D5B8]'
              }`}
            >
              <button
                onClick={() => setShowProPromptModal(false)}
                className="absolute top-4 right-4 p-1 text-[#C5A059]/70 hover:text-[#C5A059]"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-600/30 to-yellow-500/30 text-amber-300 border border-amber-500/40 flex items-center justify-center mx-auto mb-3 shadow-lg">
                <Lock className="w-6 h-6" />
              </div>

              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/30 font-bold">
                HYBRID PRO EXCLUSIVE
              </span>

              <h3
                className={`text-base font-bold font-serif mt-2 mb-2 ${
                  isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                }`}
                style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
              >
                Custom Reply Length
              </h3>

              <p className="text-xs font-serif leading-relaxed mb-4 opacity-85">
                Free accounts converse with Niklaus at a standard 150-word depth. Unlock custom monologue lengths from 75 words up to 350 words with <span className="text-amber-400 font-semibold">HYBRID PRO</span>.
              </p>

              <div className="space-y-2">
                {onNavigateToPro ? (
                  <button
                    onClick={() => {
                      setShowProPromptModal(false);
                      onNavigateToPro();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-stone-950 text-xs font-serif uppercase font-bold cursor-pointer shadow-lg tracking-wider"
                  >
                    Explore HYBRID PRO
                  </button>
                ) : (
                  <button
                    onClick={() => setShowProPromptModal(false)}
                    className="w-full py-2.5 rounded-xl bg-[#C5A059] text-stone-950 text-xs font-serif uppercase font-bold cursor-pointer shadow-lg"
                  >
                    Got It
                  </button>
                )}

                <button
                  onClick={() => setShowProPromptModal(false)}
                  className="w-full py-2 rounded-xl border border-[rgba(197,160,89,0.3)] text-xs font-serif uppercase cursor-pointer hover:bg-white/5 opacity-80"
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------------------------------------- */}
      {/* KLAUS MIKAELSON LORE MODAL                         */}
      {/* -------------------------------------------------- */}
      <AnimatePresence>
        {showLoreModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowLoreModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-md rounded-2xl p-6 border shadow-2xl ${
                isLight
                  ? 'bg-[#FFFDF9] border-[#8A6D3B]/40 text-[#291319]'
                  : 'bg-gradient-to-b from-[#240810] to-[#120206] border-[#C5A059]/40 text-[#E6D5B8]'
              }`}
            >
              <button
                onClick={() => setShowLoreModal(false)}
                className="absolute top-4 right-4 p-1.5 text-[#C5A059]/70 hover:text-[#C5A059]"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-[#C5A059]/50 shrink-0">
                  <img src="/NIKLAUS.jpg" alt="Niklaus" className="w-full h-full object-cover rounded-full" />
                </div>
                <div>
                  <h3
                    className="text-base font-bold font-serif text-[#C5A059] tracking-wider"
                    style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                  >
                    NIKLAUS MIKAELSON
                  </h3>
                  <p className="text-xs font-serif text-[#C5A059]/75 italic">
                    The Original Vampire-Werewolf Hybrid
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs font-serif leading-relaxed opacity-90">
                <p>
                  Born over a millennium ago in the Old World, Niklaus is the progenitor of the hybrid race. Feared across continents, he rules the French Quarter of New Orleans with unmatched cunning, ruthless artistry, and an unyielding loyalty to those he deems family.
                </p>
                <div
                  className={`p-3 rounded-lg border italic ${
                    isLight
                      ? 'bg-[#FAF4EB] border-[#8A6D3B]/20 text-[#5C3F46]'
                      : 'bg-[#180308] border-[#C5A059]/20 text-[#E6D5B8]/80'
                  }`}
                >
                  “I do not crave the throne out of vanity; I take it because none other have the stomach for what kingship demands.”
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -------------------------------------------------- */}
      {/* TOAST FEEDBACK                                     */}
      {/* -------------------------------------------------- */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl border shadow-2xl flex items-center space-x-2 text-xs font-serif ${
              isLight
                ? 'bg-[#FFFDF9] border-[#8A6D3B] text-[#291319]'
                : 'bg-[#22070f] border-[#C5A059] text-[#F3E7D3]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

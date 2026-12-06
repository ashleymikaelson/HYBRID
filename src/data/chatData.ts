/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChatMessage, ArchivedConversation } from '../types.ts';

export const DEFAULT_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-klaus-init',
    sender: 'niklaus',
    text: 'Hello, love. I am Klaus Mikaelson. I am the Hybrid. You wanna know a secret? I can’t be killed.',
    timestamp: 'Just now',
  },
];

const CHAT_STORAGE_KEY = 'hybrid_chat_messages';
const ARCHIVED_CHATS_STORAGE_KEY = 'hybrid_archived_chat_conversations';
const SAFETY_FILTER_KEY = 'hybrid_safety_filter';
const REPLY_LENGTH_KEY = 'hybrid_reply_length';

export function loadChatHistory(): ChatMessage[] {
  try {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Clean up unwanted initial "Nice to meet you..." message and orphan seed reply
        const cleaned = parsed.filter((m: ChatMessage) => {
          if (!m || !m.text) return false;
          if (m.id === 'msg-user-init') return false;
          if (m.text.includes('Nice to meet you, Klaus')) return false;
          if (m.id === 'msg-klaus-reply' && m.text.includes('Curiosity is a dangerous game')) return false;
          return true;
        });

        if (cleaned.length > 0) {
          // If items were cleaned, update localStorage permanently
          if (cleaned.length !== parsed.length) {
            saveChatHistory(cleaned);
          }
          return cleaned;
        }
      }
    }
  } catch (err) {
    console.error('Failed to load chat history from storage', err);
  }
  return DEFAULT_CHAT_MESSAGES;
}

export function saveChatHistory(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
  } catch (err) {
    console.error('Failed to save chat history to storage', err);
  }
}

export function clearChatHistory(): void {
  try {
    localStorage.removeItem(CHAT_STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear chat history', err);
  }
}

/**
 * Archived Chat Conversations
 */
export function loadArchivedChats(): ArchivedConversation[] {
  try {
    const saved = localStorage.getItem(ARCHIVED_CHATS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to load archived chats from storage', err);
  }
  return [];
}

export function saveArchivedChats(chats: ArchivedConversation[]): void {
  try {
    localStorage.setItem(ARCHIVED_CHATS_STORAGE_KEY, JSON.stringify(chats));
  } catch (err) {
    console.error('Failed to save archived chats to storage', err);
  }
}

export function archiveCurrentChat(messages: ChatMessage[]): ArchivedConversation | null {
  if (!messages || messages.length === 0) return null;

  // Derive an automatic conversation title from the first meaningful user message
  const firstUserMsg = messages.find((m) => m.sender === 'user' && m.text.trim());
  let title = 'Conversation with Niklaus';
  if (firstUserMsg && firstUserMsg.text.trim()) {
    const clean = firstUserMsg.text.trim().replace(/\s+/g, ' ');
    title = clean.length > 38 ? `${clean.substring(0, 38)}...` : clean;
  } else if (messages.length > 1) {
    const secondMsg = messages[1];
    const clean = secondMsg.text.trim().replace(/\s+/g, ' ');
    title = clean.length > 38 ? `${clean.substring(0, 38)}...` : clean;
  }

  const now = new Date();
  const formattedDate =
    now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }) +
    ' • ' +
    now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const archived: ArchivedConversation = {
    id: `archived-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    title,
    createdAt: formattedDate,
    updatedAt: formattedDate,
    messages: [...messages],
    messageCount: messages.length,
  };

  const existing = loadArchivedChats();
  const updated = [archived, ...existing];
  saveArchivedChats(updated);
  return archived;
}

export function deleteArchivedChat(id: string): ArchivedConversation[] {
  const existing = loadArchivedChats();
  const filtered = existing.filter((c) => c.id !== id);
  saveArchivedChats(filtered);
  return filtered;
}

/**
 * Safety Filter Preference (Default: OFF / false)
 */
export function loadSafetyFilter(): boolean {
  try {
    const val = localStorage.getItem(SAFETY_FILTER_KEY);
    return val === 'true';
  } catch {
    return false;
  }
}

export function saveSafetyFilter(enabled: boolean): void {
  try {
    localStorage.setItem(SAFETY_FILTER_KEY, String(enabled));
  } catch (err) {
    console.error('Failed to save safety filter preference', err);
  }
}

/**
 * Reply Length Preference (Default: 150 words)
 */
export function loadReplyLength(): number {
  try {
    const val = localStorage.getItem(REPLY_LENGTH_KEY);
    if (val) {
      const parsed = parseInt(val, 10);
      if (!isNaN(parsed) && [75, 150, 250, 350].includes(parsed)) {
        return parsed;
      }
    }
  } catch {}
  return 150;
}

export function saveReplyLength(words: number): void {
  try {
    localStorage.setItem(REPLY_LENGTH_KEY, String(words));
  } catch (err) {
    console.error('Failed to save reply length preference', err);
  }
}

export const IN_CHARACTER_RESPONSES = [
  '“There is a beauty in chaos, wouldn’t you agree? Order is so dreadfully predictable.”',
  '“I have walked this earth for a millennium. Kingdoms crumble, lovers betray, but family... family is ruthless devotion.”',
  '“Do not mistake my patience for weakness, love. I simply choose my moments with surgical precision.”',
  '“You carry yourself with a curious blend of courage and insolence. Frankly, I find it rather refreshing.”',
  '“New Orleans belongs to those with the spine to claim it. And right now, you are standing in my court.”',
  '“I painted the walls of my compound with the ashes of my enemies. Yet beside you, the room feels surprisingly quiet.”',
  '“Trust is a coin easily counterfeit in these streets. But perhaps... just perhaps... you are an exception.”',
  '“If anyone dares bring harm your way, they will discover very quickly what happens when they provoke the Original Hybrid.”',
  '“Pour another glass of bourbon. The night is young, and I am in no hurry to return to bloodshed.”',
  '“You speak with conviction. That will either keep you alive in my quarter, or make you my favorite sparring partner.”',
];

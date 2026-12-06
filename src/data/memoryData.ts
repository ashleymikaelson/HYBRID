/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PinnedMessage, MemoryVaultItem } from '../types.ts';

export const DEFAULT_PINNED_MESSAGES: PinnedMessage[] = [
  {
    id: 'pin-1',
    author: 'NIKLAUS',
    quote: 'You have an extraordinary capacity for seeing through the monsters men pretend to be, love.',
    source: 'From Chat',
    date: 'September 3, 2026',
    chatSnippet:
      'Elena: Do you ever get tired of everyone being afraid of you?\nNiklaus: Fear is a remarkably efficient governor. But with you... you have an extraordinary capacity for seeing through the monsters men pretend to be, love.',
  },
  {
    id: 'pin-2',
    author: 'NIKLAUS',
    quote: 'A thousand years of war taught me how to win. You are the only person who ever asked if I wanted the crown.',
    source: 'From Chat',
    date: 'September 1, 2026',
    chatSnippet:
      'Niklaus: They gather in shadows scheming for my city.\nElena: And do you still want it? After everything it cost you?\nNiklaus: A thousand years of war taught me how to win. You are the only person who ever asked if I wanted the crown.',
  },
];

export const DEFAULT_MEMORIES: MemoryVaultItem[] = [
  {
    id: 'mem-1',
    text: 'I love rainy evenings.',
    type: 'user',
    dateAdded: 'Sep 3, 2026',
  },
  {
    id: 'mem-2',
    text: 'My favorite music is romantic music.',
    type: 'user',
    dateAdded: 'Sep 2, 2026',
  },
  {
    id: 'mem-3',
    text: "I don't like being called by my full name.",
    type: 'user',
    dateAdded: 'Aug 30, 2026',
  },
  {
    id: 'mem-4',
    text: 'I want Niklaus to remember that I love reading.',
    type: 'user',
    dateAdded: 'Aug 28, 2026',
  },
  {
    id: 'mem-5',
    text: 'Tends to study late at night with charcoal sketching beside the window.',
    type: 'conversation',
    dateAdded: 'Sep 1, 2026',
  },
  {
    id: 'mem-6',
    text: 'Preferred quiet tea over Bourbon Street festivities when the quarter grows restless.',
    type: 'conversation',
    dateAdded: 'Aug 29, 2026',
  },
];

const PINNED_STORAGE_KEY = 'hybrid_pinned_messages';
const MEMORY_STORAGE_KEY = 'hybrid_memories';

export function loadPinnedMessages(): PinnedMessage[] {
  try {
    const saved = localStorage.getItem(PINNED_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load pinned messages', e);
  }
  return DEFAULT_PINNED_MESSAGES;
}

export function savePinnedMessages(messages: PinnedMessage[]): void {
  try {
    localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(messages));
  } catch (e) {
    console.error('Failed to save pinned messages', e);
  }
}

export function loadMemories(): MemoryVaultItem[] {
  try {
    const saved = localStorage.getItem(MEMORY_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load memories', e);
  }
  return DEFAULT_MEMORIES;
}

export function saveMemories(memories: MemoryVaultItem[]): void {
  try {
    localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(memories));
  } catch (e) {
    console.error('Failed to save memories', e);
  }
}

export function resetNiklausMemories(): void {
  try {
    // Clear custom memories and restore empty/clean slate
    localStorage.removeItem(MEMORY_STORAGE_KEY);
    localStorage.removeItem(PINNED_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to reset memories', e);
  }
}

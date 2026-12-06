/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PresenceConfig, MemoryItem, ChatMessage } from '../types.ts';

export const PRESENCE_CONFIGS: Record<string, PresenceConfig> = {
  first_visit: {
    id: 'first_visit',
    label: 'First Visit',
    quote: '“Niklaus is waiting for you... He is an impatient man, indeed.”',
  },
  returning_soon: {
    id: 'returning_soon',
    label: 'Returning Soon',
    quote: '“Back already? How delightful.”',
  },
  long_absence: {
    id: 'long_absence',
    label: 'Long Absence',
    quote: '“You\'ve been away rather longer than I\'d prefer, love.”',
  },
  emotional_conversation: {
    id: 'emotional_conversation',
    label: 'After Emotional Conversation',
    quote: '“I haven\'t forgotten our last conversation.”',
  },
  unfinished_conversation: {
    id: 'unfinished_conversation',
    label: 'Unfinished Conversation',
    quote: '“We aren\'t finished, were we?”',
  },
  frequent_user: {
    id: 'frequent_user',
    label: 'Frequent User',
    quote: '“I was wondering when you\'d return, love.”',
  },
  late_night: {
    id: 'late_night',
    label: 'Late Night',
    quote: '“Still awake? Excellent.”',
  },
};

export const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    date: 'Autumn in the French Quarter',
    title: 'The Balcony on Royal Street',
    excerpt:
      'You stood beside him as rain washed over the cobblestones. He didn\'t speak of conquest for once—only of the silence he had sought across a thousand years.',
    category: 'Observation',
  },
  {
    id: 'mem-2',
    date: 'Midnight at the Abattoir',
    title: 'A Toast of Vintage Bourbon',
    excerpt:
      '“Trust is a coin easily counterfeit,” he told you, raising his glass with that quiet smirk. Yet he handed you the key to the courtyard anyway.',
    category: 'Conversation',
  },
  {
    id: 'mem-3',
    date: 'The Night of the Blood Moon',
    title: 'The Blood-Oath Promise',
    excerpt:
      '“Anyone who threatens you answers directly to the King of New Orleans.” His gaze was unwavering, cold as winter iron, yet fierce with loyalty.',
    category: 'Promise',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'niklaus',
    text: 'Come in. Pour yourself a glass if you fancy—1914 bourbon, top shelf. Tell me, what brings you to my quarters at this hour?',
    timestamp: 'Just now',
  },
];

export const NIKLAUS_RESPONSES = [
  '“There is a beauty in chaos, wouldn’t you agree? Order is so dreadfully predictable.”',
  '“I have walked this earth for a millennium. Kingdoms crumble, lovers betray, but family... family is ruthless devotion.”',
  '“Do not mistake my patience for weakness, love. I simply choose my moments with surgical precision.”',
  '“You carry yourself with a curious blend of courage and insolence. Frankly, I find it rather refreshing.”',
  '“New Orleans belongs to those with the spine to claim it. And right now, you are standing in my presence.”',
];

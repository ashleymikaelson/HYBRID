/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppScreen =
  | 'screen01_splash'
  | 'screen02_home'
  | 'screen03_account'
  | 'screen04_memory'
  | 'screen05_settings'
  | 'screen06_pro'
  | 'screen07_shop'
  | 'screen08_chat'
  | 'screen08_talk';

export type NiklausVoiceStatus = 'idle' | 'listening' | 'processing' | 'speaking';

export type NiklausEmotion =
  | 'amused'
  | 'curious'
  | 'annoyed'
  | 'serious'
  | 'protective'
  | 'playful'
  | 'surprised';

export type LanguageCode = 'en' | 'fr' | 'es' | 'de' | 'it' | 'hi' | 'no';

export type FontSizeOption = 'Small' | 'Default' | 'Large' | 'Extra Large';
export type AppearanceMode = 'light' | 'dark';

export interface AppSettings {
  fontSize: FontSizeOption;
  appearance: AppearanceMode;
  language: string;
  isPro: boolean;
}

export interface UserProfile {
  avatarUrl: string | null;
  name: string;
  email: string;
  phone: string;
  dob: string;
  aboutYou: string;
  nicknames: string[];
}

export interface PinnedMessage {
  id: string;
  author: 'NIKLAUS';
  quote: string;
  source: string;
  date: string;
  chatSnippet?: string;
}

export type MemoryType = 'user' | 'conversation';

export interface MemoryVaultItem {
  id: string;
  text: string;
  type: MemoryType;
  dateAdded: string;
}

export type PresenceSituation =
  | 'first_visit'
  | 'returning_soon'
  | 'long_absence'
  | 'emotional_conversation'
  | 'unfinished_conversation'
  | 'frequent_user'
  | 'late_night';

export interface PresenceConfig {
  id: PresenceSituation;
  label: string;
  quote: string;
}

export type ActiveModal = 'account' | 'talk' | 'chat' | 'memory' | 'settings' | 'shop' | null;

export interface MemoryItem {
  id: string;
  date: string;
  title: string;
  excerpt: string;
  category: 'Conversation' | 'Observation' | 'Promise';
}

export interface ChatMessage {
  id: string;
  sender: 'niklaus' | 'user';
  text: string;
  timestamp: string;
}

export interface ArchivedConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt?: string;
  messages: ChatMessage[];
  messageCount: number;
}

export interface SplashScreenProps {
  /**
   * Callback invoked when the splash animation sequence completes
   * and the smoky transition to the next screen initiates.
   */
  onComplete: () => void;
  /**
   * Optional custom duration in milliseconds before initiating
   * the exit transition (defaults to 5400ms).
   */
  displayDurationMs?: number;
}

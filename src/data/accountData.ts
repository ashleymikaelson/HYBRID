/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile } from '../types.ts';

export const DEFAULT_PROFILE: UserProfile = {
  avatarUrl: null,
  name: '',
  email: '',
  phone: '',
  dob: '',
  aboutYou: '',
  nicknames: ['Love', 'Darling', 'Trouble'],
};

const STORAGE_KEY = 'hybrid_user_profile';

export function loadUserProfile(): UserProfile {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    }
  } catch (err) {
    console.error('Failed to load user profile from storage', err);
  }
  return DEFAULT_PROFILE;
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save user profile to storage', err);
  }
}

export function clearUserProfile(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('hybrid_visit_count');
    localStorage.removeItem('hybrid_last_visit_time');
  } catch (err) {
    console.error('Failed to clear user profile', err);
  }
}

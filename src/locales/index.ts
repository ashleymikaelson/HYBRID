/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LanguageCode } from '../types.ts';
import { en, TranslationSchema } from './en.ts';
import { fr } from './fr.ts';
import { es } from './es.ts';
import { de } from './de.ts';
import { it } from './it.ts';
import { hi } from './hi.ts';
import { no } from './no.ts';

export const TRANSLATIONS: Record<LanguageCode, TranslationSchema> = {
  en,
  fr,
  es,
  de,
  it,
  hi,
  no,
};

export const LANGUAGE_NAME_TO_CODE: Record<string, LanguageCode> = {
  en: 'en',
  english: 'en',
  fr: 'fr',
  français: 'fr',
  french: 'fr',
  es: 'es',
  español: 'es',
  spanish: 'es',
  de: 'de',
  deutsch: 'de',
  german: 'de',
  it: 'it',
  italiano: 'it',
  italian: 'it',
  hi: 'hi',
  हिन्दी: 'hi',
  hindi: 'hi',
  no: 'no',
  norsk: 'no',
  norwegian: 'no',
};

export function normalizeLanguageCode(lang: string | undefined | null): LanguageCode {
  if (!lang) return 'en';
  const clean = lang.trim().toLowerCase();
  return LANGUAGE_NAME_TO_CODE[clean] || (clean.slice(0, 2) as LanguageCode) || 'en';
}

export type { TranslationSchema };

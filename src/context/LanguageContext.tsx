/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useMemo, useCallback } from 'react';
import { LanguageCode } from '../types.ts';
import { TRANSLATIONS, normalizeLanguageCode, TranslationSchema } from '../locales/index.ts';
import { AVAILABLE_LANGUAGES, LanguageItem } from '../data/settingsData.ts';

interface LanguageContextValue {
  language: LanguageCode;
  t: TranslationSchema;
  setLanguage: (lang: string | LanguageCode) => void;
  availableLanguages: LanguageItem[];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

interface LanguageProviderProps {
  currentLanguage: string;
  onLanguageChange: (lang: LanguageCode) => void;
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  currentLanguage,
  onLanguageChange,
  children,
}) => {
  const languageCode = useMemo<LanguageCode>(() => {
    return normalizeLanguageCode(currentLanguage);
  }, [currentLanguage]);

  const t = useMemo<TranslationSchema>(() => {
    return TRANSLATIONS[languageCode] || TRANSLATIONS.en;
  }, [languageCode]);

  const handleSetLanguage = useCallback(
    (lang: string | LanguageCode) => {
      const normalized = normalizeLanguageCode(lang);
      onLanguageChange(normalized);
    },
    [onLanguageChange]
  );

  const value = useMemo(
    () => ({
      language: languageCode,
      t,
      setLanguage: handleSetLanguage,
      availableLanguages: AVAILABLE_LANGUAGES,
    }),
    [languageCode, t, handleSetLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

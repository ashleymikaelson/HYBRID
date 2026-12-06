/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useMemo, useCallback } from 'react';
import { AppearanceMode } from '../types.ts';

interface ThemeContextValue {
  appearance: AppearanceMode;
  isLight: boolean;
  setAppearance: (mode: AppearanceMode) => void;
  toggleAppearance: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  appearance: AppearanceMode;
  onAppearanceChange: (mode: AppearanceMode) => void;
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  appearance,
  onAppearanceChange,
  children,
}) => {
  const isLight = appearance === 'light';

  // Synchronize theme attributes and classes on document root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', appearance);
    if (isLight) {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
  }, [appearance, isLight]);

  const setAppearance = useCallback(
    (mode: AppearanceMode) => {
      onAppearanceChange(mode);
    },
    [onAppearanceChange]
  );

  const toggleAppearance = useCallback(() => {
    onAppearanceChange(isLight ? 'dark' : 'light');
  }, [isLight, onAppearanceChange]);

  const value = useMemo(
    () => ({
      appearance,
      isLight,
      setAppearance,
      toggleAppearance,
    }),
    [appearance, isLight, setAppearance, toggleAppearance]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

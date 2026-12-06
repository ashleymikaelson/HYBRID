/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { AppScreen, FontSizeOption } from './types.ts';
import { HybridSplashScreen } from './components/HybridSplashScreen.tsx';
import { MainScreen } from './components/MainScreen.tsx';
import { AccountScreen } from './components/AccountScreen.tsx';
import { MemoryScreen } from './components/MemoryScreen.tsx';
import { SettingsScreen } from './components/SettingsScreen.tsx';
import { HybridProScreen } from './components/HybridProScreen.tsx';
import { ShopScreen } from './components/ShopScreen.tsx';
import { ChatScreen } from './components/ChatScreen.tsx';
import { TalkScreen } from './components/TalkScreen.tsx';
import { loadSettings, saveSettings } from './data/settingsData.ts';
import { AppSettings } from './types.ts';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { BloodProvider } from './context/BloodContext.tsx';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('screen01_splash');
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('screen02_home');
  const [splashKey, setSplashKey] = useState<number>(1);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  const handleUpdateSettings = (newSettings: AppSettings | ((prev: AppSettings) => AppSettings)) => {
    setSettings((prev) => {
      const updated = typeof newSettings === 'function' ? newSettings(prev) : newSettings;
      saveSettings(updated);
      return updated;
    });
  };

  const handleNavigateToPro = (fromScreen: AppScreen = 'screen02_home') => {
    setPreviousScreen(fromScreen);
    setCurrentScreen('screen06_pro');
  };

  const handleSplashComplete = () => {
    setCurrentScreen('screen02_home');
  };

  const handleReplaySplash = () => {
    setSplashKey((prev) => prev + 1);
    setCurrentScreen('screen01_splash');
  };

  const handleSignOut = () => {
    setSplashKey((prev) => prev + 1);
    setCurrentScreen('screen01_splash');
  };

  const handleAccountDeleted = () => {
    setSplashKey((prev) => prev + 1);
    setCurrentScreen('screen01_splash');
  };

  // Centralized font scale synchronization across the entire application
  useEffect(() => {
    const scaleMap: Record<FontSizeOption, string> = {
      Small: '14px',
      Default: '16px',
      Large: '17.6px',
      'Extra Large': '19.2px',
    };
    const rootFontSize = scaleMap[settings.fontSize] || '16px';
    document.documentElement.style.fontSize = rootFontSize;
    document.documentElement.setAttribute('data-font-size', settings.fontSize);
  }, [settings.fontSize]);

  return (
    <ThemeProvider
      appearance={settings.appearance}
      onAppearanceChange={(newMode) => {
        handleUpdateSettings((prev) => ({ ...prev, appearance: newMode }));
      }}
    >
      <LanguageProvider
        currentLanguage={settings.language}
        onLanguageChange={(newLang) => {
          handleUpdateSettings((prev) => ({ ...prev, language: newLang }));
        }}
      >
        <BloodProvider>
          <main
            id="app-root"
            data-font-size={settings.fontSize}
            data-theme={settings.appearance}
            className={`w-screen h-screen overflow-hidden font-['Cormorant_Garamond',serif] transition-colors duration-500 ${
              settings.appearance === 'light' ? 'bg-[#F4EFE6] text-[#291319]' : 'bg-[#0c0204] text-[#E6D5B8]'
            }`}
          >
            <AnimatePresence mode="wait">
              {currentScreen === 'screen01_splash' && (
                <HybridSplashScreen
                  key={`splash-${splashKey}`}
                  onComplete={handleSplashComplete}
                  displayDurationMs={5200}
                />
              )}
              {currentScreen === 'screen02_home' && (
                <MainScreen
                  key="main-screen"
                  onReplaySplash={handleReplaySplash}
                  onNavigateToAccount={() => setCurrentScreen('screen03_account')}
                  onNavigateToMemory={() => setCurrentScreen('screen04_memory')}
                  onNavigateToSettings={() => setCurrentScreen('screen05_settings')}
                  onNavigateToPro={() => handleNavigateToPro('screen02_home')}
                  onNavigateToShop={() => setCurrentScreen('screen07_shop')}
                  onNavigateToChat={() => setCurrentScreen('screen08_chat')}
                  onNavigateToTalk={() => setCurrentScreen('screen08_talk')}
                />
              )}
              {currentScreen === 'screen03_account' && (
                <AccountScreen
                  key="account-screen"
                  onBack={() => setCurrentScreen('screen02_home')}
                  onSignOut={handleSignOut}
                  onAccountDeleted={handleAccountDeleted}
                  onNavigateToPro={() => handleNavigateToPro('screen03_account')}
                />
              )}
              {currentScreen === 'screen04_memory' && (
                <MemoryScreen
                  key="memory-screen"
                  onBack={() => setCurrentScreen('screen02_home')}
                  onNavigateToChat={() => setCurrentScreen('screen08_chat')}
                />
              )}
              {currentScreen === 'screen05_settings' && (
                <SettingsScreen
                  key="settings-screen"
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onBack={() => setCurrentScreen('screen02_home')}
                  onNavigateToPro={() => handleNavigateToPro('screen05_settings')}
                />
              )}
              {currentScreen === 'screen06_pro' && (
                <HybridProScreen
                  key="pro-screen"
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onBack={() => setCurrentScreen(previousScreen || 'screen02_home')}
                />
              )}
              {currentScreen === 'screen07_shop' && (
                <ShopScreen
                  key="shop-screen"
                  onBack={() => setCurrentScreen('screen02_home')}
                />
              )}
              {currentScreen === 'screen08_chat' && (
                <ChatScreen
                  key="chat-screen"
                  onBack={() => setCurrentScreen('screen02_home')}
                  onNavigateToMemory={() => setCurrentScreen('screen04_memory')}
                  onNavigateToShop={() => setCurrentScreen('screen07_shop')}
                  onNavigateToAccount={() => setCurrentScreen('screen03_account')}
                  onNavigateToPro={() => handleNavigateToPro('screen08_chat')}
                />
              )}
              {currentScreen === 'screen08_talk' && (
                <TalkScreen
                  key="talk-screen"
                  onBack={() => setCurrentScreen('screen02_home')}
                  onNavigateToShop={() => setCurrentScreen('screen07_shop')}
                  settings={settings}
                />
              )}
            </AnimatePresence>
          </main>
        </BloodProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

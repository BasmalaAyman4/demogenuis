'use client';

import { styleAttributes, styleVariables } from '@/components/shared/builders/styleProfile.mjs';
import '@/components/shared/builders/gs-visual-profile.css';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  contrastText,
  defaultAppearance,
  type AppearanceConfig,
  type ColorPalette,
} from '@/lib/page-builder-helpers';

interface StoreThemeContextValue {
  appearance: AppearanceConfig;
  mode: 'light' | 'dark';
  palette: ColorPalette;
  onAccent: '#000000' | '#ffffff';
  toggleMode: () => void;
  setMode: (mode: 'light' | 'dark') => void;
}

const STORAGE_KEY = 'storefront-color-mode';

const StoreThemeContext = createContext<StoreThemeContextValue>({
  appearance: defaultAppearance(),
  mode: 'light',
  palette: defaultAppearance().palettes.light,
  onAccent: '#ffffff',
  toggleMode: () => {},
  setMode: () => {},
});

export function useStoreTheme() {
  return useContext(StoreThemeContext);
}

interface StoreThemeProviderProps {
  appearance: AppearanceConfig;
  children: React.ReactNode;
}

export function StoreThemeProvider({ appearance, children }: StoreThemeProviderProps) {
  const [chosenMode, setChosenMode] = useState<'light' | 'dark' | null>(null);

  useEffect(() => {
    if (appearance.mode !== 'both') return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        setChosenMode(saved);
      }
    } catch {
      // Ignore storage failures
    }
  }, [appearance.mode]);

  const mode: 'light' | 'dark' =
    appearance.mode === 'both'
      ? chosenMode ?? appearance.defaultMode
      : appearance.mode;

  const setMode = (next: 'light' | 'dark') => {
    setChosenMode(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  };

  const toggleMode = () => {
    setMode(mode === 'light' ? 'dark' : 'light');
  };

  const palette = appearance.palettes[mode] || appearance.palettes.light;
  const onAccent = useMemo(() => contrastText(palette.primary), [palette.primary]);

  const value = useMemo<StoreThemeContextValue>(
    () => ({
      appearance,
      mode,
      palette,
      onAccent,
      toggleMode,
      setMode,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [appearance, mode, palette, onAccent]
  );

  const cssVars: React.CSSProperties & Record<`--${string}`, string | undefined> = {
    ...styleVariables(appearance.styleProfile),
    '--accent': palette.primary,
    '--site-primary': palette.primary,
    '--site-secondary': palette.secondary,
    '--site-bg': palette.background,
    '--site-text': palette.text,
    '--site-mist': `color-mix(in srgb, ${palette.secondary} 16%, ${palette.background})`,
    '--on-accent': onAccent,
    backgroundColor: (appearance.usePaletteEverywhere || appearance.styleProfile) ? palette.background : undefined,
    color: (appearance.usePaletteEverywhere || appearance.styleProfile) ? palette.text : undefined,
  };

  return (
    <StoreThemeContext.Provider value={value}>
      <div
        {...styleAttributes(appearance.styleProfile)}
        data-color-mode={mode}
        style={cssVars}
        className="min-h-screen flex flex-col transition-colors duration-200"
      >
        {children}
      </div>
    </StoreThemeContext.Provider>
  );
}

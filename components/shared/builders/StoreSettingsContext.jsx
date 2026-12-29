'use client';

import { createContext, useContext, useMemo } from 'react';
import { normalizeStoreSettings } from './storeSettings.mjs';

const Context = createContext({ ...normalizeStoreSettings(), locale: 'en' });

/** @param {{settings?: ReturnType<typeof normalizeStoreSettings>, locale?: string, children: import('react').ReactNode}} props */
export function StoreSettingsProvider({ settings, locale = 'en', children }) {
  const value = useMemo(() => ({ ...normalizeStoreSettings(settings), locale }), [settings, locale]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStoreSettings() {
  return useContext(Context);
}

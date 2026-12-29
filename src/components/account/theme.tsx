'use client';

import React, { createContext, useCallback, useContext, useLayoutEffect, useState } from 'react';
import { ACCOUNT_THEME_KEY, isAccountTheme, type AccountTheme } from './theme-boot';
import { saveThemeAction } from '@/lib/account-actions';

export type { AccountTheme } from './theme-boot';
export { ACCOUNT_THEME_KEY, ACCOUNT_THEME_BOOT, isAccountTheme } from './theme-boot';

export const ACCOUNT_THEMES: { id: AccountTheme; label: string }[] = [
  { id: 'frosted', label: 'Frosted Glass' },
  { id: 'solid', label: 'Solid' },
];

export function readAccountTheme(): AccountTheme {
  try {
    const v = localStorage.getItem(ACCOUNT_THEME_KEY);
    if (isAccountTheme(v)) return v;
  } catch { /* private mode */ }
  return 'frosted';
}

export function writeAccountTheme(theme: AccountTheme) {
  try { localStorage.setItem(ACCOUNT_THEME_KEY, theme); } catch { /* private mode */ }
}

export function applyAccountTheme(theme: AccountTheme | null) {
  if (typeof document === 'undefined') return;
  const site = document.querySelector('.ah-site');
  if (!theme) {
    document.documentElement.removeAttribute('data-cd-theme');
    document.body?.removeAttribute('data-cd-theme');
    site?.removeAttribute('data-cd-theme');
    return;
  }
  document.documentElement.setAttribute('data-cd-theme', theme);
  document.body?.setAttribute('data-cd-theme', theme);
  site?.setAttribute('data-cd-theme', theme);
}

type Ctx = { theme: AccountTheme; setTheme: (t: AccountTheme) => void };
const AccountThemeContext = createContext<Ctx>({ theme: 'frosted', setTheme: () => {} });

export const useAccountTheme = () => useContext(AccountThemeContext);

export const AccountThemeProvider: React.FC<{ savedTheme?: AccountTheme | null; children: React.ReactNode }> = ({ savedTheme, children }) => {
  const [theme, setThemeState] = useState<AccountTheme>(() => (isAccountTheme(savedTheme) ? savedTheme : 'frosted'));

  useLayoutEffect(() => {
    let t: AccountTheme = 'frosted';
    if (isAccountTheme(savedTheme)) {
      t = savedTheme;
      writeAccountTheme(t);
    } else {
      t = readAccountTheme();
      if (t !== 'frosted') void saveThemeAction(t);
    }
    setThemeState(t);
    applyAccountTheme(t);
    return () => applyAccountTheme(null);
  }, [savedTheme]);

  const setTheme = useCallback((t: AccountTheme) => {
    setThemeState(t);
    writeAccountTheme(t);
    applyAccountTheme(t);
    void saveThemeAction(t);
  }, []);

  return (
    <AccountThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </AccountThemeContext.Provider>
  );
};

export const ThemeSwitch: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const { theme, setTheme } = useAccountTheme();
  return (
    <div className={`cd-seg${compact ? ' is-compact' : ''}`} role="radiogroup" aria-label="Appearance">
      {ACCOUNT_THEMES.map((t) => {
        const on = theme === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            className={on ? 'is-on' : ''}
            onClick={() => setTheme(t.id)}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
};

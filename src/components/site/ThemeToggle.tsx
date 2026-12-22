'use client';

/** Dark / cream theme switch. The choice lives in localStorage ('ah-theme'); the inline
 *  script in the root layout applies it before first paint, so there is no flash. */
import React, { useEffect, useState } from 'react';

type Theme = 'dark' | 'cream';
import { THEME_KEY } from './theme-boot';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [theme, setTheme] = useState<Theme>('dark');
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'cream' ? 'cream' : 'dark');
  }, []);
  const flip = () => {
    const next: Theme = theme === 'cream' ? 'dark' : 'cream';
    const root = document.documentElement;
    root.classList.add('ah-theme-fade');
    root.dataset.theme = next;
    root.classList.toggle('dark', next === 'dark');
    try { localStorage.setItem(THEME_KEY, next); } catch { /* private mode */ }
    window.dispatchEvent(new CustomEvent('ah-theme', { detail: next }));
    setTheme(next);
    window.setTimeout(() => root.classList.remove('ah-theme-fade'), 500);
  };
  const cream = theme === 'cream';
  return (
    <button
      type="button"
      className={`ah-theme-toggle ${cream ? 'is-cream' : ''} ${className}`}
      onClick={flip}
      role="switch"
      aria-checked={cream}
      aria-label={cream ? 'Switch to dark theme' : 'Switch to cream theme'}
      title={cream ? 'Dark theme' : 'Cream theme'}
    >
      <span className="ah-theme-knob" aria-hidden="true">
        <svg className="ah-theme-sun" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
        <svg className="ah-theme-moon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" /></svg>
      </span>
    </button>
  );
};

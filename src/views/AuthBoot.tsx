'use client';

import { useEffect } from 'react';

/** Auth pages: release the intro first-paint lock (the gate is not mounted here) and pause the backdrop while hidden. */
export function AuthBoot() {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('ah-intro-lock', 'ah-intro-pending');
    // pause the CSS line loops while the tab is hidden (the smoke canvas stops its own loop)
    const sync = () => html.classList.toggle('ax-hidden', document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => { document.removeEventListener('visibilitychange', sync); html.classList.remove('ax-hidden'); };
  }, []);
  return null;
}

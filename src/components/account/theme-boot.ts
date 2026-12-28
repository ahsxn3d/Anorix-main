/** Dashboard appearance. Kept free of 'use client' so the account layout can boot it before paint. */
export const ACCOUNT_THEME_KEY = 'ah-account-theme';

export type AccountTheme = 'frosted' | 'solid';

export function isAccountTheme(v: unknown): v is AccountTheme {
  return v === 'frosted' || v === 'solid';
}

/** Runs in <head> before <body> exists — only touch documentElement. */
export const ACCOUNT_THEME_BOOT =
  "try{var t=localStorage.getItem('ah-account-theme');var m=t==='solid'?'solid':'frosted';document.documentElement.setAttribute('data-cd-theme',m)}catch(e){}";

/** Dashboard appearance. Kept free of 'use client' so the account layout can boot it before paint. */
export const ACCOUNT_THEME_KEY = 'ah-account-theme';

export type AccountTheme = 'frosted' | 'solid';

export function isAccountTheme(v: unknown): v is AccountTheme {
  return v === 'frosted' || v === 'solid';
}

export const ACCOUNT_THEME_BOOT =
  "try{var t=localStorage.getItem('ah-account-theme');var m=t==='solid'?'solid':'frosted';document.body.setAttribute('data-cd-theme',m);var s=document.querySelector('.ah-site');if(s)s.setAttribute('data-cd-theme',m)}catch(e){}";

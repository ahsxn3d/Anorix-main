export const THEME_KEY = 'ah-theme';
/** inline, runs in <head> before paint */
export const THEME_BOOT = "try{var t=localStorage.getItem('ah-theme');if(t==='cream'){var r=document.documentElement;r.dataset.theme='cream';r.classList.remove('dark')}}catch(e){}";

/** paint a cover before hydration on first session load so the intro never flashes the page */
export const INTRO_BOOT = "try{if(sessionStorage.getItem('ah-intro-seen')!=='1'){var r=document.documentElement;r.classList.add('ah-intro-lock','ah-intro-pending')}}catch(e){}";

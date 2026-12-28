export const THEME_KEY = 'ah-theme';
/** inline, runs in <head> before paint */
export const THEME_BOOT = "try{var t=localStorage.getItem('ah-theme');if(t==='cream'){var r=document.documentElement;r.dataset.theme='cream';r.classList.remove('dark')}}catch(e){}";

/**
 * Paint a cover before hydration on first session load so the intro never flashes the page.
 * Skip the lock for reduced motion. Always schedule a timeout so scroll cannot stay frozen
 * if later JS or sessionStorage fails.
 */
export const INTRO_BOOT =
  "try{var r=document.documentElement;var reduce=false;try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}if(!reduce){var seen=false;try{seen=sessionStorage.getItem('ah-intro-seen')==='1'}catch(e){}if(!seen){r.classList.add('ah-intro-lock','ah-intro-pending');setTimeout(function(){r.classList.remove('ah-intro-lock','ah-intro-pending');if(document.body)document.body.style.overflow=''},8000)}}}catch(e){}";

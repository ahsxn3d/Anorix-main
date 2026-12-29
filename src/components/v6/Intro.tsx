'use client';
/**
 * Intro / loading screen: brisk multilingual greeting sequence that lands on "Welcome",
 * then reveals "How do you want to enter?" + sound/silent buttons cleanly afterward.
 */
import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { lenisInstance } from '../SmoothScroll';
import { SOUND_EVENT } from '../orb/lines';
import { unlockNoriAudio } from '../orb/audio';
import { SiteAtmosphere } from '../site/SiteAtmosphere';
import { setSiteSound, unlockSiteAudio } from '@/lib/synth-sfx';
import { sfx } from '@/lib/sfx';
import './intro-gate.css';

const FLAG = 'ah-intro-seen';
const GREETINGS: { word: string; lang: string }[] = [
  { word: 'Hello', lang: 'EN' },
  { word: 'Hola', lang: 'ES' },
  { word: 'Bonjour', lang: 'FR' },
  { word: 'Salam', lang: 'UR' },
  { word: 'Ciao', lang: 'IT' },
  { word: 'こんにちは', lang: 'JA' },
  { word: 'Namaste', lang: 'HI' },
  { word: 'Merhaba', lang: 'TR' },
  { word: 'Hallo', lang: 'DE' },
  { word: 'Welcome', lang: '' },
];

export const Intro: React.FC = () => {
  const path = usePathname() || '/';
  const [show, setShow] = useState(false);
  const [idx, setIdx] = useState(0);
  const [doneGreeting, setDoneGreeting] = useState(false);
  const [gateVisible, setGateVisible] = useState(false);
  const [draining, setDraining] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get('intro');
    let seen = false;
    try { seen = sessionStorage.getItem(FLAG) === '1'; } catch {}
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (q === '1' || q === 'wind' || q === 'water' || q === 'ice' || q === 'home-areas') {
      setShow(true);
      setIdx(0);
      setDoneGreeting(false);
      setGateVisible(false);
      if (!reduce) {
        html.classList.add('ah-intro-lock');
        html.classList.remove('ah-intro-pending');
        document.body.style.overflow = 'hidden';
        try { lenisInstance?.stop(); } catch {}
      } else {
        html.classList.remove('ah-intro-lock', 'ah-intro-pending');
      }
      return;
    }
    if (seen || path.startsWith('/account') || path.startsWith('/dev') || path.startsWith('/sign-')) {
      html.classList.remove('ah-intro-lock', 'ah-intro-pending');
      html.classList.add('ah-intro-ready');
      return;
    }
    setShow(true);
    setIdx(0);
    setDoneGreeting(false);
    setGateVisible(false);
    if (!reduce) {
      html.classList.add('ah-intro-lock');
      html.classList.remove('ah-intro-pending');
      document.body.style.overflow = 'hidden';
      try { lenisInstance?.stop(); } catch {}
    } else {
      html.classList.remove('ah-intro-lock', 'ah-intro-pending');
    }
  }, [path]);

  useEffect(() => {
    if (!show) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lastIdx = GREETINGS.length - 1;

    if (reduce) {
      setIdx(lastIdx);
      setDoneGreeting(true);
      const t = window.setTimeout(() => setGateVisible(true), 80);
      return () => window.clearTimeout(t);
    }

    let step = 0;
    let gateTimer = 0;
    const stepMs = 145;
    const interval = window.setInterval(() => {
      step += 1;
      if (step >= lastIdx) {
        setIdx(lastIdx);
        setDoneGreeting(true);
        window.clearInterval(interval);
        gateTimer = window.setTimeout(() => setGateVisible(true), 160);
      } else {
        setIdx(step);
      }
    }, stepMs);

    return () => {
      window.clearInterval(interval);
      if (gateTimer) window.clearTimeout(gateTimer);
    };
  }, [show]);

  const choose = (withSound: boolean) => {
    if (draining) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { sessionStorage.setItem(FLAG, '1'); } catch {}
    setSiteSound(withSound);
    if (withSound) {
      unlockNoriAudio();
      unlockSiteAudio();
      if (!reduce) {
        sfx('welcome', true);
      }
    }
    window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: { on: withSound } }));
    setGateVisible(false);
    setDraining(true);

    const html = document.documentElement;
    window.setTimeout(() => {
      html.classList.remove('ah-intro-lock', 'ah-intro-pending');
      html.classList.add('ah-intro-ready');
      document.body.style.overflow = '';
      try { lenisInstance?.start(); } catch {}
      window.dispatchEvent(new CustomEvent('ah:intro-exit'));
    }, reduce ? 120 : 280);

    window.setTimeout(() => {
      setShow(false);
    }, reduce ? 260 : 760);
  };

  if (!show) return null;
  const current = GREETINGS[idx];

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Anorix"
      className={`ah-intro-root ax-greet-root ${draining ? 'is-draining' : ''}`}
    >
      <div className="ax-greet-bg">
        <SiteAtmosphere sync style={{ position: 'absolute' }} />
      </div>

      <div className="ax-greet-stage">
        <div className="ax-greet-slot" aria-live="polite">
          <span
            key={current.word}
            className={`ax-greet-word ${doneGreeting ? 'is-welcome' : 'is-fast'}`}
          >
            {current.word}
          </span>
          {current.lang ? (
            <span key={`${current.lang}-${idx}`} className="ax-greet-lang" aria-hidden="true">
              {current.lang}
            </span>
          ) : null}
        </div>

        <div
          className={`ax-greet-gate ${gateVisible ? 'is-on' : ''}`}
          aria-hidden={!gateVisible}
        >
          <div className="ax-greet-prompt">How do you want to enter?</div>
          <div className="ax-greet-actions">
            <button
              type="button"
              tabIndex={gateVisible ? 0 : -1}
              className="r3-btn r3-btn--ghost ax-greet-btn"
              aria-label="Continue with sound"
              onClick={() => choose(true)}
            >
              <span className="r3-btn-fill" aria-hidden="true" />
              <span className="r3-btn-lbl" aria-hidden="true">
                <span>Continue with sound</span>
                <span aria-hidden="true" data-dup="Continue with sound" />
              </span>
            </button>
            <button
              type="button"
              tabIndex={gateVisible ? 0 : -1}
              className="r3-btn r3-btn--ghost ax-greet-btn"
              aria-label="Continue silently"
              onClick={() => choose(false)}
            >
              <span className="r3-btn-fill" aria-hidden="true" />
              <span className="r3-btn-lbl" aria-hidden="true">
                <span>Continue silently</span>
                <span aria-hidden="true" data-dup="Continue silently" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

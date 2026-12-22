'use client';
/**
 * Nex v2: the Anorix glass orb that lives on every page.
 * - guide mode (default): takes a "seat" beside the heading of the section you're reading and hops
 *   to the next one as you scroll, with page-aware lines; follows you across routes.
 * - follow mode: trails the cursor like a pet (only glides over once you wander off, so it can be caught).
 * - stay mode: docked bottom-right.
 * Frameless: speech is floating text with a halo; its tone flips on light sections.
 * Voice lines are static mp3s (no API at runtime) and only play after an interaction, while voice is on.
 * The home tour just scrolls and talks (no spotlight or dimming).
 * Every voiced line carries an emotion (EMO) that drives his face + body animation while he says it.
 * Coming back from another tab gets a rotating reaction (TAB_BACK), at most every ~20s.
 * A playing line is never cut off by a new seat/quip: the seat waits and speaks after.
 * Captions reveal left-to-right, word by word, synced to the clip (or a timer if the clip can't play).
 * Clicking Nex cycles his skin; options live on the small dots handle (or right-click / long-press).
 * One rAF loop writes transforms straight to the DOM; React re-renders only for speech/menu/tour state.
 * A page can give him a fixed slot with [data-nori-dock] (the sign-in card): he sits there at the slot's size.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { lenisInstance } from '../SmoothScroll';
import { softNavigate } from '../site/navigate';
import { LINES, JOKES, TOUR, PAGES, SOUND_KEY, SOUND_EVENT, EMO, POOLS, lineOf, pickLine, noriTarget, type Mood } from './lines';
import { NoriBody } from './NoriBody';
import { NoriAcc, ACCS, type NoriAccId } from './NoriAcc';
import { sfx } from '@/lib/sfx';
import { DEFAULT_LOOK, LOOK_EVENT, loadLook, lookVars, saveLook, type NoriLook, type NoriMode } from './look';
import { nexPlacementNow } from './placement';
import { hookNoriMedia, noriAudioContext, unlockNoriAudio } from './audio';
import './orb.css';

type Speech = { text: string; key: number; actions?: boolean } | null;
type Tour = { i: number; paused: boolean } | null;
type Seat = { el: HTMLElement; head: HTMLElement | null; key: string; line?: string };

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* */ } },
  sget: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  sset: (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* */ } },
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
type R = { l: number; t: number; r: number; b: number };
const hit = (a: R, b: R) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

/** relative luminance of the first opaque background under a point (ignores Nex itself) */
function toneAt(x: number, y: number): 'light' | 'dark' {
  const els = document.elementsFromPoint(x, y);
  for (const el of els) {
    if ((el as HTMLElement).closest?.('.nori, .nori-spot')) continue;
    let n: Element | null = el;
    while (n && n !== document.documentElement) {
      const bg = getComputedStyle(n).backgroundColor;
      const m = bg.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const [r, g, b, a = '1'] = m[1].split(/[ ,/]+/).filter(Boolean);
        if (parseFloat(a) > 0.5) {
          const lum = (0.2126 * +r + 0.7152 * +g + 0.0722 * +b) / 255;
          return lum > 0.55 ? 'light' : 'dark';
        }
      }
      n = n.parentElement;
    }
    break;
  }
  return 'dark';
}

export const OrbBuddy: React.FC = () => {
  const router = useRouter();
  const path = usePathname() || '/';
  const onNoriPage = (path === '/nori' || path === '/nex');

  const [ready, setReady] = useState(false);
  const [min, setMin] = useState(false);
  const [voice, setVoice] = useState(true);
  const [look, setLook] = useState<NoriLook>(DEFAULT_LOOK);
  const [mood, setMoodState] = useState<Mood>('idle');
  const [talking, setTalking] = useState(false);
  const [speech, setSpeech] = useState<Speech>(null);
  // click accessory (hat -> glasses -> phone -> none); colour only changes on /nex
  const [acc, setAcc] = useState<NoriAccId>('hat'); // default: hat on (a saved choice, incl. 'none', wins)
  useEffect(() => { try { const a = localStorage.getItem('nori:acc') as NoriAccId | null; if (a && ACCS.includes(a)) setAcc(a); } catch { /* */ } }, []);
  const [panel, setPanel] = useState(false);
  const [tour, setTour] = useState<Tour>(null);
  const [compact, setCompact] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const sayRef = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const actx = useRef<AudioContext | null>(null);
  const buf = useRef<Uint8Array | null>(null);
  const seats = useRef<Seat[]>([]);

  const live = useRef({
    x: -300, y: -300, vx: 0, vy: 0, mx: -1, my: -1, lookX: -1, lookY: -1, lookUntil: 0,
    lastAct: 0, scrollKick: 0, lastScroll: 0, gestured: false, waitGesture: -1, size: 96, reduce: false, coarse: false,
    mood: 'idle' as Mood, moodTimer: 0, sayTimer: 0, tourTimer: 0, tourEl: null as HTMLElement | null,
    voice: true, mode: 'guide' as NoriMode, speed: 1, min: false, tour: null as Tour, panel: false, hiAt: 0,
    sleeping: false, ftx: -9999, fty: -9999, holdSay: false, seat: -1, seatAt: 0, scrollAt: 0, said: new Set<string>(),
    menuOpen: false, docked: false, pending: -1, glx: 0, gly: 0, lastTalk: 0, quips: 0, hops: 0, seatSide: 'r', sayCx: 0, sayCy: 0, media: [] as HTMLElement[], hopFrom: 0, tone: 'dark', path: '/', speaking: false, avoid: null as R | null,
  });
  const L0 = live.current;
  L0.voice = voice; L0.mode = look.mode; L0.speed = look.speed; L0.min = min || onNoriPage;
  L0.tour = tour; L0.panel = panel; L0.holdSay = !!speech?.actions; L0.path = path;

  const setMood = useCallback((m: Mood, ms = 0) => {
    const L = live.current;
    window.clearTimeout(L.moodTimer);
    L.mood = m; setMoodState(m);
    if (ms) L.moodTimer = window.setTimeout(() => { L.mood = 'idle'; setMoodState('idle'); }, ms);
  }, []);

  const stopAudio = useCallback(() => {
    const a = audio.current;
    if (a) { a.onended = null; a.onloadedmetadata = null; a.pause(); }
    live.current.speaking = false;
    setTalking(false);
  }, []);

  const timings = useRef(new Map<string, { d?: number; w?: number[][] } | null>());
  const resumeSeat = useRef<((i: number) => void) | null>(null);
  const revealTok = useRef(0);
  const loadTiming = useCallback((id: string) => {
    const c = timings.current;
    if (c.has(id)) return Promise.resolve(c.get(id) ?? null);
    return fetch(`/orb/voice/${id}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const t = j && typeof j === 'object'
          ? { d: Number(j.d) || undefined, w: Array.isArray(j.w) ? (j.w as number[][]) : undefined }
          : null;
        c.set(id, t);
        return t;
      })
      .catch(() => { c.set(id, null); return null; });
  }, []);

  const startReveal = useCallback((id: string, getT: () => number, duration: number, active: () => boolean) => {
    const tok = ++revealTok.current;
    let tries = 0;
    const run = (T: number[][] | null) => {
      if (revealTok.current !== tok) return;
      const box = sayRef.current?.querySelector<HTMLElement>('.nori-words:not(.nori-menu)');
      if (!box) { if (tries++ < 20) requestAnimationFrame(() => run(T)); return; }
      const spans = Array.from(box.querySelectorAll<HTMLElement>('p span'));
      if (!spans.length) return;
      box.dataset.k = '1';
      let last = -2;
      const tick = () => {
        if (revealTok.current !== tok || !box.isConnected) return;
        if (!active()) {
          spans.forEach((sp) => { sp.classList.add('is-said'); sp.classList.remove('is-now'); });
          return;
        }
        const ct = getT();
        const d = duration > 0 ? duration : 3;
        let i: number;
        if (T && T.length === spans.length) {
          i = -1;
          for (let k = 0; k < T.length; k++) { if (ct >= T[k][0] - 0.04) i = k; else break; }
        } else {
          i = Math.min(spans.length - 1, Math.floor((ct / d) * spans.length));
        }
        if (i !== last) {
          last = i;
          spans.forEach((sp, k) => { sp.classList.toggle('is-said', k < i); sp.classList.toggle('is-now', k === i); });
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    void loadTiming(id).then((t) => run(t?.w ?? null));
  }, [loadTiming]);

  /**
   * Speak a line. Text always shows, left-to-right, even if the clip fails.
   * Audio is queued so lines never overlap or get dropped; autoplay rejections retry on the next gesture.
   */
  const sayTok = useRef(0);
  const queue = useRef<{ id: string; opts: { hold?: number; actions?: boolean }; resolve: () => void }[]>([]);
  const busy = useRef(false);
  const retryPlay = useRef<(() => void) | null>(null);

  const speakOne = useCallback((id: string, opts: { hold?: number; actions?: boolean } = {}) => {
    const L = live.current;
    const line = LINES[id];
    const tok = ++sayTok.current;
    window.clearTimeout(L.sayTimer);
    stopAudio();
    retryPlay.current = null;
    L.lastTalk = performance.now();
    const emo = EMO[id];
    const fallback = opts.hold ?? clamp(line.length * 62, 2200, 7000);
    return new Promise<void>((resolve) => {
      let finished = false;
      const done = (extra: number) => {
        if (finished) return; finished = true;
        L.speaking = false;
        setTalking(false);
        L.sayTimer = window.setTimeout(() => {
          if (sayTok.current === tok) sayRef.current?.querySelector('.nori-words:not(.nori-menu)')?.classList.add('is-out');
          L.sayTimer = window.setTimeout(() => {
            if (sayTok.current === tok) setSpeech(null);
            if (emo && L.mood === emo) { L.mood = 'idle'; setMoodState('idle'); }
            resolve();
          }, 260);
        }, extra);
      };
      const show = () => {
        setSpeech({ text: line, key: Date.now(), actions: opts.actions });
        if (emo) { window.clearTimeout(L.moodTimer); L.mood = emo; setMoodState(emo); }
      };
      if (L.min) { resolve(); return; }
      show();

      const revealFor = (secs: number, getT?: () => number, active?: () => boolean) => {
        const t0 = performance.now();
        startReveal(id, getT || (() => (performance.now() - t0) / 1000), secs, active || (() => sayTok.current === tok && !finished));
      };

      if (!L.voice) {
        void loadTiming(id).then((t) => {
          const secs = t?.d || fallback / 1000;
          revealFor(secs);
          done(secs * 1000);
        });
        return;
      }

      let a = audio.current;
      if (!a) { a = new Audio(); a.preload = 'auto'; audio.current = a; }
      try {
        const hooked = hookNoriMedia(a);
        if (hooked) {
          actx.current = noriAudioContext();
          analyser.current = hooked.analyser;
          buf.current = hooked.buf;
        } else if (noriAudioContext()?.state === 'suspended') {
          void noriAudioContext()!.resume();
        }
      } catch { /* lip sync falls back */ }

      const el = a;
      const onPlaying = () => {
        if (sayTok.current !== tok || finished) return;
        retryPlay.current = null;
        window.clearTimeout(L.sayTimer);
        L.speaking = true;
        setTalking(true);
        const d = isFinite(el.duration) && el.duration > 0 ? el.duration : fallback / 1000;
        revealFor(d, () => el.currentTime, () => sayTok.current === tok && !el.ended && !finished);
        window.setTimeout(() => { if (sayTok.current === tok && live.current.speaking) { stopAudio(); done(0); } }, d * 1000 + 2500);
      };

      const onFailPlay = () => {
        if (sayTok.current !== tok || finished) return;
        L.speaking = false;
        setTalking(false);
        void loadTiming(id).then((t) => {
          if (sayTok.current !== tok || finished) return;
          const secs = t?.d || fallback / 1000;
          revealFor(secs);
          L.sayTimer = window.setTimeout(() => { if (sayTok.current === tok && !live.current.speaking) done(0); }, secs * 1000);
        });
        retryPlay.current = () => {
          if (sayTok.current !== tok || finished) { retryPlay.current = null; return; }
          unlockNoriAudio();
          try { hookNoriMedia(el); } catch { /* */ }
          el.play().then(onPlaying).catch(() => { /* keep the caption going */ });
        };
      };

      el.src = `/orb/voice/${id}.mp3`;
      el.volume = 0.9;
      el.onerror = () => {
        if (sayTok.current !== tok || finished) return;
        L.speaking = false;
        setTalking(false);
        void loadTiming(id).then((t) => {
          const secs = t?.d || fallback / 1000;
          revealFor(secs);
          done(secs * 1000);
        });
      };
      el.onended = () => {
        if (sayTok.current !== tok) return;
        L.speaking = false;
        setTalking(false);
        done(900);
        const p = L.pending; L.pending = -1;
        if (p >= 0) window.setTimeout(() => { if (live.current.seat === p && !live.current.speaking && !busy.current) resumeSeat.current?.(p); }, 1200);
      };
      L.speaking = true;
      el.play().then(onPlaying).catch(onFailPlay);
    });
  }, [stopAudio, startReveal, loadTiming]);

  const pump = useCallback(() => {
    if (busy.current) return;
    const job = queue.current.shift();
    if (!job) return;
    busy.current = true;
    void speakOne(job.id, job.opts).finally(() => {
      job.resolve();
      busy.current = false;
      pump();
    });
  }, [speakOne]);

  const say = useCallback((id: string | null, _text?: string, opts: { hold?: number; actions?: boolean } = {}) => {
    if (!id || !LINES[id]) return Promise.resolve();
    return new Promise<void>((resolve) => {
      queue.current.push({ id, opts, resolve });
      pump();
    });
  }, [pump]);

  // ---------- boot ----------
  useEffect(() => {
    const L = live.current;
    const mqR = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqC = window.matchMedia('(pointer: coarse), (max-width: 767px)');
    const apply = () => { L.reduce = mqR.matches; L.coarse = mqC.matches; setCompact(L.coarse); };
    apply();
    mqR.addEventListener('change', apply); mqC.addEventListener('change', apply);
    const readLook = () => setLook(loadLook());
    readLook();
    window.addEventListener(LOOK_EVENT, readLook);
    setMin(store.get('nori:min') === '1');
    // the intro gate's choice wins for this session; otherwise the saved preference
    const gate = store.sget(SOUND_KEY);
    setVoice(gate ? gate === 'on' : store.get('nori:voice') !== '0');
    if (gate === 'on') L.gestured = true;
    const onChoice = (e: Event) => {
      const on = (e as CustomEvent<string>).detail === 'on';
      L.gestured = true; L.voice = on; setVoice(on);
      if (on) {
        unlockNoriAudio();
        retryPlay.current?.();
      }
    };
    window.addEventListener(SOUND_EVENT, onChoice);
    L.x = window.innerWidth - 140; L.y = window.innerHeight + 60;
    L.lastAct = performance.now();
    setReady(true);
    return () => { mqR.removeEventListener('change', apply); mqC.removeEventListener('change', apply); window.removeEventListener(LOOK_EVENT, readLook); window.removeEventListener(SOUND_EVENT, onChoice); };
  }, []);

  // size follows look + device
  useEffect(() => { live.current.size = Math.round((compact ? 64 : 96) * clamp(look.size, 0.6, 1.6)); }, [look.size, compact]);

  // ---------- seats: collect the page's sections after each route change ----------
  const collectSeats = useCallback(() => {
    const L = live.current;
    const cfg = PAGES.find((p) => p.match.test(L.path));
    const all = Array.from(document.querySelectorAll<HTMLElement>('.ah-main section'))
      .filter((s) => !s.parentElement?.closest('.ah-main section') && s.offsetHeight > 160);
    let n = 0;
    seats.current = all.map((el, i) => {
      const head = el.querySelector<HTMLElement>('h1, h2') || el.querySelector<HTMLElement>('h3');
      let line: string | undefined;
      if (cfg) {
        if (i === 0) line = cfg.intro;
        else if (el.id && cfg.byId?.[el.id]) line = cfg.byId[el.id];
        else if (!cfg.byId && cfg.seq) line = cfg.seq[n++];
      }
      return { el, head, key: `${L.path}#${el.id || i}`, line };
    });
    L.seat = -1;
  }, []);

  useEffect(() => {
    if (!ready || onNoriPage) return;
    const t1 = window.setTimeout(collectSeats, 700);
    const t2 = window.setTimeout(collectSeats, 2200); // late content (CMS, reveals)
    const onR = () => collectSeats();
    window.addEventListener('resize', onR);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.removeEventListener('resize', onR); };
  }, [ready, path, onNoriPage, collectSeats]);

  /** speak a seat's line once per visit */
  const seatLine = useCallback((i: number) => {
    const L = live.current;
    // wait until the intro has lifted
    if (document.documentElement.classList.contains('ah-intro-lock')) { window.setTimeout(() => { if (live.current.seat === i) seatLineRef.current?.(i); }, 500); return; }
    const s = seats.current[i];
    if (!s || L.tour || L.panel || L.min || L.holdSay) return;
    // never cut a line off: wait for it to finish, then speak this seat if he's still here
    if (L.speaking) { L.pending = i; return; }
    // one voiced line per section, on first arrival. No quips, no timers.
    if (!s.line || L.said.has(s.key)) return;
    // audio isn't unlocked yet (fresh load, no intro gate): keep this seat's line for the first click/key
    if (L.voice && !L.gestured) { L.waitGesture = i; return; }
    L.said.add(s.key);
    if (i === 0 && L.path === '/' && !store.sget('nori:greeted')) {
      store.sset('nori:greeted', '1');
      const w = pickLine('welcome'); if (w) say(w);
      return;
    }
    const ln = lineOf(s.line);
    const v = ln.id ? pickLine(ln.id) : POOLS[s.line] ? pickLine(s.line) : null; // pool keys work as page intros too
    if (v) say(v);
  }, [say, setMood]);

  const seatLineRef = useRef(seatLine);
  seatLineRef.current = seatLine;
  resumeSeat.current = seatLine;

  // ---------- global input ----------
  useEffect(() => {
    if (!ready) return;
    const L = live.current;
    const wake = () => {
      L.lastAct = performance.now();
      if (L.sleeping) {
        L.sleeping = false;
        setMood('surprised', 600);
      }
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'touch') return; L.mx = e.clientX; L.my = e.clientY; wake(); };
    let hoverT = 0;
    const onOver = (e: PointerEvent) => {
      const t = e.target;
      if (!(t instanceof Element) || t.closest('.nori')) return;
      const h = t.closest('a, button, [role="button"], input, textarea, select');
      if (!h) return;
      const now = performance.now();
      if (now - hoverT < 700) return;
      hoverT = now;
      const r = h.getBoundingClientRect();
      L.lookX = r.left + r.width / 2; L.lookY = r.top + r.height / 2; L.lookUntil = now + 1100;
      if (L.mood === 'idle') setMood('curious', 1000);
      // a CTA gets a little reaction now and then
      if (!L.speaking && /btn|cta|is-main|button/i.test(String((h as HTMLElement).className || '')) && Math.random() < 0.5) react(['wink', 'excited', 'proud', 'curious']);
    };
    let reactAt = 0;
    const react = (pool: Mood[], ms = 1500) => {
      const now = performance.now();
      if (L.speaking || L.tour || L.sleeping || now - reactAt < 5000) return;
      reactAt = now;
      setMood(pool[Math.floor(Math.random() * pool.length)], ms);
    };
    // hover/click lines: one at a time, only after a real pause, and not more often than ~10s
    let hovT = 0, hovAt = -1e9, hovNode: HTMLElement | null = null, hovKey = '';
    // [data-nori-fast] (the auth card): hints right away on hover/focus, no 10s gap, captions even with voice off
    const fastHints = () => !!document.querySelector('[data-nori-fast]');
    const bottomed = new Set<string>();
    const sayFor = (key: string, kind: 'hv' | 'ck') => {
      const now = performance.now();
      const fast = fastHints();
      if (L.tour || L.panel || L.min) return;
      if (nexPlacementNow(L.path).bubble === 'quiet') return;
      if (!fast && (L.speaking || !L.voice || now - hovAt < 10000)) return;
      if (fast && key === hovKey && now - hovAt < 1500) return; // hover then focus on the same field: say it once
      let pool = `hv-${key}`;
      let counts: Record<string, number> = {};
      try { counts = JSON.parse(store.sget('nori:hov') || '{}'); } catch { /* */ }
      if (kind === 'ck' && POOLS[`ck-${key}`]) pool = `ck-${key}`;
      else if ((counts[key] || 0) > 0 && POOLS[`hv-${key}-again`]) pool = `hv-${key}-again`;
      if (!POOLS[pool]) return;
      const id = pickLine(pool);
      if (!id) return;
      hovAt = now; hovKey = key;
      counts[key] = (counts[key] || 0) + 1;
      store.sset('nori:hov', JSON.stringify(counts));
      if (fast) { queue.current.length = 0; busy.current = false; } // replace the current caption now (speakOne cuts it) instead of queueing
      say(id);
    };
    const onHoverIn = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !(e.target instanceof Element)) return;
      const t = noriTarget(e.target);
      if (!t || t.node === hovNode) return;
      window.clearTimeout(hovT);
      hovNode = t.node;
      hovT = window.setTimeout(() => { if (hovNode === t.node) sayFor(t.key, 'hv'); }, fastHints() ? 150 : 1200);
    };
    const onHoverOut = (e: PointerEvent) => {
      if (!hovNode) return;
      const to = e.relatedTarget;
      if (to instanceof Node && hovNode.contains(to)) return;
      window.clearTimeout(hovT); hovNode = null;
    };
    const onTargetClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const t = noriTarget(e.target);
      if (!t) return;
      window.clearTimeout(hovT);
      if (POOLS[`ck-${t.key}`]) sayFor(t.key, 'ck');
      else if (L.coarse || t.key === 'menu') sayFor(t.key, 'hv'); // touch: tap is the only trigger
    };
    document.addEventListener('pointerover', onHoverIn, { passive: true });
    document.addEventListener('pointerout', onHoverOut, { passive: true });
    document.addEventListener('click', onTargetClick, true);
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target;
      if (t instanceof Element && fastHints()) { const k = noriTarget(t)?.key; if (k) sayFor(k, 'hv'); return; }
      if (!L.coarse && t instanceof HTMLElement && t.matches('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea') && !t.closest('.nori')) sayFor('input', 'hv');
    };
    document.addEventListener('focusin', onFocusIn);
    // showcase (and anything else) can ask for a pool line: user-driven, so a shorter gap than hover
    const onPool = (e: Event) => {
      const pool = (e as CustomEvent<string>).detail;
      if (!POOLS[pool] || L.tour || L.min || !L.voice || L.holdSay) return;
      const now = performance.now();
      if (L.speaking || now - hovAt < 1500) return; // never cut a line off
      const id = pickLine(pool); if (!id) return;
      hovAt = now; say(id);
    };
    window.addEventListener('nex:say-pool', onPool);
    const onGesture = () => {
      const first = !L.gestured;
      L.gestured = true; wake();
      unlockNoriAudio();
      retryPlay.current?.();
      if (first && L.waitGesture >= 0) { const i = L.waitGesture; L.waitGesture = -1; window.setTimeout(() => resumeSeat.current?.(i), 200); }
    };
    const onKey = (e: KeyboardEvent) => {
      onGesture();
      if (e.key === 'Escape') { if (L.tour) endTourRef.current?.(); else if (L.panel) setPanel(false); }
    };
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - L.lastScroll;
      L.scrollKick += clamp(dy * 0.3, -36, 36);
      if (Math.abs(dy) > 220) react(['surprised', 'eyeroll', 'excited']);
      if (dy > 0 && y + window.innerHeight >= document.documentElement.scrollHeight - 40 && !bottomed.has(location.pathname)
        && !L.speaking && !L.tour && !L.min && L.voice && performance.now() - hovAt > 10000) {
        bottomed.add(location.pathname);
        const id = pickLine('react-bottom'); if (id) { hovAt = performance.now(); say(id); }
      }
      L.lastScroll = y; L.scrollAt = performance.now();
      wake();
    };
    L.lastScroll = window.scrollY;
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', wake, { passive: true });
    window.addEventListener('touchstart', wake, { passive: true });
    // back from another tab / a minimised window: a quick reaction, rotating, never twice in a row
    let hiddenAt = 0, tabAt = -1e9;
    const onVis = () => {
      const now = performance.now();
      if (document.hidden) { hiddenAt = now; return; }
      if (!hiddenAt || now - hiddenAt < 4000 || now - tabAt < 20000) return;
      if (L.tour || L.panel || L.min || L.speaking || document.documentElement.classList.contains('ah-intro-lock')) return;
      tabAt = now; L.lastAct = now; L.sleeping = false;
      const id = pickLine('tab');
      if (id) window.setTimeout(() => say(id), 350);
    };
    document.addEventListener('visibilitychange', onVis);
    const idle = window.setInterval(() => {
      if (L.sleeping || L.tour || L.panel || L.min || L.speaking || L.holdSay) return;
      const idleFor = performance.now() - L.lastAct;
      if (idleFor > 20000 && idleFor < 35000) react(['thinking', 'smug', 'eyeroll', 'wink'], 1800);
      if (idleFor > 35000) {
        L.sleeping = true;
        setMood('sleepy');
      }
    }, 2000);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', wake);
      window.removeEventListener('touchstart', wake);
      document.removeEventListener('visibilitychange', onVis);
      document.removeEventListener('pointerover', onHoverIn);
      document.removeEventListener('pointerout', onHoverOut);
      document.removeEventListener('click', onTargetClick, true);
      document.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('nex:say-pool', onPool);
      window.clearTimeout(hovT);
      window.clearInterval(idle);
    };
  }, [ready, say, setMood]);

  // route change: hop out, say nothing stale
  useEffect(() => {
    const L = live.current;
    if (!L.holdSay && !L.speaking) { window.clearTimeout(L.sayTimer); stopAudio(); setSpeech(null); }
    setPanel(false);
    L.seat = -1; L.hopFrom = performance.now();
  }, [path, stopAudio]);

  // ---------- the loop ----------
  useEffect(() => {
    if (!ready || min || onNoriPage) return;
    const L = live.current;
    const el = root.current;
    if (!el) return;
    let raf = 0, frame = 0;
    let prev = performance.now();
    let nextBlink = prev + 2000;
    let headRange: Range | null = null, headFor: HTMLElement | null = null;
    const textRect = (h: HTMLElement): DOMRect => {
      if (headFor !== h) { headRange = document.createRange(); headRange.selectNodeContents(h); headFor = h; }
      const r = headRange!.getBoundingClientRect();
      return r.width ? r : h.getBoundingClientRect();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      frame++;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const W = window.innerWidth, H = window.innerHeight;
      const dock = document.querySelector<HTMLElement>('[data-nori-dock]')?.getBoundingClientRect();
      const S = dock && dock.width ? Math.round(dock.width) : L.size;
      const pad = L.coarse ? 12 : 24;
      const dockX = W - S - pad, dockY = H - S - pad - (L.tour && L.coarse ? 64 : 0);
      if (!dock?.width) L.docked = false;
      let tx = dockX, ty = dockY;
      L.avoid = null;
      const menuOpen = document.documentElement.classList.contains('v6-menu-open');
      if (menuOpen !== L.menuOpen) {
        L.menuOpen = menuOpen;
        if (menuOpen) setPanel(false);
      }

      if (dock && dock.width) {
        tx = dock.left; ty = dock.top;
        if (!L.docked) { L.docked = true; L.x = tx; L.y = ty; L.vx = 0; L.vy = 0; }
      } else if (menuOpen) {
        tx = W - S - (L.coarse ? 18 : 56); ty = H - S - (L.coarse ? 22 : 60);
      } else if (L.tour && L.tourEl && !L.coarse) {
        const r = L.tourEl.getBoundingClientRect();
        tx = clamp(Math.min(r.right, W) - S - 56, pad, W - S - pad);
        ty = clamp(Math.max(r.top, 84) + 36, 84, H - S - 120);
      } else if (L.mode === 'guide' && seats.current.length && !L.sleeping) {
        // which section are we reading? (cheap: every 6th frame)
        if (frame % 6 === 0 && !L.panel && !L.holdSay && (L.seat < 0 || now - L.scrollAt > 1500)) { // v10: move only once scrolling has stopped ~1.5s
          let idx = 0;
          for (let i = 0; i < seats.current.length; i++) {
            const sh = seats.current[i]; if ((sh.head || sh.el).getBoundingClientRect().top < H * 0.58) idx = i;
          }
          if (idx !== L.seat) {
            L.seat = idx; L.seatAt = now; L.hopFrom = now;
            L.media = [
              ...Array.from(seats.current[idx].el.querySelectorAll<HTMLElement>('img, video, canvas, picture, iframe')).slice(0, 14),
              ...Array.from(document.querySelectorAll<HTMLElement>('body > div canvas')).slice(0, 4),
            ];
            window.setTimeout(() => { if (live.current.seat === idx) seatLine(idx); }, 700); // glide first, then talk
          }
        }
        const s = seats.current[Math.max(0, L.seat)];
        if (s && !L.coarse) {
          const hr = s.head ? textRect(s.head) : s.el.getBoundingClientRect();
          // keep clear of the heading and the paragraph right after it
          const nx = s.head?.nextElementSibling as HTMLElement | null;
          const nr = nx && nx.offsetHeight < 260 ? nx.getBoundingClientRect() : null;
          L.avoid = {
            l: Math.min(hr.left, nr ? nr.left : hr.left) - 10, t: hr.top - 10,
            r: Math.max(hr.right, nr ? nr.right : hr.right) + 10, b: (nr ? Math.max(hr.bottom, nr.bottom) : hr.bottom) + 10,
          };
          const lineH = Math.min(hr.height, 140);
          const centred = Math.abs((hr.left + hr.right) / 2 - W / 2) < W * 0.08;
          let mr: DOMRect | null = null;
          if (hr.bottom < 90) {
            // heading has scrolled away: anchor to the section's biggest visible photo/carousel, else ride the margin
            let best = 0;
            for (const m of L.media) {
              const r = m.getBoundingClientRect();
              const vis = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 84)) * Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0));
              if (r.width > 120 && vis > best) { best = vis; mr = r; }
            }
          }
          if (hr.bottom < 90 && mr) {
            if (mr.right + 28 + S < W - pad) { tx = mr.right + 28; ty = Math.max(mr.top, 100) + 24; L.seatSide = 'r'; }
            else if (mr.left - S - 28 > pad) { tx = mr.left - S - 28; ty = Math.max(mr.top, 100) + 24; L.seatSide = 'l'; }
            else { tx = Math.min(mr.right - S - 16, W - S - pad); ty = Math.max(mr.top - S - 16, 96); L.seatSide = 'a'; }
          } else if (hr.bottom < 90) {
            tx = W - S - pad; ty = H * 0.46; L.seatSide = 'g';
          } else if (centred && hr.left - S - 40 > pad) {
            tx = hr.left - S - 40; ty = hr.top + lineH / 2 - S / 2; L.seatSide = 'l';
          } else if (hr.right + 32 + S < W - pad) {
            tx = hr.right + 32; ty = hr.top + lineH / 2 - S / 2; L.seatSide = 'r';
          } else if (hr.top - S - 22 > 84) {
            tx = Math.min(hr.right - S, W - S - pad); ty = hr.top - S - 22; L.seatSide = 'a';
          } else { tx = W - S - pad; ty = hr.bottom + 18; L.seatSide = 'g'; }
          tx = clamp(tx, pad, W - S - pad);
          ty = clamp(ty, 84, H - S - pad);
        }
      } else if (L.mode === 'follow' && !L.coarse && !L.reduce && L.mx >= 0 && !L.sleeping) {
        const far = Math.hypot(L.mx - (L.x + S / 2), L.my - (L.y + S / 2)) > 240;
        if (L.ftx < -999) { L.ftx = L.x; L.fty = L.y; }
        if (far && !L.panel && !L.holdSay) {
          L.ftx = L.mx + (L.mx > W - 200 ? -S - 46 : 46);
          L.fty = L.my + (L.my > H - 180 ? -S - 30 : 26);
        }
        tx = clamp(L.ftx, pad, W - S - pad); ty = clamp(L.fty, 84, H - S - pad);
      }
      if ((L.panel || L.holdSay) && L.mode === 'follow') { tx = clamp(L.x, pad, W - S - pad); ty = clamp(L.y, 84, H - S - pad); } // hold still while you choose

      // motion: soft spring, with a little hop arc right after changing seats
      if (L.reduce) {
        L.x = tx; L.y = ty; L.vx = 0; L.vy = 0;
      } else {
        const sp = clamp(L.speed, 0.4, 2.2);
        const k = (L.tour ? 30 : 16) * sp, d = (L.tour ? 9 : 7) * Math.sqrt(sp);
        L.vx += ((tx - L.x) * k - L.vx * d) * dt;
        L.vy += ((ty - L.y) * k - L.vy * d) * dt;
        L.vy -= L.scrollKick * 0.8; L.scrollKick *= 0.82;
        L.x += L.vx * dt; L.y += L.vy * dt;
      }
      const hopT = (now - L.hopFrom) / 520;
      const hop = !L.reduce && hopT < 1 ? Math.sin(hopT * Math.PI) * -26 : 0;
      const bob = L.reduce ? 0 : Math.sin((now / (L.sleeping ? 1500 : 900)) * clamp(L.speed, 0.4, 2.2)) * (L.sleeping ? 2 : 4);
      const spd = Math.min(1, Math.hypot(L.vx, L.vy) / 1400);
      const breathe = L.reduce || L.sleeping ? 0 : Math.sin(now / 1400) * 0.018;
      let talk = 0;
      if (L.speaking) {
        if (analyser.current && buf.current) {
          analyser.current.getByteTimeDomainData(buf.current as Uint8Array<ArrayBuffer>);
          let peak = 0;
          for (let i = 0; i < buf.current.length; i++) peak = Math.max(peak, Math.abs(buf.current[i] - 128));
          talk = Math.min(1, peak / 48);
        } else {
          talk = 0.35 + 0.25 * Math.sin(now / 90);
        }
      }
      const near = L.mx >= 0 && Math.hypot(L.mx - (L.x + S / 2), L.my - (L.y + S / 2)) < 280;
      const lean = !L.reduce && near && !L.sleeping ? clamp((L.mx - (L.x + S / 2)) / 42, -8, 8) : 0;
      const tilt = L.reduce ? 0 : clamp(L.vx * 0.03, -16, 16) + (L.mood === 'curious' ? 7 : 0) + lean;
      el.style.transform = `translate3d(${L.x.toFixed(1)}px, ${(L.y + bob + hop).toFixed(1)}px, 0)`;
      el.style.setProperty('--S', `${S}px`);
      el.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);
      el.style.setProperty('--sx', (L.reduce ? 1 : 1 + spd * 0.08 + breathe + talk * 0.08).toFixed(3));
      el.style.setProperty('--sy', (L.reduce ? 1 : 1 - spd * 0.06 + breathe * 0.7 + talk * 0.08).toFixed(3));
      el.style.setProperty('--lift', ((bob + hop) / 30).toFixed(3));
      el.style.setProperty('--talk', talk.toFixed(2));

      // gaze
      let gx = L.mx, gy = L.my;
      if (now < L.lookUntil) { gx = L.lookX; gy = L.lookY; }
      if (L.tour && L.tourEl) { const r = L.tourEl.getBoundingClientRect(); gx = r.left + Math.min(r.width, W) * 0.35; gy = Math.max(r.top, 0) + 120; }
      else if (L.avoid && gx < 0) { gx = L.avoid.l + 40; gy = (L.avoid.t + L.avoid.b) / 2; }
      let lx = 0, ly = 0;
      if (gx >= 0 && !L.sleeping) {
        const cx = L.x + S / 2, cy = L.y + S / 2;
        const dx = gx - cx, dy = gy - cy, dist = Math.hypot(dx, dy) || 1;
        const m = Math.min(1, dist / 240);
        lx = (dx / dist) * 6 * m; ly = (dy / dist) * 4.5 * m;
      }
      // smoothed so the eyes glide after the cursor instead of snapping
      L.glx += (lx - L.glx) * Math.min(1, dt * 12); L.gly += (ly - L.gly) * Math.min(1, dt * 12);
      el.style.setProperty('--lx', L.glx.toFixed(2));
      el.style.setProperty('--ly', L.gly.toFixed(2));


      // blink
      if (now > nextBlink && !L.sleeping) {
        el.classList.add('is-blink');
        window.setTimeout(() => el.classList.remove('is-blink'), 140);
        nextBlink = now + 2200 + Math.random() * 4200;
        if (Math.random() < 0.18) nextBlink = now + 260;
      }

      // tone of what's behind us (every 20 frames)
      if (frame % 20 === 0) {
        const t = sayRef.current?.firstElementChild ? toneAt(L.sayCx, L.sayCy) : toneAt(L.x + S / 2, L.y + S / 2);
        if (t !== L.tone) { L.tone = t; el.dataset.tone = t; }
      }

      // place the floating speech / menu where it fits: not off-screen, not over the heading
      const sEl = sayRef.current;
      if (sEl && sEl.firstElementChild && frame % 4 === 0) {
        const w = sEl.offsetWidth, h = sEl.offsetHeight;
        const cy = L.y + S / 2;
        const cands: [number, number][] = [
          [-w - 18, S / 2 - h / 2],     // 0 left
          [S + 18, S / 2 - h / 2],      // 1 right
          [S / 2 - w / 2, S + 26],      // 2 below (clear of the shadow)
          [S / 2 - w / 2, -h - 14],     // 3 above
          [-w + S * 0.2, S + 10],       // 4 below, ending under the orb
          [S * 0.8, S + 10],            // 5 below, starting under the orb
          [S - w, -h - 12],             // 6 above, right-aligned
          [0, -h - 12],                 // 7 above, left-aligned
        ];
        // prefer the side away from the text Nex is sitting next to
        // v11: under the orb first, sides/above only when that would cover content or leave the screen
        const pref: Record<string, number[]> = { r: [2, 5, 4, 1, 7, 3, 6, 0], l: [2, 4, 5, 0, 6, 3, 1, 7], a: [2, 5, 4, 3, 6, 7, 0, 1], g: [2, 4, 5, 0, 1, 3, 6, 7] };
        const place = nexPlacementNow(L.path);
        if (place.avoid) {
          const ev = document.querySelector<HTMLElement>(place.avoid);
          const er = ev?.getBoundingClientRect();
          if (er && er.width) L.avoid = { l: er.left, t: er.top, r: er.right, b: er.bottom };
        }
        const dockedOrder = (place.id === 'compact-corner' || place.bubble === 'off-content' || place.bubble === 'quiet')
          ? [0, 7, 3, 6, 2, 4, 5, 1] // left / up, away from a right-corner composer
          : [1, 6, 7, 5, 2, 3, 0, 4];
        const order = L.docked ? dockedOrder : (L.mode === 'guide' && L.avoid ? pref[L.seatSide] : null) || pref.g; // docked: beside him first
        const media: R[] = [];
        for (const m of L.media) {
          const mr = m.getBoundingClientRect();
          if (mr.width > 40 && mr.bottom > 0 && mr.top < H) media.push({ l: mr.left, t: mr.top, r: mr.right, b: mr.bottom });
        }
        let best = cands[order[0]], bestScore = -1e9;
        for (let oi = 0; oi < order.length; oi++) {
          const [ox, oy] = cands[order[oi]];
          const r = { l: L.x + ox, t: L.y + oy, r: L.x + ox + w, b: L.y + oy + h };
          let score = 0;
          if (r.l < 8 || r.r > W - 8) score -= 1000;
          if (r.t < 76 || r.b > H - (L.tour ? 90 : 8)) score -= 1000;
          if (L.avoid && hit(r, L.avoid)) {
            const ov = (Math.min(r.r, L.avoid.r) - Math.max(r.l, L.avoid.l)) * (Math.min(r.b, L.avoid.b) - Math.max(r.t, L.avoid.t));
            score -= 120 + (ov / Math.max(1, w * h)) * 700;
          }
          for (const mr of media) {
            if (!hit(r, mr)) continue;
            const ov = (Math.min(r.r, mr.r) - Math.max(r.l, mr.l)) * (Math.min(r.b, mr.b) - Math.max(r.t, mr.t));
            score -= 60 + (ov / Math.max(1, w * h)) * 360;
          }
          score -= oi * 30;
          score -= Math.abs((r.t + r.b) / 2 - cy) * 0.05;
          if (score > bestScore) { bestScore = score; best = [ox, oy]; }
        }
        L.sayCx = L.x + best[0] + w / 2; L.sayCy = L.y + best[1] + h / 2;
        sEl.style.transform = `translate3d(${best[0].toFixed(0)}px, ${best[1].toFixed(0)}px, 0)`;
        sEl.dataset.align = 'l';
      }

    };
    const onVis = () => { if (document.hidden) cancelAnimationFrame(raf); else { prev = performance.now(); raf = requestAnimationFrame(loop); } };
    raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', onVis);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); };
  }, [ready, min, onNoriPage, say, setMood, seatLine]);

  // ---------- tour (home) ----------
  const steps = useRef<{ el: HTMLElement; line: string; label: string }[]>([]);
  const endTourRef = useRef<(() => void) | null>(null);
  const scrollToEl = (el: HTMLElement) => {
    const L = live.current;
    try { if (lenisInstance) { lenisInstance.scrollTo(el, { offset: -84, duration: L.reduce ? 0 : 1.4, immediate: L.reduce, force: true }); return; } } catch { /* */ }
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84, behavior: L.reduce ? 'auto' : 'smooth' });
  };
  const runStep = useCallback((i: number) => {
    const L = live.current;
    window.clearTimeout(L.tourTimer);
    const st = steps.current[i];
    if (!st) { endTourRef.current?.(); return; }
    L.tourEl = st.el;
    setTour({ i, paused: false });
    scrollToEl(st.el);
    setMood('curious', 900);
    L.tourTimer = window.setTimeout(async () => {
      if (!live.current.tour || live.current.tour.paused) return;
      setMood(i === steps.current.length - 1 ? 'happy' : 'idle');
      await say(st.line, LINES[st.line], { hold: clamp(LINES[st.line].length * 58, 2600, 7000) });
      const T = live.current.tour;
      if (!T || T.paused || T.i !== i) return;
      L.tourTimer = window.setTimeout(() => runStep(i + 1), 450);
    }, live.current.reduce ? 150 : 1000);
  }, [say, setMood]);
  const endTour = useCallback(() => {
    const L = live.current;
    window.clearTimeout(L.tourTimer); window.clearTimeout(L.sayTimer);
    stopAudio();
    L.tourEl = null;
    // mark home seats as said so it doesn't repeat the tour lines
    seats.current.forEach((s) => L.said.add(s.key));
    setTour(null); setSpeech(null); setMood('happy', 1500);
  }, [setMood, stopAudio]);
  endTourRef.current = endTour;
  const startTour = useCallback(() => {
    const L = live.current;
    L.gestured = true; L.sleeping = false;
    setPanel(false); setSpeech(null); L.holdSay = false;
    const begin = () => {
      steps.current = TOUR.map((s) => ({ el: document.querySelector<HTMLElement>(s.sel), line: s.line, label: s.label }))
        .filter((s): s is { el: HTMLElement; line: string; label: string } => !!s.el);
      if (!steps.current.length) return;
      runStep(0);
    };
    if (window.location.pathname !== '/') {
      softNavigate('/', (h) => router.push(h));
      let tries = 0;
      const wait = window.setInterval(() => {
        tries++;
        if ((window.location.pathname === '/' && document.querySelector('#services')) || tries > 40) { window.clearInterval(wait); window.setTimeout(begin, 500); }
      }, 150);
    } else begin();
  }, [router, runStep, say]);
  const pauseTour = useCallback(() => {
    const L = live.current;
    if (!L.tour) return;
    if (!L.tour.paused) { window.clearTimeout(L.tourTimer); window.clearTimeout(L.sayTimer); stopAudio(); setTour({ ...L.tour, paused: true }); setMood('idle'); }
    else runStep(L.tour.i);
  }, [runStep, setMood, stopAudio]);
  const nextStep = useCallback(() => { const L = live.current; if (!L.tour) return; stopAudio(); runStep(L.tour.i + 1); }, [runStep, stopAudio]);
  useEffect(() => { if (path !== '/' && live.current.tour) endTour(); }, [path, endTour]);

  // ---------- actions ----------
  const joke = useCallback(() => {
    setPanel(false);
    live.current.gestured = true;
    const last = Number(store.sget('nori:joke') ?? -1);
    const n = (last + 1 + Math.floor(Math.random() * (JOKES.length - 1))) % JOKES.length;
    store.sset('nori:joke', String(n));
    const id = JOKES[n];
    setMood('happy');
    say(id, LINES[id], { hold: 4200 }).then(() => setMood('laugh', 1600));
  }, [say, setMood]);
  const toggleVoice = () => {
    const v = !voice;
    setVoice(v); store.set('nori:voice', v ? '1' : '0');
    sfx(v ? 'toggle-on' : 'toggle-off', true);
    live.current.voice = v;
    const T = live.current.tour;
    if (T) { if (!v) { stopAudio(); if (!T.paused) runStep(T.i); } return; }
    setPanel(false);
    if (!v) { stopAudio(); setSpeech(null); }
    else { live.current.gestured = true; const id = pickLine('react-unmute'); if (id) window.setTimeout(() => say(id), 120); }
  };
  const setMode = (m: NoriMode) => {
    const nl = { ...look, mode: m };
    setLook(nl); saveLook(nl);
    setPanel(false);
    live.current.ftx = -9999;
  };
  const hide = () => {
    if (live.current.tour) endTour();
    stopAudio(); setPanel(false); setSpeech(null);
    setMin(true); store.set('nori:min', '1');
  };
  const restore = () => {
    live.current.gestured = true;
    setMin(false); store.set('nori:min', '0');
    const id = live.current.voice ? pickLine('react-restore') : null;
    if (id) window.setTimeout(() => say(id), 500);
  };
  /** Click = next skin (quick morph + a reaction). Mashing him gets the glass gag. */
  /** Click = next accessory (hat, glasses, phone, none). Colour is only changed on /nex. */
  const onOrbClick = () => {
    const L = live.current;
    if (longPressed.current) { longPressed.current = false; return; }
    L.gestured = true;
    L.sleeping = false; L.lastAct = performance.now();
    if (L.tour) { pauseTour(); return; }
    setPanel(false);
    setAcc((cur) => {
      const next = ACCS[(ACCS.indexOf(cur) + 1) % ACCS.length];
      try { localStorage.setItem('nori:acc', next); } catch { /* */ }
      return next;
    });
    const el = root.current;
    if (el) { el.classList.remove('is-morph'); void el.offsetWidth; el.classList.add('is-morph'); window.setTimeout(() => el.classList.remove('is-morph'), 600); }
  };
  const togglePanel = () => {
    const L = live.current;
    L.gestured = true;
    if (L.tour) return;
    if (speech?.actions) { window.clearTimeout(L.sayTimer); stopAudio(); setSpeech(null); }
    setPanel((p) => !p);
    if (!panel) { setMood('happy', 1400); if (!L.speaking) { window.clearTimeout(L.sayTimer); setSpeech(null); } }
  };
  const onOrbContext = (e: React.MouseEvent) => { e.preventDefault(); togglePanel(); };
  const pressT = useRef(0);
  const longPressed = useRef(false);
  const onOrbDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') return;
    window.clearTimeout(pressT.current);
    pressT.current = window.setTimeout(() => { longPressed.current = true; togglePanel(); }, 520);
  };
  const onOrbUp = () => window.clearTimeout(pressT.current);
  const onOrbEnter = () => {
    const L = live.current;
    if (L.tour || L.sleeping) return;
    if (L.mood === 'idle' || L.mood === 'curious') setMood('happy', 1500);
  };

  if (!ready || onNoriPage || compact) return null;

  if (min) {
    return (
      <button type="button" className={`nori-pill${compact ? ' is-compact' : ''}`} onClick={restore} aria-label="Bring back Nex, the site guide" style={lookVars(look) as React.CSSProperties}>
        <span className="nori-pill-orb" aria-hidden="true" />
        <span>Nex</span>
      </button>
    );
  }

  const total = steps.current.length;
  const words = speech ? speech.text.split(/\s+/) : [];
  return (
    <>
      <div
        ref={root}
        className={`nori${compact ? ' is-compact' : ''}${tour ? ' is-touring' : ''}`}
        data-mood={mood}
        data-talking={talking ? '1' : '0'}
        data-tint={look.tint}
        data-preset={look.preset}
        data-tone="dark"
        data-orb="v2"
        style={lookVars(look) as React.CSSProperties}
      >
        <span className="nori-shadow" aria-hidden="true" />
        <button
          type="button"
          className="nori-orb"
          onClick={onOrbClick}
          onPointerEnter={onOrbEnter}
          onContextMenu={onOrbContext}
          onPointerDown={onOrbDown}
          onPointerUp={onOrbUp}
          onPointerLeave={onOrbUp}
          aria-label={tour ? 'Pause the tour' : 'Nex, the site guide. Click to change his look'}
        >
          <NoriBody />
          <NoriAcc acc={acc} sip={!!speech && /coffee|espresso/i.test(speech.text)} />
          <span className="nori-zzz" aria-hidden="true"><i>z</i><i>z</i></span>
        </button>
        {!tour ? (
          <button type="button" className="nori-handle" onClick={togglePanel} aria-label="Nex options" aria-haspopup="menu" aria-expanded={panel}>
            <i /><i /><i />
          </button>
        ) : null}

        <div ref={sayRef} className="nori-say" aria-live="polite">
          {speech && !panel ? (
            <div className="nori-words" key={speech.key}>
              <p>{words.map((w, i) => <span key={i}>{w} </span>)}</p>
              {speech.actions ? (
                <div className="nori-acts">
                  <button type="button" className="is-main" onClick={startTour}>Take the tour</button>
                  <button type="button" onClick={joke}>Tell a joke</button>
                  <button type="button" onClick={() => { stopAudio(); setSpeech(null); }}>Later</button>
                </div>
              ) : null}
            </div>
          ) : null}
          {panel ? (
            <div className="nori-words nori-menu" role="menu" aria-label="Nex">
              <button type="button" role="menuitem" className="is-main" onClick={startTour}>Take the tour</button>
              <button type="button" role="menuitem" onClick={joke}>Tell me a joke</button>
              <button type="button" role="menuitem" onClick={toggleVoice}>{voice ? 'Voice off' : 'Voice on'}</button>
              {!compact ? (
                <button type="button" role="menuitem" onClick={() => setMode(look.mode === 'guide' ? 'follow' : look.mode === 'follow' ? 'stay' : 'guide')}>
                  {look.mode === 'guide' ? 'Follow my cursor' : look.mode === 'follow' ? 'Stay put' : 'Walk me through'}
                </button>
              ) : null}
              <button type="button" role="menuitem" onClick={() => { setPanel(false); softNavigate('/nex', (h) => router.push(h)); }}>Customise me</button>
              <button type="button" role="menuitem" onClick={hide}>Hide</button>
            </div>
          ) : null}
        </div>
      </div>

      {tour ? (
        <div className={`nori-tourbar${compact ? ' is-compact' : ''}`} role="toolbar" aria-label="Site tour">
          <span className="nori-tb-step"><b>{String(tour.i + 1).padStart(2, '0')}</b>/{String(total).padStart(2, '0')}<em>{steps.current[tour.i]?.label}</em></span>
          <span className="nori-tb-dots" aria-hidden="true">{steps.current.map((s, i) => <i key={s.label} className={i < tour.i ? 'done' : i === tour.i ? 'on' : ''} />)}</span>
          <button type="button" onClick={pauseTour}>{tour.paused ? 'Resume' : 'Pause'}</button>
          <button type="button" onClick={nextStep}>Next</button>
          <button type="button" onClick={toggleVoice} aria-pressed={!voice}>{voice ? 'Mute' : 'Unmute'}</button>
          <button type="button" className="is-end" onClick={endTour}>End tour</button>
        </div>
      ) : null}
    </>
  );
};

export default OrbBuddy;

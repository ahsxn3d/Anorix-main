'use client';

/**
 * Process: a pinned, scroll-scrubbed 3D card stack. The section sticks for the length of its
 * track; ScrollTrigger (Lenis-synced through the shared ticker) maps scroll to a progress
 * 0..3 and every card's transform is a pure function of it, so it is exact in both directions.
 * Top card opens + tilts (sheen follows the tilt), then wipes up and away to reveal the next.
 * Transforms/opacity only. Reduced motion: plain list with a fade.
 */
import React, { useEffect, useRef } from 'react';
import { loadGsap, whenSettled } from '../site/gsap';
import { ProcessEnv, type EnvState } from './ProcessEnv';

export type Step = { n: string; when: string; title: string; desc: string; out: string[] };

const ICONS: React.ReactNode[] = [
  // discover: magnifier over a brief
  <svg key="d" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="7" y="6" width="24" height="31" rx="3" /><path d="M13 14h12M13 20h8" /><circle cx="31" cy="30" r="7" /><path d="m36 35 6 6" /></svg>,
  // design: pen nib on a grid
  <svg key="s" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M24 5 36 22 24 43 12 22Z" /><circle cx="24" cy="24" r="3" /><path d="M24 5v16" /></svg>,
  // build: code brackets
  <svg key="b" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 14-10 10 10 10M32 14l10 10-10 10M27 9l-6 30" /></svg>,
  // launch: rocket
  <svg key="l" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M24 4c7 5 10 13 9 23l-4 5h-10l-4-5C14 17 17 9 24 4Z" /><circle cx="24" cy="18" r="3.5" /><path d="M15 27l-5 7 7-1M33 27l5 7-7-1M21 37l3 7 3-7" /></svg>,
];

const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t: number) => t * t * (3 - 2 * t);
const easeIn = (t: number) => t * t * t;

export const ProcessStack: React.FC<{ steps: Step[] }> = ({ steps }) => {
  const track = useRef<HTMLDivElement>(null);
  const env = useRef<EnvState>({ p: 0, glow: 0, vel: 0 });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = Array.from(el.querySelectorAll<HTMLElement>('.ps-card'));
    const dots = Array.from(el.querySelectorAll<HTMLElement>('.ps-dot'));
    const fill = el.querySelector<HTMLElement>('.ps-bar-fill');
    const count = el.querySelector<HTMLElement>('.ps-count-n');

    if (reduced) {
      el.classList.add('ps-reduced');
      const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')), { threshold: 0.2 });
      cards.forEach((c) => io.observe(c));
      return () => io.disconnect();
    }

    let killed = false;
    let st: { kill: () => void } | null = null;
    const mobile = () => window.innerWidth < 768;
    let lastIdx = -1;

    let lastProg = 0;
    const render = (prog: number) => {
      const n = cards.length;
      env.current.vel += (prog - lastProg) * 6; lastProg = prog;
      let maxGlow = 0;
      const p = prog * (n - 1); // 0..3 : card k is active over [k, k+1]
      const m = mobile();
      const tilt = m ? 0.45 : 1;
      const vh = window.innerHeight;
      cards.forEach((c, k) => {
        const local = p - k;
        let ty = 0, tz = 0, sc = 1, rx = 0, ry = 0, op = 1, glow = 0;
        if (local < 0) {
          // waiting in the stack: deeper = lower, smaller, further back
          const d = Math.min(-local, 3.2);
          ty = d * (m ? 16 : 26); tz = -d * 90; sc = 1 - d * 0.05; op = clamp01(1.25 - d * 0.32);
          // as it rises to the top it already leans toward the viewer a touch
          const rise = clamp01(1 - d);
          rx = rise * -2 * tilt;
        } else if (local <= 1 && k < n - 1) {
          // open + tilt, then wipe up and away
          const open = ease(clamp01(local / 0.5));
          const wipe = easeIn(clamp01((local - 0.45) / 0.55));
          rx = (open * 12 - wipe * 28) * tilt; ry = (open * -9 + wipe * 6) * tilt;
          tz = open * 70 - wipe * 40; sc = 1 + open * 0.02;
          ty = -wipe * (vh * 0.95 + 120);
          glow = open * (1 - wipe);
          op = 1 - clamp01((local - 0.88) / 0.12);
        } else if (k === n - 1 && local >= 0) {
          // last card: opens and stays, tilt settles flat at the end
          const open = ease(clamp01(local / 0.5));
          rx = open * 6 * tilt; ry = -open * 4 * tilt; tz = open * 40; glow = open;
        } else { op = 0; ty = -vh; }
        c.style.transform = `perspective(${m ? 1100 : 1600}px) translate3d(0, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        c.style.opacity = op.toFixed(3);
        // sheen + light follow the tilt
        c.style.setProperty('--sx', `${(50 - ry * 4).toFixed(1)}%`);
        c.style.setProperty('--sy', `${(30 - rx * 3).toFixed(1)}%`);
        c.style.setProperty('--glow', glow.toFixed(3));
        // light sweep across the card face as it opens
        c.style.setProperty('--sw', `${(-40 + clamp01(local + 0.4) * 180).toFixed(1)}%`);
        if (glow > maxGlow) maxGlow = glow;
        c.style.zIndex = String(n - k);
      });
      env.current.p = p; env.current.glow = maxGlow;
      const idx = Math.min(n - 1, Math.floor(p + 0.55));
      if (fill) fill.style.transform = `scaleX(${(p / (n - 1)).toFixed(4)})`;
      if (idx !== lastIdx) {
        lastIdx = idx;
        dots.forEach((d, i) => { d.classList.toggle('is-on', i <= idx); d.classList.toggle('is-cur', i === idx); });
        if (count) count.textContent = String(idx + 1).padStart(2, '0');
      }
    };
    render(0);

    whenSettled().then(loadGsap).then(({ ScrollTrigger }) => {
      if (killed) return;
      st = ScrollTrigger.create({
        trigger: el, start: 'top top', end: 'bottom bottom', scrub: true,
        onUpdate: (self) => render(self.progress),
        onRefresh: (self) => render(self.progress),
      });
    });
    const onResize = () => render(lastIdx < 0 ? 0 : (st as unknown as { progress?: number })?.progress ?? 0);
    window.addEventListener('resize', onResize);
    return () => { killed = true; st?.kill(); window.removeEventListener('resize', onResize); };
  }, [steps.length]);

  return (
    <div className="ps-track" ref={track} style={{ '--ps-n': steps.length } as React.CSSProperties}>
      <div className="ps-pin">
        <ProcessEnv state={env} />
        <div className="ps-vignette" aria-hidden="true" />
        <div className="ps-progress" aria-hidden="true">
          <span className="ps-count"><span className="ps-count-n">01</span> / {String(steps.length).padStart(2, '0')}</span>
          <span className="ps-bar"><span className="ps-bar-fill" /></span>
          <span className="ps-dots">{steps.map((s, i) => <span key={s.n} className={`ps-dot${i === 0 ? ' is-on is-cur' : ''}`}>{s.title}</span>)}</span>
        </div>
        <ol className="ps-stage">
          {steps.map((st, k) => (
            <li key={st.n} className="ps-card" style={{ zIndex: steps.length - k }}>
              <div className="ps-card-in">
                <span className="ps-sheen" aria-hidden="true" />
                <div className="ps-top">
                  <span className="ps-num" aria-hidden="true">{st.n}</span>
                  <span className="ps-icon" aria-hidden="true">{ICONS[k % ICONS.length]}</span>
                </div>
                <div className="ps-body">
                  <span className="ah-label ps-when">{st.when}</span>
                  <h3 className="ps-title">{st.title}</h3>
                  <p className="ps-desc">{st.desc}</p>
                  <ul className="ps-out" aria-label={`${st.title} deliverables`}>
                    {st.out.map((o) => <li key={o}>{o}</li>)}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

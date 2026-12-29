'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Page, AboutContent, ProofMetricCard } from '../types';
import { Btn, Split, Kicker } from '../components/v6/r3/ui';
import { MailLink } from '../components/site/MailLink';
import { tilt, untilt, useScrollProgress } from '../components/v6/r3/Home';
import { PixelBand } from '../components/home5/PixelBand';
import { ScrollPhaseRail, ABOUT_PHASES } from '../components/site/ScrollPhaseRail';
import { LOGOS } from '../data/logos';
import { sfx } from '../lib/sfx';
import '../components/home5/home5.css';

/* Only facts Ahsan has confirmed: Muhammad Ahsan Javed (Ahsan), 16. No stats, clients, awards or years. */
interface AboutPageProps { setCurrentPage?: (page: Page) => void; aboutContent?: AboutContent; proofMetrics?: ProofMetricCard[]; contactEmail?: string; portfolioUrl?: string; isSignedIn?: boolean; setIsSignedIn?: (v: boolean) => void; openAuthModal?: () => void }

const STATEMENT = "I'm Ahsan, a designer and developer. I design and build websites with motion and 3D for people who want a site that feels like theirs, loads fast and is easy to run after launch.";
const DOING = [
  { n: '01', cat: 'Interface & Direction', t: 'Design', d: 'Layouts, typography, and motion systems worked out as custom UI in code before launch.', k: ['Custom UI in code', 'Type systems', 'Motion direction'], a: 'design' },
  { n: '02', cat: 'Front-end Engineering', t: 'Build', d: 'Fast, responsive front-ends in React and Next.js with clean, maintainable code you own outright.', k: ['React', 'Next.js', 'TypeScript'], a: 'code' },
  { n: '03', cat: 'Interactive WebGL', t: '3D & motion', d: 'Three.js / R3F scenes, WebGL and GLSL shaders, and scroll choreography tuned to stay silky smooth on normal laptops.', k: ['Three.js / R3F', 'WebGL & GLSL shaders', 'GSAP'], a: 'cube' },
  { n: '04', cat: 'Ship & Support', t: 'Launch', d: 'Deploy on Vercel, wire SEO & analytics properly, hand over keys, and stay on for early tweaks.', k: ['Vercel', 'SEO', 'Analytics'], a: 'launch' },
];
const PROCESS = [
  ['Talk', 'A short call or chat about what the site needs to do and who it is for.'],
  ['Scope + quote', 'Pages, features and a timeline in writing, with one fixed price.'],
  ['Design', 'The key screens as custom UI in code, so we agree on the look before building.'],
  ['Build', 'Code, motion and content, shared as a live preview link while it grows.'],
  ['Launch', 'Go live, hand over the code and accounts, and fix early issues.'],
];

/* Rich live micro-UI animations for the "What I do" dark viewports (pass-r5) */
const Anim: React.FC<{ a: string }> = ({ a }) => {
  if (a === 'design') return (
    <div className="r4-an ax-an-web" aria-hidden="true">
      <div className="ax-an-winbar">
        <i /><i /><i />
        <span className="ax-an-url">anorix.dev</span>
        <span className="ax-an-gauge">
          <svg viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="14" className="ax-an-g-bg" />
            <circle cx="18" cy="18" r="14" className="ax-an-g-fg" />
          </svg>
          <b>100</b>
        </span>
      </div>
      <div className="ax-an-hero">
        <span className="ax-an-h-pill" />
        <span className="ax-an-h-line" />
        <span className="ax-an-h-sub" />
      </div>
      <div className="ax-an-strip">
        <div className="ax-an-strip-track">
          <span /><span /><span /><span /><span /><span />
        </div>
      </div>
    </div>
  );
  if (a === 'code') return (
    <div className="r4-an ax-an-dash" aria-hidden="true">
      <div className="ax-an-d-top">
        <span className="ax-an-d-pill is-on">Overview</span>
        <span className="ax-an-d-pill">Orders</span>
        <span className="ax-an-d-live"><i />Live</span>
      </div>
      <svg className="ax-an-spark" viewBox="0 0 180 42" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ax-sp-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#44c5ab" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#44c5ab" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="ax-an-spark-area" d="M0 36 L26 30 L52 33 L82 20 L114 22 L144 10 L180 5 L180 42 L0 42 Z" fill="url(#ax-sp-fill)" />
        <path className="ax-an-spark-line" d="M0 36 L26 30 L52 33 L82 20 L114 22 L144 10 L180 5" />
      </svg>
      <div className="ax-an-rows">
        <div className="ax-an-row ax-an-row--1"><span>Queued</span><i /></div>
        <div className="ax-an-row ax-an-row--2"><span>Building</span><i /></div>
        <div className="ax-an-row ax-an-row--3"><span>Live</span><i /></div>
      </div>
    </div>
  );
  if (a === 'cube') return (
    <div className="r4-an ax-an-3d" aria-hidden="true">
      <div className="ax-an-grid-floor" />
      <div className="ax-an-orbit">
        <span className="ax-an-orb" />
        <span className="ax-an-ring" />
      </div>
      <div className="ax-an-tiltcard">
        <span />
        <i />
      </div>
      <span className="ax-an-cursor" />
    </div>
  );
  return (
    <div className="r4-an ax-an-pipe" aria-hidden="true">
      <div className="ax-an-pipe-track">
        <span className="ax-an-pipe-line"><i className="ax-an-pulse" /></span>
        <div className="ax-an-node ax-an-node--1"><b>Auth</b></div>
        <div className="ax-an-node ax-an-node--2"><b>Checkout</b></div>
        <div className="ax-an-node ax-an-node--3"><b>Paid ✓</b></div>
      </div>
      <div className="ax-an-invoice">
        <span className="ax-an-inv-lines"><i /><i /></span>
        <span className="ax-an-paid-stamp">PAID</span>
      </div>
    </div>
  );
};

/* 15. sticky statement: words sharpen from blur/dim as you scroll */
const Statement: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, 0.15, 0.85);
  const words = STATEMENT.split(' ');
  return (
    <section ref={ref} className="r4-say" aria-label="About me">
      <div className="r4-say-pin">
        <div className="r3-wrap">
          <p className="r4-say-k"><span>02</span><i />In short</p>
          <p className="r4-say-t">
            {words.map((w, i) => <span key={i} style={{ ['--w' as string]: (i / words.length).toFixed(3) }} className={/Ahsan|hand,|motion|3D,|theirs,/.test(w) ? 'is-hi' : ''}>{w} </span>)}
          </p>
        </div>
      </div>
    </section>
  );
};

/* 19. pinned timeline: SVG S-curve measured directly from live DOM bubble centers, rendered strictly underneath (z-index: 0) */
const Timeline: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [n, setN] = useState(0);
  const [curve, setCurve] = useState<{ w: number; h: number; d: string }>({
    w: 120,
    h: 600,
    d: 'M 32 60 C 32 120, 92 120, 92 180 C 92 240, 32 240, 32 300 C 32 360, 92 360, 92 420 C 92 480, 32 480, 32 540',
  });
  const prevRef = useRef(0);

  const cb = React.useCallback((p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    const next = clamped <= 0.02 ? 1 : Math.min(PROCESS.length, Math.floor(clamped * (PROCESS.length - 0.15) + 1));
    if (next > prevRef.current && next > 1) {
      sfx('step-pop');
    }
    prevRef.current = next;
    setN(next);
  }, []);
  useScrollProgress(ref, 0, 1, cb);

  useEffect(() => {
    const section = ref.current;
    const list = listRef.current;
    if (!section || !list) return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (mobile || reduce) return;
    const cards = Array.from(list.querySelectorAll<HTMLElement>('li'));
    const paint = () => {
      const rect = section.getBoundingClientRect();
      const run = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / run));
      const active = p * (cards.length - 1);
      cards.forEach((card, i) => {
        const d = i - active;
        const y = d * 118;
        const rot = Math.max(-1, Math.min(1, d)) * -32;
        const z = -Math.abs(d) * 90;
        const scale = 1 - Math.min(0.16, Math.abs(d) * 0.06);
        card.style.setProperty('transform', `translate3d(0, calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateX(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`, 'important');
        card.style.setProperty('opacity', String(Math.max(0.28, 1 - Math.abs(d) * 0.28)), 'important');
        card.style.boxShadow = `0 ${18 + Math.abs(rot)}px ${36 + Math.abs(d) * 18}px -24px rgba(0,0,0,${0.35 + Math.abs(d) * 0.08})`;
        card.style.zIndex = String(10 - Math.round(Math.abs(d) * 2));
      });
    };
    paint();
    window.addEventListener('scroll', paint, { passive: true });
    window.addEventListener('resize', paint);
    return () => {
      window.removeEventListener('scroll', paint);
      window.removeEventListener('resize', paint);
    };
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const lb = list.getBoundingClientRect();
      if (lb.height < 20) return;
      const dots = Array.from(list.querySelectorAll<HTMLElement>('.r4-tl-dot'));
      if (dots.length < 2) return;
      const pts = dots.map((dot) => {
        const db = dot.getBoundingClientRect();
        return {
          x: Math.round((db.left - lb.left + db.width / 2) * 10) / 10,
          y: Math.round((db.top - lb.top + db.height / 2) * 10) / 10,
        };
      });
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const midY = Math.round(((a.y + b.y) / 2) * 10) / 10;
        d += ` C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
      }
      setCurve({ w: Math.max(120, Math.round(lb.width)), h: Math.round(lb.height), d });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    window.addEventListener('resize', measure);
    const t = window.setTimeout(measure, 300);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.clearTimeout(t);
    };
  }, []);

  return (
    <section ref={ref} className="r4-tl" aria-label="Process">
      <div className="r4-tl-pin">
        <div className="r3-wrap r4-tl-in">
          <div className="r4-tl-side">
            <Kicker n="04">Process</Kicker>
            <h2 className="r3-h2">How a project <em>runs.</em></h2>
            <p className="r3-lead">Five steps, the same every time, so you always know what happens next.</p>
            <p className="r4-tl-count"><b>{String(Math.max(1, n)).padStart(2, '0')}</b><span>/ {String(PROCESS.length).padStart(2, '0')}</span></p>
          </div>
          <ol ref={listRef} className="r4-tl-list r4-tl-list--curved r4-tl-list--rolodex">
            <svg
              className="r4-tl-curve"
              viewBox={`0 0 ${curve.w} ${curve.h}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="ax-tl-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff6b4c" />
                  <stop offset="55%" stopColor="#ffb38a" />
                  <stop offset="100%" stopColor="#44c5ab" />
                </linearGradient>
              </defs>
              <path className="r4-tl-curve-bg" fill="none" d={curve.d} />
              <path className="r4-tl-curve-fg" fill="none" pathLength={100} d={curve.d} />
            </svg>
            {PROCESS.map(([t, d], i) => (
              <li
                key={t}
                className={i % 2 === 0 ? 'is-in-node' : 'is-out-node'}
                data-on={i < n ? '1' : undefined}
                data-cur={i === n - 1 ? '1' : undefined}
              >
                <span className="r4-tl-dot">{String(i + 1).padStart(2, '0')}</span>
                <div className="r4-tl-card"><h3>{t}</h3><p>{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

/* 16. continuous flow: each section rises/settles into place as it enters */
function useFlow(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const secs = Array.from(el.querySelectorAll<HTMLElement>('[data-flow]'));
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const s of secs) {
        const t = s.getBoundingClientRect().top;
        const e = Math.min(1, Math.max(0, (vh - t) / (vh * 0.7)));
        s.style.setProperty('--e', (e * e * (3 - 2 * e)).toFixed(3));
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [root]);
}

export const AboutPage: React.FC<AboutPageProps> = ({ aboutContent, portfolioUrl }) => {
  const portfolio = (portfolioUrl || '').trim();
  const root = useRef<HTMLDivElement>(null);
  useFlow(root);

  return (
    <div ref={root} className="ah-page v6-page r3-page r3-about">
      <ScrollPhaseRail phases={ABOUT_PHASES} label="About sections" />
      <section className="r3-phero r3-about-hero">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap r3-about-hero-in">
          <div>
            <p className="r3-kicker"><span>01</span><i />About</p>
            <h1 className="r3-d1 r3-anim"><Split text="Hi, I'm" /> <Split text="Ahsan." accent={['Ahsan.']} start={7} /></h1>
            <p className="r3-about-big" data-r>I design and build websites with motion and 3D for people who want their site to feel like theirs.</p>
            <dl className="r3-facts" data-r>
              <div><dt>Name</dt><dd>Muhammad Ahsan Javed</dd></div>
              <div><dt>Goes by</dt><dd>Ahsan</dd></div>
              <div><dt>Age</dt><dd>16</dd></div>
              <div><dt>Based in</dt><dd>Remote, worldwide</dd></div>
              {portfolio ? (
                <div><dt>Portfolio</dt><dd><a href={portfolio} target="_blank" rel="noopener noreferrer">ahsan.dev</a></dd></div>
              ) : null}
            </dl>
          </div>
          <figure className="r3-photo" data-r>
            <div className="r3-photo-frame">
              <span className="r3-photo-ph" aria-hidden="true">A</span>
              <span className="r3-photo-label">Photo placeholder · portrait of Ahsan coming soon</span>
            </div>
            <figcaption>Ahsan</figcaption>
          </figure>
        </div>
      </section>


      <Statement />

      <PixelBand dir="in" />
      <section className="r3-sec r3-light r4-doing ax-doing-editorial" data-flow>
        <div className="r3-wrap">
          <div className="ax-doing-head">
            <div>
              <Kicker n="03" light>What I do</Kicker>
              <h2 className="r3-h2" data-r>Every step, <em>one conversation</em>.</h2>
            </div>
            <p className="ax-doing-sub">
              Design, engineering, 3D motion, and launch handled by the same person — zero agency handoff lag.
            </p>
          </div>
          <div className="ax-doing-grid">
            {DOING.map((c, i) => (
              <div key={c.n} className="r4-cell" data-r style={{ ['--i' as string]: i }}>
                <article className="ax-doing-card r4-card" onPointerMove={tilt} onPointerLeave={untilt}>
                  <span className="r4-sweep" aria-hidden="true" />
                  <div className="ax-doing-top">
                    <span className="ax-doing-num">{c.n}</span>
                    <span className="ax-doing-cat">{c.cat}</span>
                    <span className="ax-doing-arr" aria-hidden="true">↗</span>
                  </div>
                  <div className="ax-doing-body">
                    <div className="ax-doing-copy">
                      <h3>{c.t}</h3>
                      <p>{c.d}</p>
                    </div>
                    <div className="ax-doing-stage">
                      <Anim a={c.a} />
                    </div>
                  </div>
                  <div className="ax-doing-foot">
                    <ul className="ax-doing-tags">
                      {c.k.map((k) => <li key={k}>{k}</li>)}
                    </ul>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>
      <PixelBand dir="out" />

      <Timeline />

      <PixelBand dir="in" />
      <section className="r3-sec r3-light r4-logos-sec" data-flow>
        <div className="r3-wrap">
          <Kicker n="05" light>Tools</Kicker>
          <h2 className="r3-h2" data-r>What I build <em>with.</em></h2>
          <ul className="r4-logos">
            {LOGOS.filter((l) => l.name !== 'Blender').map((l, i) => {
              const glow = l.hex.toLowerCase() === '#000000' || l.hex.toLowerCase() === '#0e1128' ? '#ff6b4c' : l.hex;
              return (
                <li key={l.name} className="r4-cell" data-r style={{ ['--i' as string]: i % 4 }}>
                  <div className="r4-logo" onPointerMove={tilt} onPointerLeave={untilt} style={{ ['--brand' as string]: l.hex, ['--glow' as string]: glow }}>
                    <span className="r4-sweep" aria-hidden="true" />
                    <span className="r4-logo-glow" aria-hidden="true" />
                    <svg viewBox="0 0 24 24" role="img" aria-label={`${l.name} logo`}><path d={l.path} /></svg>
                    <b>{l.name}</b><small>{l.role}</small>
                  </div>
                </li>
              );
            })}
            <li className="r4-cell" data-r style={{ ['--i' as string]: 3 }}>
              <div className="r4-logo r4-logo--more" onPointerMove={tilt} onPointerLeave={untilt} style={{ ['--glow' as string]: '#ff6b4c', ['--brand' as string]: '#ff6b4c' }}>
                <span className="r4-sweep" aria-hidden="true" /><span className="r4-logo-glow" aria-hidden="true" />
                <b>And more</b><small>Lenis, React Three Fiber, Node.js</small>
              </div>
            </li>
          </ul>
          <p className="r4-logos-note">Logos are trademarks of their owners, shown to list the tools I use.</p>
        </div>
      </section>
      <PixelBand dir="out" />

      <section className="r3-endcta" data-flow>
        <div className="r3-wrap r3-endcta-in">
          <h2 className="r3-h2">Want to work <em>together?</em></h2>
          <div className="r3-endcta-acts">
            <Btn href="/contact" label="Start a project" variant="solid" size="lg" arrow cursor="Go" />
            <MailLink className="r3-btn r3-edge r3-btn--ghost r3-btn--lg" showAddress aria-label="Email Ahsan" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;


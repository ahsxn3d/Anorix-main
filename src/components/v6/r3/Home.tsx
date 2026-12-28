'use client';
/**
 * Round-3 home sections: Hero, Services ("I design and build"), Work, Plans, Brief (CTA).
 * Animation: CSS transitions triggered by the shared [data-r] observer, plus one GSAP timeline
 * for the hero split-text. Transforms and opacity only.
 */
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { softNavigate } from '../../site/navigate';
import { loadGsap } from '../../site/gsap';
import type { DeploymentProduct } from '../../../types';
import { usd, type Tier } from '../../../lib/pricing';
import type { HomeHero, ServiceItem } from '../../../lib/cms-types';
import { Btn, Split, Kicker } from './ui';
import { CustomScopeCard } from '../../site/CustomScopeCard';
import { MailLink } from '../../site/MailLink';
import { workHref } from '../../../data/studio-demos';
import { HeroRibbon } from '../../site/HeroRibbon';

const nav = (router: ReturnType<typeof useRouter>, href: string) => softNavigate(href, (h) => router.push(h));
const pad = (n: number) => String(n).padStart(2, '0');
const Arrow = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M13 3H5.5M13 3V10.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;


/* Rotating accent word with a progress-timer underline (whole-word mask swap, fill runs 0 -> 1, then the word swaps).
   The loop only runs while the hero is on screen and the tab is visible. Reduced motion: first word, full underline. */
const ROT_DEFAULT = ['alive', 'effortless', 'fast', 'modern', 'yours'];
const SWAP_MS = 350, FILL_MS = 2600;
export const RotWord: React.FC<{ words: string[]; start: boolean }> = ({ words, start }) => {
  const [st, setSt] = useState({ i: 0, p: -1 });
  const [w, setW] = useState<number | undefined>(undefined);
  const [still, setStill] = useState(false);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const root = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLElement>(null);

  // timer: rAF accumulates time only while visible; fill is written straight to the DOM (no per-frame renders)
  useEffect(() => {
    if (!start) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setStill(true); if (fill.current) fill.current.style.transform = 'scaleX(1)'; return; }
    const el = root.current;
    let onScreen = true, raf = 0, last = 0, t = 0;
    let phase: 'fill' | 'out' = 'fill';
    const frame = (now: number) => {
      t += Math.min(64, now - last); last = now;
      if (phase === 'fill') {
        const f = Math.min(1, Math.max(0, t / FILL_MS));
        if (fill.current) fill.current.style.transform = `scaleX(${f.toFixed(4)})`;
        if (t >= FILL_MS) {
          t = 0;
          phase = 'out';
          if (fill.current) fill.current.style.transform = 'scaleX(0)';
          setSt((s) => ({ i: -1, p: s.i }));
        }
      } else if (t >= SWAP_MS) {
        t = 0;
        phase = 'fill';
        setSt((s) => ({ i: (Math.max(0, s.p) + 1) % words.length, p: -1 }));
      }
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      const go = onScreen && !document.hidden;
      if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    if (el) io.observe(el);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); cancelAnimationFrame(raf); };
  }, [start, words.length]);

  // track/mask width follows the current word (animated in CSS)
  useEffect(() => {
    const el = refs.current[st.i];
    if (!el) return;
    const measure = () => {
      // Size the box to the current word only. Mask padding is pulled back
      // with negative margins so glyphs can overflow without pushing the period.
      const range = document.createRange();
      range.selectNodeContents(el);
      let width = 0;
      for (const rect of Array.from(range.getClientRects())) width = Math.max(width, rect.width);
      if (!width) width = el.getBoundingClientRect().width;
      setW(Math.round(width * 100) / 100);
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener('resize', measure);
  }, [st.i]);

  return (
    <span className={`r3-rotw ${start ? 'is-on' : ''} ${still ? 'is-still' : ''}`}>
      <span ref={root} className="r3-rot" style={{ width: w }}>
        <span className="r3-rot-mask">
          {words.map((word, k) => (
            <span key={word} ref={(n) => { refs.current[k] = n; }} className={`r3-rot-w ${k === st.i ? 'is-in' : ''} ${k === st.p ? 'is-out' : ''}`}>{word}{k < words.length - 1 ? ' ' : ''}</span>
          ))}
        </span>
        <span className="r3-rot-track" aria-hidden="true"><i ref={fill} className="r3-rot-fill" /></span>
      </span>
      <span className="r3-rot-dot">.</span>
    </span>
  );
};

/* ================================ HERO ================================ */
export const Hero: React.FC<{ line1: string; line2: string; sub: string; hero?: HomeHero }> = ({ line1, line2, sub, hero }) => {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  const l2 = line2.trim().replace(/[.!]$/, '');
  const [rotOn, setRotOn] = useState(false);
  const words = (hero?.rotatingWords?.length ? hero.rotatingWords : [l2, ...ROT_DEFAULT.filter((x) => x !== l2.toLowerCase())]).slice(0, 6);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let killed = false, ran = false;
    const run = async () => {
      if (ran || killed) return;
      ran = true;
      if (reduce) { el.classList.add('is-in'); setRotOn(true); return; }
      const { gsap } = await loadGsap();
      if (killed) return;
      const chars = el.querySelectorAll<HTMLElement>('.r3-hero-h1 .r3-c > span');
      const fade = el.querySelectorAll<HTMLElement>('.r3-hero-fade');
      const tl = gsap.timeline({ onComplete: () => el.classList.add('is-in') });
      tl.set(el, { visibility: 'visible' })
        .fromTo(chars, { y: 0, yPercent: 118, rotate: 6 }, { y: 0, yPercent: 0, rotate: 0, duration: 1.05, ease: 'expo.out', stagger: 0.022 }, 0)
        .call(() => setRotOn(true), undefined, 0.3)
        .fromTo(fade, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }, 0.35);
    };
    const html = document.documentElement;
    if (html.classList.contains('ah-intro-lock') || html.classList.contains('ah-intro-pending')) {
      const on = () => window.setTimeout(run, 120);
      window.addEventListener('ah:intro-exit', on, { once: true });
      const t = window.setTimeout(run, 3200);
      return () => { killed = true; window.removeEventListener('ah:intro-exit', on); clearTimeout(t); };
    }
    run();
    return () => { killed = true; };
  }, []);

  return (
    <section ref={root} className="ah-hero ah-bleed r3-hero" id="top" data-section="hero">
      <div className="ah-glow" aria-hidden="true" />
      <div className="ax-hero-depth" aria-hidden="true" />
      <HeroRibbon tone="soft" />
      <div className="r3-hero-in">
        <p className="r3-hero-badge r3-hero-fade"><span className="r3-dot" aria-hidden="true" />{hero?.badge || "Solo developer · Websites, 3D & motion"}</p>
        <h1 className="r3-hero-h1" aria-label={`${line1} ${l2}.`}>
          <span className="ah-sr-only">{`${line1} ${l2}.`}</span>
          <span className="r3-hero-l1" aria-hidden="true"><Split text={line1} /></span>
          {' '}
          <span className="r3-hero-l2" aria-hidden="true"><RotWord words={words} start={rotOn} /></span>
        </h1>
        <p className="r3-hero-sub r3-hero-fade">{sub}</p>
        <div className="r3-hero-ctas r3-hero-fade">
          <Btn label={hero?.primaryCta || "Start a project"} variant="cream" size="lg" arrow onClick={() => nav(router, '/contact')} cursor="Go" />
          <Btn label={hero?.secondaryCta || "See the work"} variant="ghost" size="lg" onClick={() => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })} />
        </div>
        <ul className="r3-hero-trust r3-hero-fade" aria-label="How I work">
          {(hero?.trust?.length ? hero.trust : ["Fixed quote before you pay", "You own the code", "Direct line to the developer"]).map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className="r3-hero-foot r3-hero-fade" aria-hidden="true">
        <span>{hero?.footLeft || "Next.js · React · Three.js · GSAP"}</span>
        <span className="r3-hero-cue"><i />{hero?.footCue || "Scroll"}</span>
        <span>{hero?.footRight || "Remote → worldwide"}</span>
      </div>
    </section>
  );
};

/* ============================ SERVICES ============================ */
const SERVICES = [
  { n: '01', t: 'Marketing sites', d: 'Landing pages and company sites with a clear story, sharp type and scroll motion that guides the eye.', g: ['Custom UI in code', 'Next.js build', 'SEO basics', 'Analytics'] },
  { n: '02', t: 'Dashboards', d: 'Client areas, admin panels and internal tools: forms, auth and a database, built to be used every day.', g: ['Auth & roles', 'CMS / admin', 'Forms + DB', 'Clean UI states'] },
  { n: '03', t: 'Interactive 3D', d: 'A live WebGL scene, product spin or motion piece that loads fast and holds 60fps on normal laptops.', g: ['Three.js / R3F', 'WebGL & GLSL shaders', 'GSAP motion', 'Perf pass'] },
  { n: '04', t: 'Productized niche sites', d: 'A fixed-price website package for one kind of business, with a clear scope and a set price.', g: ['Fixed price', 'One niche', 'Clear scope', 'Launch-ready pages'] },
];

export const Services: React.FC<{ items?: ServiceItem[] }> = ({ items }) => {
  const [on, setOn] = useState(0);
  const list = (items && items.length ? items : SERVICES).map((s, i) => ('t' in s ? s : { n: String(i + 1).padStart(2, '0'), t: s.title, d: s.description, g: s.points }));

  return (
    <section className="r3-sec r3-svc" id="services" aria-label="What I do">
      <div className="r3-wrap">
        <div className="r3-svc-head">
          <Kicker n="02">What I do</Kicker>
          <h2 className="r3-h2" data-r>I design and build <em>the whole thing,</em> from first sketch to launch.</h2>
          <p className="r3-lead" data-r>From the first sketch to launch day, and all the small details in between.</p>
        </div>

        <div className="r3-svc-list" role="list">
          {list.map((s, i) => (
            <div
              key={s.n}
              role="listitem"
              className="r3-svc-row"
              data-on={on === i ? '1' : undefined}
              data-r
              style={{ ['--i' as string]: i }}
              onMouseEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              onClick={() => setOn(i)}
              tabIndex={0}
            >
              <span className="r3-svc-n">{s.n}</span>
              <div className="r3-svc-content">
                <h3 className="r3-svc-t">{s.t}</h3>
                <div className="r3-svc-body">
                  <div>
                    <p>{s.d}</p>
                    <ul>{s.g.map((g) => <li key={g}>{g}</li>)}</ul>
                  </div>
                </div>
              </div>
              <span className="r3-svc-plus" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export function useScrollProgress<T extends HTMLElement>(ref: React.RefObject<T | null>, start = 0.85, end = 0.3, cb?: (p: number) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      // 0 when the element's top hits `start` of the viewport, 1 when its bottom passes `end`
      const a = vh * start, b = vh * end - r.height;
      const p = Math.min(1, Math.max(0, (a - r.top) / Math.max(1, a - b)));
      el.style.setProperty('--p', p.toFixed(4));
      cb?.(p);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ref, start, end, cb]);
}

/* ============================== WORK ============================== */
const img = (p: DeploymentProduct) => p.coverImageUrl || p.thumbnailUrl || p.thumbnail || '';

export const WorkRow: React.FC<{ items: DeploymentProduct[]; total: number }> = ({ items, total }) => {
  const router = useRouter();
  const list = items.slice(0, 5);
  const solo = list.length === 1;
  const open = (p: DeploymentProduct) => nav(router, workHref(p));
  if (!list.length) return null; // no published work: no empty section
  return (
    <section className="r3-sec r3-work" id="work" aria-label="Selected work">
      <div className="r3-wrap">
        <div className={`r3-work-head ${solo ? 'is-solo' : ''}`}>
          <div>
            <Kicker n="03">Selected work</Kicker>
            <h2 className="r3-h2" data-r>Work worth <em>a closer look.</em></h2>
          </div>
          <div className="r3-work-side" data-r>
            <Btn
              label={solo ? 'View project' : `All ${total} projects`}
              variant="ghost"
              arrow
              onClick={() => nav(router, solo ? workHref(list[0]) : '/work')}
            />
          </div>
        </div>
        <div className={`r3-work-grid ${solo ? 'is-solo' : ''}`}>
          {list.map((p, i) => (
            <div key={p.id} className={`r3-wcell r3-wcard--${i}${solo ? ' is-solo' : ''}`} data-r style={{ ['--i' as string]: i % 3 }}>
            <article className="r3-wcard" onPointerMove={tilt} onPointerLeave={untilt}>
              <span className="r4-sweep" aria-hidden="true" />
              <button type="button" className="r3-wcard-hit" onClick={() => open(p)} aria-label={`Open ${p.title}`} data-cursor="View" />
              <div className="r3-wcard-media">
                {img(p) ? <Image src={img(p)} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" /> : null}
              </div>
              <div className="r3-wcard-info">
                <span className="r3-wcard-n">{pad(i + 1)}</span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.shortDescription}</p>
                </div>
                <div className="r3-wcard-tags">
                  <span className="r3-tag">{p.category || "Demo"}</span>
                  {(p.techStack || []).slice(0, 2).map((t) => <span key={t} className="r3-chip">{t}</span>)}
                </div>
                <span className="r3-wcard-go" aria-hidden="true"><Arrow /></span>
              </div>
            </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================== PLANS ============================== */
const BEST: Record<string, string> = {
  standard: 'Launching a product, a studio or a personal brand.',
  pro: 'Teams that need a CMS, accounts or a dashboard.',
  premium: 'Brands that want live 3D and custom systems.',
};

export const tilt = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
  el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  el.style.setProperty('--rx', `${((0.5 - py) * 5).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${((px - 0.5) * 7).toFixed(2)}deg`);
};
export const untilt = (e: React.PointerEvent<HTMLElement>) => { const s = e.currentTarget.style; s.setProperty('--rx', '0deg'); s.setProperty('--ry', '0deg'); };

export const PlanCard: React.FC<{ t: Tier; i: number; feature?: boolean; full?: boolean }> = ({ t, i, feature, full }) => (
  <div className="r3-plan-cell" data-r style={{ ['--i' as string]: i }}>
  <article className={`r3-plan ${feature ? 'is-feature' : ''}`} onPointerMove={tilt} onPointerLeave={untilt}>
    <span className="r3-plan-glow" aria-hidden="true" />
    <span className="r4-sweep" aria-hidden="true" />
    <header className="r3-plan-top">
      <span className="r3-plan-n">{pad(i + 1)}</span>
      <h3>{t.name}</h3>
      {feature ? <span className="r3-plan-flag">Recommended</span> : null}
    </header>
    <p className="r3-plan-pitch">{t.pitch}</p>
    <p className="r3-plan-price">{t.from ? <><small>from</small><b>{usd(t.from)}</b></> : <b className="is-tbd">Custom quote</b>}</p>
    <dl className="r3-plan-meta">
      <div><dt>Timeline</dt><dd>{t.weeks}</dd></div>
      <div><dt>Best for</dt><dd>{BEST[t.id] || 'Scoped on a call.'}</dd></div>
    </dl>
    <ul className="r3-plan-list">{(t.includes || []).map((x) => <li key={x}>{x}</li>)}</ul>
    <Btn href={`/contact?package=${t.id}`} label={t.ctaLabel || `Start with ${t.name}`} variant={feature ? 'solid' : 'line-ink'} arrow className="r3-plan-cta" />
  </article>
  </div>
);

export const Plans: React.FC<{ tiers: Tier[] }> = ({ tiers }) => {
  const router = useRouter();
  const list = tiers.slice(0, 3);
  return (
    <section className="r3-sec r3-plans r3-light" id="pricing" aria-label="Pricing">
      <div className="r3-wrap">
        <div className="r3-plans-head">
          <Kicker n="04" light>Pricing</Kicker>
          <h2 className="r3-h2" data-r>Clear starting prices. <em>A fixed quote</em> before you pay.</h2>
          <p className="r3-lead" data-r>Pick the closest package. After a short call you get one fixed price for your exact scope.</p>
        </div>
        <div className="r3-plans-grid r3-pp-grid">
          {list.map((t, i) => <PlanCard key={t.id} t={t} i={i} feature={t.recommended ?? t.id === 'pro'} />)}
          <CustomScopeCard />
        </div>
        <div className="r3-plans-foot r3-plans-foot--clean" data-r>
          <ul className="r3-plans-promise">
            <li>Fixed quote, no hourly surprises</li>
            <li>Scope agreed in writing</li>
            <li>Full code ownership</li>
          </ul>
          <Btn label="Compare packages" variant="ink" arrow onClick={() => nav(router, '/pricing')} />
        </div>
      </div>
    </section>
  );
};

/* ============================== BRIEF CTA ============================== */
export const Brief: React.FC<{ email?: string; whatsApp?: string }> = ({ whatsApp = 'https://wa.me/923284992759' }) => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [idea, setIdea] = useState('');
  const [err, setErr] = useState('');
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr('Add a valid email so I can reply.'); return; }
    setErr('');
    const q = new URLSearchParams({ email: email.trim() });
    if (idea.trim()) q.set('msg', idea.trim());
    nav(router, `/contact?${q.toString()}`);
  };
  return (
    <section className="r3-sec r3-brief" id="start" aria-label="Start a project">
      <div className="r3-wrap">
        {/* Op 1: one clean infinite marquee on the homepage (the second, reversed row was removed) */}
        <div className="r3-brief-grid">
          <div className="r3-brief-copy">
            <Kicker n="06">Start a project</Kicker>
            <h2 className="r3-brief-h" data-r>Got a site in your head? <em>Let&apos;s build it.</em></h2>
            <p className="r3-lead" data-r>Leave your email and one line about the idea. You will land on the full brief with this already filled in.</p>
            <ul className="r3-brief-chan" data-r>
              <li><MailLink showAddress /></li>
              <li><a href={whatsApp} target="_blank" rel="noopener noreferrer">WhatsApp<Arrow /></a></li>
            </ul>
          </div>
          <form className="r3-form r3-brief-form" onSubmit={send} noValidate data-r>
            <p className="r3-form-top"><span>New brief</span><span>01 / 02</span></p>
            <label className="r3-field">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder=" " autoComplete="email" required />
              <span>Your email</span>
            </label>
            <label className="r3-field">
              <input value={idea} onChange={(e) => setIdea(e.target.value)} placeholder=" " maxLength={160} />
              <span>What are you building? (one line)</span>
            </label>
            {err ? <p className="r3-err" role="alert">{err}</p> : null}
            <div className="r3-form-send">
              <Btn type="submit" label="Continue the brief" variant="solid" size="lg" arrow cursor="Go" />
              <Link href="/pricing" className="r3-textlink">or see pricing first</Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};



'use client';

/**
 * Hero depth layers for the homepage only.
 * Night scene sits behind HeroOrb, dust and rays sit around it, and cloud layers
 * fly past on scroll. Hero copy, buttons, and layout stay untouched.
 */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { scrollHooks } from '../SmoothScroll';
import './hero-depth.css';

const SCENE = '/footer/night-mountains.webp';
const CORAL = '255, 107, 76';
const CREAM = '255, 253, 226';

type Speck = { x: number; y: number; z: number; r: number; a: number; vx: number; vy: number; cream: boolean };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

function heroProgress(hero: HTMLElement) {
  const rect = hero.getBoundingClientRect();
  const run = Math.max(1, hero.offsetHeight - window.innerHeight);
  return clamp(-rect.top / run);
}

function ensurePin(hero: HTMLElement) {
  const existing = hero.querySelector<HTMLElement>(':scope > .ax-hd-pin');
  if (existing) return existing;
  const pin = document.createElement('div');
  pin.className = 'ax-hd-pin';
  hero.classList.add('ax-hd-run');
  while (hero.firstChild) pin.appendChild(hero.firstChild);
  hero.appendChild(pin);
  return pin;
}

export const HeroDepth: React.FC = () => {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let raf = 0;
    let tries = 0;
    const find = () => {
      const hero = document.querySelector<HTMLElement>('.ah-home .r3-hero');
      if (!hero) {
        if (tries++ < 160) raf = requestAnimationFrame(find);
        return;
      }
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setHost(reduce ? hero : ensurePin(hero));
    };
    find();
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!host) return null;
  return createPortal(<DepthStage hero={host} />, host);
};

const DepthStage: React.FC<{ hero: HTMLElement }> = ({ hero }) => {
  const nightRef = useRef<HTMLDivElement>(null);
  const shotRef = useRef<HTMLImageElement>(null);
  const farRef = useRef<HTMLCanvasElement>(null);
  const nearRef = useRef<HTMLCanvasElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const cloudRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const night = nightRef.current;
    const shot = shotRef.current;
    const far = farRef.current;
    const near = nearRef.current;
    const dust = dustRef.current;
    const clouds = cloudRef.current;
    if (!night || !shot || !far || !near) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    const line1 = hero.querySelector<HTMLElement>('.r3-hero-l1');
    const line2 = hero.querySelector<HTMLElement>('.r3-hero-l2');
    const headline = hero.querySelector<HTMLElement>('.r3-hero-h1');
    const shards = Array.from(hero.querySelectorAll<HTMLElement>('.ax-hd-shard'));
    const stage = hero.closest('.r3-hero') || hero;

    const bake = (blur: number, bright: number) => {
      const rect = hero.getBoundingClientRect();
      const bw = Math.max(1, Math.round(rect.width));
      const bh = Math.max(1, Math.round(rect.height));
      const canvas = document.createElement('canvas');
      // bake below display DPR: the scene is soft, and this keeps the blur cheap
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(bw * scale);
      canvas.height = Math.round(bh * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx || !shot.naturalWidth) return null;
      ctx.filter = `blur(${blur * scale}px) brightness(${bright})`;
      const cover = Math.max(canvas.width / shot.naturalWidth, canvas.height / shot.naturalHeight) * 1.08;
      const dw = shot.naturalWidth * cover;
      const dh = shot.naturalHeight * cover;
      ctx.drawImage(shot, (canvas.width - dw) / 2, (canvas.height - dh) * 0.42, dw, dh);
      return canvas;
    };

    const paintBake = (target: HTMLCanvasElement, source: HTMLCanvasElement | null) => {
      if (!source) return;
      target.width = source.width;
      target.height = source.height;
      const ctx = target.getContext('2d');
      ctx?.drawImage(source, 0, 0);
    };

    let farBake: HTMLCanvasElement | null = null;
    let nearBake: HTMLCanvasElement | null = null;
    const markReady = () => {
      if (!shot.naturalWidth) return;
      night.classList.add('is-ready');
      farBake = bake(24, 0.35);
      nearBake = bake(4, 0.46);
      paintBake(far, farBake);
      paintBake(near, nearBake);
      if (farBake && nearBake) night.classList.add('is-baked');
    };
    if (shot.complete && shot.naturalWidth > 0) markReady();
    else shot.addEventListener('load', markReady, { once: true });

    if (reduce) {
      shot.style.transform = 'none';
      shot.style.filter = 'blur(24px) brightness(0.35)';
      return () => shot.removeEventListener('load', markReady);
    }

    if (!dust || !clouds) return () => shot.removeEventListener('load', markReady);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dustCtx = dust.getContext('2d', { alpha: true });
    const cloudCtx = clouds.getContext('2d', { alpha: true });
    if (!dustCtx || !cloudCtx) return () => shot.removeEventListener('load', markReady);

    let w = 0;
    let h = 0;
    let specks: Speck[] = [];
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0 };
    let progress = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    let last = performance.now();

    const count = mobile ? 20 : 54;
    const cloudLayers = mobile ? 1 : 3;

    const seed = () => {
      specks = Array.from({ length: count }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        z: 0.35 + Math.random() * 0.65,
        r: (mobile ? 0.8 : 1.05) + Math.random() * (mobile ? 1.2 : 1.7),
        a: 0.28 + Math.random() * 0.38,
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.004 - Math.random() * 0.01,
        cream: i % 3 !== 0,
      }));
    };

    const fit = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
      const rect = hero.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(Math.min(rect.height, window.innerHeight)));
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const placeClouds = () => {
      const orb = hero.querySelector('canvas.ah-hero-orb');
      if (orb && clouds.previousElementSibling !== orb) orb.after(clouds);
    };

    const orbSpot = () => {
      const orb = hero.querySelector<HTMLElement>('canvas.ah-hero-orb');
      const hr = hero.getBoundingClientRect();
      if (!orb) return { x: w * 0.5, y: h * 0.48, r: Math.min(w, h) * 0.16 };
      const r = orb.getBoundingClientRect();
      return { x: r.left - hr.left + r.width / 2, y: r.top - hr.top + r.height / 2, r: Math.max(48, r.width * 0.28) };
    };

    const paintNight = (p: number) => {
      const t = smooth(p);
      const scale = lerp(1.15, 1, t);
      const shift = `translate3d(0, ${(-p * 18).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      if (night.classList.contains('is-baked')) {
        far.style.transform = shift;
        near.style.transform = shift;
        far.style.opacity = (1 - t).toFixed(3);
        near.style.opacity = t.toFixed(3);
        return;
      }
      const blur = lerp(24, 4, t);
      const bright = lerp(0.35, 0.46, t);
      shot.style.transform = shift;
      shot.style.filter = `blur(${blur.toFixed(2)}px) brightness(${bright.toFixed(3)})`;
    };

    const paintHeadline = (p: number) => {
      if (!headline) return;
      if (p <= 0.001) {
        headline.style.transform = '';
        if (line1) { line1.style.transform = ''; line1.style.opacity = ''; }
        if (line2) { line2.style.transform = ''; line2.style.opacity = ''; }
        hero.querySelectorAll<HTMLElement>('.r3-hero-badge, .r3-hero-sub, .r3-hero-ctas, .r3-hero-trust, .r3-hero-foot').forEach((el) => {
          el.style.opacity = '';
        });
        return;
      }
      const wipe = smooth(clamp((p - 0.12) / 0.7));
      const scale = 1 + wipe * 29;
      headline.style.transform = `translate3d(0, ${(-wipe * 8).toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      const fade = 1 - smooth(clamp((p - 0.08) / 0.22));
      hero.querySelectorAll<HTMLElement>('.r3-hero-badge, .r3-hero-sub, .r3-hero-ctas, .r3-hero-trust, .r3-hero-foot').forEach((el) => {
        el.style.opacity = fade.toFixed(3);
      });
      const split = smooth(clamp((p - 0.04) / 0.28)) * (1 - wipe);
      if (line1) {
        line1.style.transform = `translate3d(${(-18 * split).toFixed(2)}px, ${(-22 * split).toFixed(2)}px, 0)`;
        line1.style.opacity = '';
      }
      if (line2) {
        line2.style.transform = `translate3d(${(20 * split).toFixed(2)}px, ${(18 * split).toFixed(2)}px, 0)`;
        line2.style.opacity = '';
      }
    };

    const paintShards = (now: number, p: number) => {
      const px = (pointer.x - 0.5) * 2;
      const py = (pointer.y - 0.5) * 2;
      shards.forEach((shard, i) => {
        const drift = Math.sin(now * 0.00045 + i * 1.7) * 10;
        const x = (i === 0 ? -1 : i === 1 ? 1 : 0.15) * (28 + p * 90) + px * (22 + i * 8);
        const y = (i === 2 ? 1 : -0.4) * (18 + p * 70) + py * (16 + i * 6) + drift;
        const rot = (i - 1) * 16 + px * 8 + p * 24;
        shard.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        shard.style.opacity = (1 - smooth(clamp((p - 0.55) / 0.3))).toFixed(3);
      });
    };

    const drawDust = (now: number, dt: number) => {
      fit(dust, dustCtx);
      dustCtx.clearRect(0, 0, w, h);
      const spot = orbSpot();
      const px = (pointer.x - 0.5) * 2;
      const py = (pointer.y - 0.5) * 2;
      pointer.x = lerp(pointer.x, pointer.tx, 0.08);
      pointer.y = lerp(pointer.y, pointer.ty, 0.08);

      // soft volumetric rays, cream core with a faint coral edge
      dustCtx.save();
      dustCtx.translate(spot.x + px * 10, spot.y + py * 8);
      dustCtx.rotate(now * 0.00004);
      const rays = mobile ? 4 : 6;
      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2 + Math.sin(now * 0.0003 + i) * 0.08;
        const len = spot.r * (mobile ? 2.4 : 3.2);
        const wide = spot.r * 0.28;
        dustCtx.save();
        dustCtx.rotate(ang);
        const g = dustCtx.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, `rgba(${CREAM}, 0.13)`);
        g.addColorStop(0.45, `rgba(${CORAL}, 0.08)`);
        g.addColorStop(1, 'rgba(255, 107, 76, 0)');
        dustCtx.fillStyle = g;
        dustCtx.beginPath();
        dustCtx.moveTo(spot.r * 0.35, 0);
        dustCtx.lineTo(len, -wide);
        dustCtx.lineTo(len, wide);
        dustCtx.closePath();
        dustCtx.fill();
        dustCtx.restore();
      }
      dustCtx.restore();

      const cx = pointer.x * w;
      const cy = pointer.y * h;
      for (const s of specks) {
        s.x += s.vx * dt * 60 * s.z;
        s.y += s.vy * dt * 60 * s.z;
        if (s.y < -0.04) s.y = 1.04;
        if (s.x < -0.04) s.x = 1.04;
        if (s.x > 1.04) s.x = -0.04;
        let x = s.x * w + px * 16 * s.z;
        let y = s.y * h + py * 12 * s.z;
        const dx = cx - x;
        const dy = cy - y;
        const dist = Math.hypot(dx, dy);
        if (pointer.on && dist < 180) {
          const pull = (1 - dist / 180) * 10 * s.z;
          x += (dx / (dist || 1)) * pull;
          y += (dy / (dist || 1)) * pull;
        }
        dustCtx.beginPath();
        dustCtx.fillStyle = s.cream ? `rgba(${CREAM}, ${s.a})` : `rgba(${CORAL}, ${s.a * 0.9})`;
        dustCtx.arc(x, y, s.r * s.z, 0, Math.PI * 2);
        dustCtx.fill();
      }
    };

    const drawClouds = (p: number) => {
      fit(clouds, cloudCtx);
      cloudCtx.clearRect(0, 0, w, h);
      // enter after the headline starts to split, clear before the next section lands
      const enter = smooth(clamp((p - 0.18) / 0.28));
      const exit = smooth(clamp((p - 0.72) / 0.26));
      const life = enter * (1 - exit);
      clouds.style.opacity = life.toFixed(3);
      if (life <= 0.01) return;

      const spot = orbSpot();
      for (let i = 0; i < cloudLayers; i++) {
        const depth = cloudLayers === 1 ? 0.55 : i / (cloudLayers - 1);
        const push = smooth(clamp((p - 0.18 - depth * 0.08) / 0.7));
        const scale = lerp(0.72, 1.85, push);
        const y = spot.y + lerp(h * 0.08, -h * 0.18, push) + (i - 1) * h * 0.06;
        const x = spot.x + (i - 1) * w * 0.08;
        const rx = w * (0.42 + depth * 0.16) * scale;
        const ry = h * (0.16 + depth * 0.05) * scale;
        const alpha = (0.28 + depth * 0.12) * life;
        const rim = 0.10 * life * (1 - push * 0.4);

        const body = cloudCtx.createRadialGradient(x, y, rx * 0.08, x, y, rx);
        body.addColorStop(0, `rgba(16, 16, 18, ${alpha})`);
        body.addColorStop(0.58, `rgba(12, 12, 14, ${alpha * 0.55})`);
        body.addColorStop(0.84, `rgba(${CORAL}, ${rim})`);
        body.addColorStop(1, 'rgba(255, 107, 76, 0)');
        cloudCtx.fillStyle = body;
        cloudCtx.beginPath();
        cloudCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        cloudCtx.fill();

        // a second lobe keeps each layer from reading as a flat oval
        const lobe = cloudCtx.createRadialGradient(x - rx * 0.28, y + ry * 0.12, ry * 0.1, x - rx * 0.22, y, rx * 0.62);
        lobe.addColorStop(0, `rgba(18, 18, 20, ${alpha * 0.7})`);
        lobe.addColorStop(0.78, `rgba(${CORAL}, ${rim * 0.45})`);
        lobe.addColorStop(1, 'rgba(255, 107, 76, 0)');
        cloudCtx.fillStyle = lobe;
        cloudCtx.beginPath();
        cloudCtx.ellipse(x - rx * 0.24, y + ry * 0.08, rx * 0.58, ry * 0.78, -0.2, 0, Math.PI * 2);
        cloudCtx.fill();
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!running || !visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      progress = heroProgress(stage as HTMLElement);
      const orb = stage.querySelector('canvas.ah-hero-orb');
      if (orb && orb.parentElement !== hero) hero.appendChild(orb);
      placeClouds();
      paintNight(progress);
      paintHeadline(progress);
      paintShards(now, progress);
      drawDust(now, dt);
      drawClouds(progress);
      raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf && running && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const onScroll = () => {
      progress = heroProgress(stage as HTMLElement);
      paintNight(progress);
      paintHeadline(progress);
      kick();
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      pointer.tx = clamp((e.clientX - rect.left) / Math.max(1, rect.width));
      pointer.ty = clamp((e.clientY - rect.top) / Math.max(1, rect.height));
      pointer.on = 1;
      kick();
    };
    const onLeave = () => { pointer.on = 0; };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    }, { rootMargin: '80px' });
    io.observe(hero);

    const ro = new ResizeObserver(() => {
      if (shot.naturalWidth) markReady();
      fit(dust, dustCtx);
      fit(clouds, cloudCtx);
      kick();
    });
    ro.observe(hero);

    seed();
    fit(dust, dustCtx);
    fit(clouds, cloudCtx);
    placeClouds();
    running = true;
    paintNight(0);
    paintHeadline(0);
    kick();

    scrollHooks.add(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    const onVis = () => kick();
    document.addEventListener('visibilitychange', onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      scrollHooks.delete(onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
      shot.removeEventListener('load', markReady);
      if (headline) headline.style.transform = '';
      if (line1) { line1.style.transform = ''; line1.style.opacity = ''; }
      if (line2) { line2.style.transform = ''; line2.style.opacity = ''; }
      hero.querySelectorAll<HTMLElement>('.r3-hero-badge, .r3-hero-sub, .r3-hero-ctas, .r3-hero-trust, .r3-hero-foot').forEach((el) => {
        el.style.opacity = '';
      });
    };
  }, [hero]);

  return (
    <>
      <div ref={nightRef} className="ax-hd-night" aria-hidden="true">
        <img ref={shotRef} className="ax-hd-night-shot" src={SCENE} alt="" decoding="async" />
        <canvas ref={farRef} className="ax-hd-night-far" />
        <canvas ref={nearRef} className="ax-hd-night-near" />
        <div className="ax-hd-night-veil" />
      </div>
      <canvas ref={dustRef} className="ax-hd-dust" aria-hidden="true" />
      <canvas ref={cloudRef} className="ax-hd-clouds" aria-hidden="true" />
      <div className="ax-hd-shards" aria-hidden="true">
        <i className="ax-hd-shard" style={{ left: '8%', top: '22%' }} />
        <i className="ax-hd-shard is-coral" style={{ right: '9%', top: '28%' }} />
        <i className="ax-hd-shard is-obsidian" style={{ left: '14%', bottom: '18%' }} />
      </div>
    </>
  );
};

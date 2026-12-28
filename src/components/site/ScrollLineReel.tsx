'use client';

import React, { useEffect, useRef, useState } from 'react';
import './scroll-line-reel.css';

const A0 = 0.4;
const A1 = 1.3;
const SMOOTH = 0.12;

function easeInOut(p: number) {
  return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
}

/** Original Anorix motion stage: orb, wireframe, and glass panels. No third-party footage. */
function paintReel(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#070b14');
  g.addColorStop(0.55, '#121826');
  g.addColorStop(1, '#1a1012');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const cycle = (t / 1000) % 9;
  const scene = cycle < 3 ? 0 : cycle < 6 ? 1 : 2;
  const local = (cycle % 3) / 3;

  if (scene === 0) {
    const cx = w * 0.5;
    const cy = h * 0.52;
    const r = Math.min(w, h) * 0.22;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * (1.35 + i * 0.28), r * (0.42 + i * 0.08), t / 1800 + i, 0, Math.PI * 2);
      ctx.strokeStyle = i === 1 ? 'rgba(255,107,76,0.85)' : 'rgba(255,253,226,0.28)';
      ctx.lineWidth = i === 1 ? 3 : 1.5;
      ctx.stroke();
    }
    const orb = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    orb.addColorStop(0, '#fffde2');
    orb.addColorStop(0.35, '#ff6b4c');
    orb.addColorStop(1, '#3a1814');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = orb;
    ctx.fill();
  } else if (scene === 1) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.54);
    ctx.rotate(-0.18);
    const cols = 8;
    const rows = 5;
    const gw = w * 0.62;
    const gh = h * 0.52;
    for (let y = 0; y <= rows; y++) {
      const yy = -gh / 2 + (gh / rows) * y;
      ctx.beginPath();
      ctx.moveTo(-gw / 2, yy);
      ctx.lineTo(gw / 2, yy);
      ctx.strokeStyle = 'rgba(255,253,226,0.28)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
    for (let x = 0; x <= cols; x++) {
      const xx = -gw / 2 + (gw / cols) * x;
      ctx.beginPath();
      ctx.moveTo(xx, -gh / 2);
      ctx.lineTo(xx, gh / 2);
      ctx.strokeStyle = 'rgba(255,253,226,0.22)';
      ctx.stroke();
    }
    const scan = -gw / 2 + gw * local;
    ctx.fillStyle = 'rgba(255,107,76,0.22)';
    ctx.fillRect(scan - 18, -gh / 2, 36, gh);
    ctx.strokeStyle = '#ff6b4c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(scan, -gh / 2);
    ctx.lineTo(scan, gh / 2);
    ctx.stroke();
    ctx.restore();
  } else {
    const cards = [
      { x: 0.16, y: 0.28, label: 'Layout' },
      { x: 0.42, y: 0.38, label: 'Motion' },
      { x: 0.66, y: 0.26, label: 'Launch' },
    ];
    cards.forEach((card, i) => {
      const cw = w * 0.22;
      const ch = h * 0.34;
      const x = w * card.x;
      const y = h * card.y + Math.sin(t / 700 + i) * 8;
      ctx.fillStyle = 'rgba(255,253,226,0.08)';
      ctx.strokeStyle = i === 1 ? '#ff6b4c' : 'rgba(255,253,226,0.35)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, x, y, cw, ch, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffde2';
      ctx.font = `600 ${Math.max(14, w * 0.018)}px "Inter Tight", sans-serif`;
      ctx.fillText(card.label, x + 18, y + 36);
      ctx.fillStyle = 'rgba(255,253,226,0.45)';
      ctx.fillRect(x + 18, y + 56, cw * 0.62, 6);
      ctx.fillRect(x + 18, y + 72, cw * 0.42, 6);
    });
  }

  ctx.fillStyle = 'rgba(255,253,226,0.78)';
  ctx.font = `600 ${Math.max(12, w * 0.014)}px "Inter Tight", sans-serif`;
  ctx.fillText('ANORIX  ·  MOTION REEL', w * 0.06, h * 0.1);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function useReelCanvas(canvasRef: React.RefObject<HTMLCanvasElement | null>, active: boolean) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let live = true;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const tick = (now: number) => {
      if (!live) return;
      const rect = canvas.getBoundingClientRect();
      paintReel(ctx, rect.width, rect.height, now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef, active]);
}

export const ScrollLineReel: React.FC = () => {
  const scene = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const media = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fullCanvas = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);

  useReelCanvas(canvas, true);
  useReelCanvas(fullCanvas, open);

  useEffect(() => {
    const root = scene.current;
    const line = path.current;
    const head = dot.current;
    const panel = media.current;
    const stageEl = stage.current;
    if (!root || !line || !head || !panel || !stageEl) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = 0;
    let target = 0;
    let raf = 0;
    let running = false;

    const placeDot = (progress: number) => {
      const svg = line.ownerSVGElement;
      const ctm = line.getScreenCTM();
      if (!svg || !ctm) return;
      const len = line.getTotalLength();
      const pt = line.getPointAtLength(len * progress);
      const mapped = svg.createSVGPoint();
      mapped.x = pt.x;
      mapped.y = pt.y;
      const screen = mapped.matrixTransform(ctm);
      const box = stageEl.getBoundingClientRect();
      head.style.left = `${screen.x - box.left}px`;
      head.style.top = `${screen.y - box.top}px`;
      head.style.opacity = progress > 0.01 && progress < 0.995 ? '1' : '0';
    };

    const compute = () => {
      const rect = root.getBoundingClientRect();
      const raw = -(rect.top - A0 * window.innerHeight) / (A1 * window.innerHeight);
      target = reduce ? 1 : easeInOut(Math.min(1, Math.max(0, raw)));
    };

    const frame = () => {
      compute();
      shown += (target - shown) * (reduce ? 1 : SMOOTH);
      if (Math.abs(target - shown) < 0.001) shown = target;
      line.style.strokeDashoffset = String(1 - shown);
      panel.style.setProperty('--reel', shown.toFixed(4));
      placeDot(shown);
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    }, { rootMargin: '20% 0px' });
    io.observe(root);
    compute();
    shown = target;
    frame();

    return () => {
      stop();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <section ref={scene} className="ax-reel" id="reel" aria-label="Anorix motion reel">
        <div ref={stage} className="ax-reel-stage">
          <svg className="ax-reel-svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="ax-reel-grad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#ff6b4c" />
                <stop offset="100%" stopColor="#fffde2" />
              </linearGradient>
            </defs>
            <path
              ref={path}
              pathLength={1}
              d="M -40 640 C 140 640, 180 250, 390 280 C 560 304, 540 560, 760 548 C 960 538, 980 250, 1240 180"
              fill="none"
              stroke="url(#ax-reel-grad)"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <button
            ref={media}
            type="button"
            className="ax-reel-panel"
            onClick={() => setOpen(true)}
            aria-label="Expand the Anorix motion reel"
          >
            <canvas ref={canvas} aria-hidden="true" />
            <span className="ax-reel-caption">
              <b>Motion, held in the page.</b>
              <small>Open the reel</small>
            </span>
          </button>

          <span ref={dot} className="ax-reel-dot" aria-hidden="true" />
        </div>
      </section>

      {open ? (
        <div className="ax-reel-full" role="dialog" aria-modal="true" aria-label="Anorix motion reel">
          <canvas ref={fullCanvas} />
          <button type="button" className="ax-reel-close" onClick={() => setOpen(false)}>Close</button>
        </div>
      ) : null}
    </>
  );
};

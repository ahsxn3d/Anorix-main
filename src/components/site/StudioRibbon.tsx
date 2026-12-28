'use client';

import React, { useEffect, useRef } from 'react';
import { HERO_FRAMES } from './HeroRibbon';

const COPIES = 3;

/** Curved 3D Anorix film ribbon for the studio hero. Hover eases the roll into slow motion. */
export const StudioRibbon: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const frames = [...el.querySelectorAll<HTMLElement>('.ax-studio-ribbon-frame')];
    if (!frames.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let offset = 0;
    let speed = reduce ? 0 : 0.72;
    let target = speed;
    let hover = false;
    let raf = 0;
    let last = performance.now();

    const place = (now: number) => {
      const dt = Math.min(34, now - last);
      last = now;
      target = reduce ? 0 : hover ? 0.2 : 0.72;
      speed += (target - speed) * 0.08;
      offset += speed * (dt / 16.67);

      const width = el.clientWidth;
      const height = el.clientHeight;
      const frameW = frames[0].offsetWidth || 180;
      const gap = Math.max(10, Math.round(width * 0.012));
      const stride = frameW + gap;
      const loop = stride * HERO_FRAMES.length;
      offset = ((offset % loop) + loop) % loop;

      const arch = Math.min(58, height * 0.36);
      frames.forEach((frame, index) => {
        let x = index * stride - offset;
        const span = stride * frames.length;
        while (x < -stride * 2) x += span;
        while (x > width + stride) x -= span;
        const center = x + frameW / 2;
        const p = (center - width / 2) / Math.max(1, width / 2);
        const bend = Math.max(-1.4, Math.min(1.4, p));
        const y = arch * bend * bend;
        const yaw = bend * -46;
        const roll = bend * -7;
        const scale = 1 - Math.min(1, Math.abs(bend)) * 0.14;
        const depth = (1 - Math.min(1, Math.abs(bend))) * 48;
        frame.style.transform = `translate3d(${x}px, ${y}px, ${depth}px) rotateY(${yaw}deg) rotateZ(${roll}deg) scale(${scale})`;
        frame.style.zIndex = String(Math.round(30 - Math.abs(bend) * 12));
        frame.style.opacity = String(0.42 + (1 - Math.min(1, Math.abs(bend))) * 0.58);
      });
      raf = requestAnimationFrame(place);
    };

    const enter = () => { hover = true; };
    const leave = () => { hover = false; };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(place);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  const frames = Array.from({ length: COPIES }, () => HERO_FRAMES).flat();
  return (
    <div className="ax-studio-ribbon" ref={root} aria-hidden="true">
      <div className="ax-studio-ribbon-stage">
        {frames.map((frame, index) => (
          <figure key={`${frame.label}-${index}`} className="ax-studio-ribbon-frame">
            <img src={frame.src} alt="" width={960} height={720} decoding="async" />
            <figcaption>{frame.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};

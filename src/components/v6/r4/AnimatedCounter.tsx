'use client';
import React, { useEffect, useRef, useState } from 'react';

/** Counts real site numbers up when scrolled into view and replays every time scrolled back into view. */
export const AnimatedCounter: React.FC<{ value: number; prefix?: string; suffix?: string }> = ({ value, prefix = '$', suffix = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [disp, setDisp] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDisp(value); return; }
    let raf = 0;
    const animate = () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const dur = 760;
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisp(Math.round(value * eased));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) animate();
      else setDisp(0);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  return <span ref={ref} style={{ fontVariantNumeric: 'tabular-nums' }}>{prefix}{disp.toLocaleString()}{suffix}</span>;
};

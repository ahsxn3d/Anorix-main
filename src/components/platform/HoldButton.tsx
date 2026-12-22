'use client';
import React, { useRef } from 'react';
import gsap from 'gsap';

/** Press-and-hold CTA. Holding fills the bar (0.9s); releasing early springs back.
 *  Keyboard (Enter/Space) and reduced-motion users fire immediately so it never blocks anyone. */
export const HoldButton: React.FC<{ label: string; onDone: () => void; disabled?: boolean; dark?: boolean; ms?: number }> = ({ label, onDone, disabled, dark, ms = 900 }) => {
  const fill = useRef<HTMLElement>(null);
  const tw = useRef<gsap.core.Tween | null>(null);
  const start = (e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onDone();
    tw.current?.kill();
    tw.current = gsap.to(fill.current, { scaleX: 1, duration: ms / 1000, ease: 'power1.in', onComplete: () => { gsap.set(fill.current, { scaleX: 0 }); onDone(); } });
  };
  const stop = () => { if (tw.current && tw.current.progress() < 1) { tw.current.kill(); gsap.to(fill.current, { scaleX: 0, duration: 0.45, ease: 'expo.out' }); } };
  return (
    <button type="button" className={`px-hold ${dark ? 'px-hold-dark' : ''}`} disabled={disabled}
      onPointerDown={start} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone(); } }}
      onClick={(e) => { if (e.detail === 0) onDone(); }}
      style={{ opacity: disabled ? 0.5 : 1 }}>
      <i ref={fill} aria-hidden="true" />
      <span>{label}</span>
      <span aria-hidden="true" style={{ fontFamily: 'var(--font-mono), monospace', fontSize: 11, opacity: 0.6 }}>HOLD</span>
    </button>
  );
};

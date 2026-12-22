'use client';
import React, { useEffect, useRef } from 'react';
import { drawWindLeaves, type WindPointer } from './windLeaves';
import './site-atmosphere.css';

/**
 * Lightweight 2D fluid wind ribbons + frosted-glass leaves layer.
 * Fills its parent (position: absolute; inset: 0), pointer-events none.
 * Tracks cursor smoothly so wind ribbons and leaves gently deflect around the pointer.
 * Pauses when hidden or off screen; reduced motion paints one still frame with no pointer deflection.
 */
export const WindLeavesCanvas: React.FC<{ strength?: number; className?: string }> = ({ strength = 1, className }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true;
    const ptr: WindPointer = { x: 0.5, y: 0.5, active: 0 };
    let targetX = 0.5, targetY = 0.5, targetActive = 0;

    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      if (reduce) return;
      const r = cv.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      targetX = (e.clientX - r.left) / r.width;
      targetY = (e.clientY - r.top) / r.height;
      targetActive = (targetX >= -0.05 && targetX <= 1.05 && targetY >= -0.05 && targetY <= 1.05) ? 1 : 0;
    };
    const onLeave = () => { targetActive = 0; };

    const paint = () => {
      ptr.x += (targetX - ptr.x) * 0.08;
      ptr.y += (targetY - ptr.y) * 0.08;
      ptr.active += (targetActive - ptr.active) * 0.06;
      drawWindLeaves(ctx, W, H, performance.now() / 1000, strength, reduce ? undefined : ptr);
    };
    const loop = () => { raf = 0; if (!visible || document.hidden) return; paint(); raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };

    size(); paint();
    const ro = new ResizeObserver(() => { size(); paint(); });
    ro.observe(cv);
    const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; if (visible) kick(); }, { threshold: 0 });
    io.observe(cv);
    const vis = () => { if (!document.hidden) kick(); };
    document.addEventListener('visibilitychange', vis);
    if (!reduce) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerleave', onLeave, { passive: true });
    }
    kick();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);
  return <canvas ref={ref} className={'ax-wind' + (className ? ' ' + className : '')} aria-hidden="true" />;
};

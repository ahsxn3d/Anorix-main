'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './cursor-tilt-preview.css';

export interface TiltPreviewData {
  badge: string;
  title: string;
  subtitle: string;
  handle?: string;
  accent?: string;
  glow?: string;
}

export type TiltPlacement = 'right' | 'row-right' | 'above';

export interface TiltPreviewOptions {
  placement?: TiltPlacement;
}

/**
 * Reusable floating 3D perspective tilt preview card (pointer-events: none).
 * - Uses true 3D perspective tilt (perspective(900px) rotateX(...) rotateY(...)) tracking the cursor
 *   back-and-forth toward where the pointer moves (never flat 2D rotateZ).
 * - placement = 'right' (default, for Footer & Menu social links): anchors clearly to the right of
 *   the hovered link so link text is 100% uncovered.
 * - placement = 'row-right' (for Homepage "What I do" service rows): tracks smoothly along the right
 *   side of the row while continuously tilting in 3D perspective as the cursor moves.
 * - placement = 'above' (for Hero marquee items): floats cleanly above the hovered item.
 */
export function useCursorTiltPreview(options?: TiltPreviewOptions) {
  const placement: TiltPlacement = options?.placement || 'right';
  const [active, setActive] = useState<TiltPreviewData | null>(null);
  const [mounted, setMounted] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    x: 0, y: 0, tx: 0, ty: 0,
    rx: 0, trx: 0, ry: 0, try: 0,
    gx: 50, gy: 50,
    raf: 0,
  });

  useEffect(() => { setMounted(true); }, []);

  const applyTransform = () => {
    const s = stateRef.current;
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) perspective(900px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
    el.style.setProperty('--ax-glare-x', `${s.gx.toFixed(1)}%`);
    el.style.setProperty('--ax-glare-y', `${s.gy.toFixed(1)}%`);
  };

  const tick = useCallback(() => {
    const s = stateRef.current;
    s.raf = 0;
    s.x += (s.tx - s.x) * 0.16;
    s.y += (s.ty - s.y) * 0.16;
    s.rx += (s.trx - s.rx) * 0.16;
    s.ry += (s.try - s.ry) * 0.16;
    applyTransform();
    if (
      Math.abs(s.tx - s.x) > 0.25 ||
      Math.abs(s.ty - s.y) > 0.25 ||
      Math.abs(s.trx - s.rx) > 0.08 ||
      Math.abs(s.try - s.ry) > 0.08
    ) {
      s.raf = requestAnimationFrame(tick);
    }
  }, []);

  const updatePos = useCallback((e: React.MouseEvent<HTMLElement>, snap = false) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2));
    const relY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2));
    const cardW = 276;
    const cardH = 212;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let tx = 0;
    let ty = 0;

    if (placement === 'right') {
      // Anchor clearly to the right of the link so link text is 100% uncovered
      tx = rect.right + 20 + relX * 8;
      if (tx + cardW > vw - 16) {
        // Fallback cleanly to left of link if right edge is tight
        tx = Math.max(16, rect.left - cardW - 20);
      }
      ty = rect.top + rect.height / 2 - cardH / 2 + relY * 10;
      ty = Math.max(76, Math.min(vh - cardH - 16, ty));
    } else if (placement === 'row-right') {
      // Smoothly glides along the right zone of the service row, never blocking row titles
      const rightAnchor = Math.min(vw - cardW - 28, rect.right - cardW - 18);
      const cursorFollow = Math.max(rect.left + rect.width * 0.54, Math.min(rightAnchor, e.clientX + 26));
      tx = Math.max(16, Math.min(vw - cardW - 16, cursorFollow));
      ty = e.clientY - cardH * 0.52;
      ty = Math.max(76, Math.min(vh - cardH - 16, ty));
    } else {
      // 'above' (Hero marquee items: clear 26px gap + shifted slightly right so text is never covered)
      tx = Math.max(16, Math.min(vw - cardW - 16, rect.left + rect.width * 0.28 + relX * 14));
      ty = Math.max(76, rect.top - cardH - 26 + relY * 8);
    }

    const s = stateRef.current;
    s.tx = tx;
    s.ty = ty;
    // True 3D perspective tilt toward cursor (like a luxury 3D pricing card)
    s.try = relX * 13.5;
    s.trx = -relY * 11.5;
    s.gx = 50 + relX * 36;
    s.gy = 50 + relY * 36;

    if (snap) {
      s.x = tx;
      s.y = ty;
      s.rx = s.trx;
      s.ry = s.try;
      applyTransform();
    } else if (!s.raf) {
      s.raf = requestAnimationFrame(tick);
    }
  }, [placement, tick]);

  const bind = useCallback((data: TiltPreviewData) => ({
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      setActive(data);
      updatePos(e, true);
    },
    onMouseMove: (e: React.MouseEvent<HTMLElement>) => {
      updatePos(e, false);
    },
    onMouseLeave: () => {
      setActive(null);
    },
  }), [updatePos]);

  useEffect(() => () => {
    if (stateRef.current.raf) cancelAnimationFrame(stateRef.current.raf);
  }, []);

  const portal = mounted && active
    ? createPortal(
        <div
          ref={cardRef}
          className={`ax-tilt-card ax-tilt-card--${placement}`}
          aria-hidden="true"
          style={{
            ['--ax-tilt-accent' as string]: active.accent || '#ff6b4c',
            ['--ax-tilt-glow' as string]: active.glow || 'rgba(255, 107, 76, 0.34)',
            transform: `translate3d(${stateRef.current.x.toFixed(1)}px, ${stateRef.current.y.toFixed(1)}px, 0) perspective(900px) rotateX(${stateRef.current.rx.toFixed(2)}deg) rotateY(${stateRef.current.ry.toFixed(2)}deg)`,
          }}
        >
          <div className="ax-tilt-sheen" aria-hidden="true" />
          <div className="ax-tilt-head">
            <span className="ax-tilt-dots"><i /><i /><i /></span>
            <span>{active.handle || 'Preview'}</span>
            <span className="ax-tilt-badge">{active.badge}</span>
          </div>
          <div className="ax-tilt-stage">
            <div className="ax-tilt-mock-nav">
              <span className="ax-tilt-mock-pill" />
              <span className="ax-tilt-mock-cta" />
            </div>
            <div className="ax-tilt-mock-hero">
              <span className="ax-tilt-mock-line" />
              <span className="ax-tilt-mock-line is-sm" />
            </div>
            <div className="ax-tilt-mock-grid">
              <span /><span /><span />
            </div>
          </div>
          <p className="ax-tilt-title">{active.title}</p>
          <p className="ax-tilt-sub">{active.subtitle}</p>
        </div>,
        document.body
      )
    : null;

  return { bind, portal };
}

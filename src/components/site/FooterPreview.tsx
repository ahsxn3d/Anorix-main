'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const PREVIEWS = new Set([
  'home', 'work', 'pricing', 'about', 'contact', 'privacy', 'terms', 'refunds', 'faq',
  'orb-lab', 'magic-lens', 'glass-studio',
]);

const CARD_W = 240;
const CARD_H = 150;
const GAP = 16;

export const FooterPreview: React.FC = () => {
  const [src, setSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(0);

  useEffect(() => {
    setMounted(true);
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches) return;

    const place = (x: number, y: number) => {
      const maxX = window.innerWidth - CARD_W - 12;
      const maxY = window.innerHeight - CARD_H - 12;
      let left = x + GAP;
      let top = y + GAP;
      if (left > maxX) left = x - CARD_W - GAP;
      if (top > maxY) top = y - CARD_H - GAP;
      target.current = {
        x: Math.max(12, Math.min(maxX, left)),
        y: Math.max(12, Math.min(maxY, top)),
      };
    };

    const tick = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.18;
      pos.current.y += (target.current.y - pos.current.y) * 0.18;
      if (card.current) {
        card.current.style.transform = `translate3d(${pos.current.x.toFixed(1)}px, ${pos.current.y.toFixed(1)}px, 0)`;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    const onMove = (e: PointerEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[data-preview]') as HTMLAnchorElement | null;
      const key = link?.dataset.preview;
      if (!key || !PREVIEWS.has(key) || !link?.closest('.ah-footer')) {
        setVisible(false);
        return;
      }
      setSrc(`/footer-previews/${key}.webp`);
      setVisible(true);
      place(e.clientX, e.clientY);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onLeave);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onLeave);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!mounted) return null;
  return createPortal(
    <div
      ref={card}
      className={`ax-foot-preview ${visible && src ? 'is-on' : ''}`}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" /> : null}
    </div>,
    document.body,
  );
};

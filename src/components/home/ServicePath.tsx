'use client';

/**
 * What I build — shared design system, cursor preview, infinite rotate line.
 * Plain language. No tech-jargon filler.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SectionHeader } from './SectionHeader';
import './home-system.css';
import './service-path.css';

type Item = { index: string; title: string; detail: string; preview: string[] };

type Props = {
  items: Item[];
  onOpen?: () => void;
};

const ROTATE = [
  'Sites people remember.',
  'Motion with intent.',
  'Quiet systems. Loud results.',
  'Ship clean. Stay fast.',
];

export const ServicePath: React.FC<Props> = ({ items, onOpen }) => {
  const root = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [rotateIdx, setRotateIdx] = useState(0);
  const rafMove = useRef(0);
  const last = useRef({ x: 0, y: 0, i: 0 });

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      root.current?.classList.add('is-static');
      return;
    }
    const id = window.setInterval(() => {
      setRotateIdx((n) => (n + 1) % ROTATE.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const onMove = useCallback((e: React.MouseEvent, i: number) => {
    last.current = { x: e.clientX, y: e.clientY, i };
    if (rafMove.current) return;
    rafMove.current = requestAnimationFrame(() => {
      rafMove.current = 0;
      const { x, y, i: idx } = last.current;
      setCursor({ x, y });
      setHover(idx);
    });
  }, []);

  const clear = useCallback(() => {
    if (rafMove.current) cancelAnimationFrame(rafMove.current);
    rafMove.current = 0;
    setHover(null);
  }, []);

  return (
    <section
      ref={root}
      className="ah-services ah-svc-path hs-section hs-fit"
      id="services"
      aria-labelledby="svc-title"
    >
      <div className="hs-container">
        <SectionHeader
          id="svc-title"
          label="What I build"
          title={
            <>
              Focused work.
              <em> Clear outcomes.</em>
            </>
          }
          lead="Three lanes. One standard — clean, fast, and finished."
        />
        <p className="ah-services-rotate" aria-live="polite">
          <span key={rotateIdx} className="ah-services-rotate-line">
            {ROTATE[rotateIdx]}
          </span>
        </p>

        <ul className="ah-svc-rows" onMouseLeave={clear}>
          {items.map((it, i) => (
            <li key={it.index + it.title}>
              <button
                type="button"
                className={`ah-svc-row${hover === i ? ' is-active' : ''}`}
                onMouseEnter={() => setHover(i)}
                onMouseMove={(e) => onMove(e, i)}
                onFocus={() => setHover(i)}
                onClick={() => onOpen?.()}
              >
                <span className="ah-svc-idx">{it.index}</span>
                <span className="ah-svc-copy">
                  <span className="ah-svc-title">{it.title}</span>
                  <span className="ah-svc-blurb">{it.detail}</span>
                </span>
                <span className="ah-svc-arrow" aria-hidden>
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {hover !== null && items[hover] && (
        <div
          className="ah-svc-preview is-on"
          style={{
            transform: `translate3d(${cursor.x + 20}px, ${cursor.y - 72}px, 0)`,
          }}
          aria-hidden
        >
          <p className="ah-svc-preview-title">{items[hover].title}</p>
          <ul className="ah-svc-preview-list">
            {items[hover].preview.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

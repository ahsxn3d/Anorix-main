'use client';

import React, { useRef } from 'react';

export const CraftSlider: React.FC<{
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
}> = ({ label, value, min = 0, max = 1, onChange }) => {
  const track = useRef<HTMLDivElement>(null);
  const pct = ((value - min) / (max - min)) * 100;

  const setFrom = (clientX: number) => {
    const el = track.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    onChange(min + t * (max - min));
  };

  return (
    <label className="ax-slider">
      <span>{label} · {value.toFixed(2)}</span>
      <div
        ref={track}
        className="ax-slider-track"
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Number(value.toFixed(2))}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setFrom(e.clientX);
        }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setFrom(e.clientX); }}
        onKeyDown={(e) => {
          const step = (max - min) / 20;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange(Math.min(max, value + step));
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange(Math.max(min, value - step));
        }}
      >
        <i className="ax-slider-fill" style={{ width: `${pct}%` }} />
        <i className="ax-slider-knob" style={{ left: `${pct}%` }} />
      </div>
    </label>
  );
};

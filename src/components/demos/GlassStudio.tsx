'use client';

import React, { useState } from 'react';
import { DemoChrome } from './DemoChrome';
import { CraftSlider } from './CraftSlider';

const THEMES = {
  'Luxury Editorial': { bg: '#f6f1e7', ink: '#1a120c', accent: '#6e2430', font: 'Georgia, serif', space: '28px' },
  'Organic Warm': { bg: '#efe4d4', ink: '#3b2a1e', accent: '#8a5a32', font: 'ui-sans-serif, system-ui, sans-serif', space: '22px' },
  'Technical Studio': { bg: '#101114', ink: '#fafafa', accent: '#ff6b4c', font: 'ui-monospace, monospace', space: '16px' },
} as const;

const STYLES = ['Veil', 'Prism', 'Dome', 'Crystal'] as const;
type Theme = keyof typeof THEMES;
type Glass = (typeof STYLES)[number];

export const GlassStudio: React.FC = () => {
  const [theme, setTheme] = useState<Theme>('Luxury Editorial');
  const [glass, setGlass] = useState<Glass>('Veil');
  const [blur, setBlur] = useState(0.45);
  const [tint, setTint] = useState(0.35);
  const [reveal, setReveal] = useState({ x: 50, y: 40, on: false });
  const t = THEMES[theme];
  const blurPx = glass === 'Crystal' ? 6 + blur * 10 : glass === 'Dome' ? 14 + blur * 18 : glass === 'Prism' ? 10 + blur * 16 : 8 + blur * 22;

  const pick = (next: Theme, e: React.MouseEvent<HTMLButtonElement>) => {
    const stage = e.currentTarget.closest('.ax-glass-layout')?.querySelector('.ax-glass-preview') as HTMLElement | null;
    const r = stage?.getBoundingClientRect();
    setReveal({
      x: r ? ((e.clientX - r.left) / r.width) * 100 : 50,
      y: r ? ((e.clientY - r.top) / r.height) * 100 : 40,
      on: true,
    });
    setTheme(next);
    window.setTimeout(() => setReveal((v) => ({ ...v, on: false })), 720);
  };

  return (
    <DemoChrome kicker="Interactive Demo" title="Glass Studio" lead="Change the brand system, then tune the glass. The preview updates in place.">
      <div className="ax-glass-layout">
        <div className="ax-glass-panel">
          <div className="ax-glass-themes" style={{ display: 'grid', gap: 8 }}>
            {(Object.keys(THEMES) as Theme[]).map((name) => (
              <button key={name} type="button" className={theme === name ? 'is-on' : ''} onClick={(e) => pick(name, e)}>{name}</button>
            ))}
          </div>
          <div className="ax-glass-styles" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            {STYLES.map((name) => (
              <button key={name} type="button" className={glass === name ? 'is-on' : ''} onClick={() => setGlass(name)}>{name}</button>
            ))}
          </div>
          <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
            <CraftSlider label="Blur" value={blur} onChange={setBlur} />
            <CraftSlider label="Tint" value={tint} onChange={setTint} />
          </div>
        </div>
        <div
          className="ax-glass-preview"
          style={{
            ['--gs-bg' as string]: t.bg,
            ['--gs-ink' as string]: t.ink,
            ['--gs-font' as string]: t.font,
            ['--gs-blur' as string]: `${blurPx}px`,
            ['--gs-tint' as string]: t.accent,
            padding: t.space,
          }}
        >
          <div className={`ax-glass-reveal ${reveal.on ? 'is-on' : ''}`} style={{ ['--rx' as string]: `${reveal.x}%`, ['--ry' as string]: `${reveal.y}%`, background: t.bg }} />
          <p style={{ margin: 0, letterSpacing: theme === 'Luxury Editorial' ? '0.16em' : '0.04em', textTransform: theme === 'Technical Studio' ? 'uppercase' : 'none', color: t.accent }}>{theme}</p>
          <h2 style={{ margin: '10px 0', fontWeight: 400, fontSize: theme === 'Luxury Editorial' ? 48 : 36 }}>A room for the brand.</h2>
          <p style={{ margin: 0, opacity: 0.75 }}>Type, space, and glass change together.</p>
          <div className="ax-glass-card" style={{ borderRadius: glass === 'Dome' ? 28 : glass === 'Crystal' ? 8 : 18 }}>
            <b>Live card</b>
            <p style={{ margin: '8px 0 0' }}>{glass} glass · blur {blurPx.toFixed(0)} · tint {tint.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </DemoChrome>
  );
};

'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AuthSmoke } from './AuthSmoke';
import './orb-portal-frame.css';

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface HeroLayout {
  main: Box;
  medium: Box;
  small: Box;
  ready: boolean;
}

export interface PortalMediaConfig {
  main?: string;
  medium?: string;
  small?: string;
  auth?: string;
}

type PortalTone = 'main' | 'medium' | 'small' | 'auth';

/**
 * Editorial architectural organic portal apertures (normalized 0..1 for objectBoundingBox clipPath
 * and 0..1000 for crisp ultra-thin SVG hairline rim). Intentionally sculpted curved-squircle
 * portal windows — never round soap bubbles.
 */
const PORTAL_SHAPES: Record<PortalTone, { unit: string; rim: string }> = {
  main: {
    unit:
      'M 0.1475 0.3751 A 0.108 0.1688 0 0 1 0.2873 0.1984 A 0.146 0.2281 0 0 1 0.5667 0.1667 A 0.118 0.1844 0 0 1 0.7497 0.3068 A 0.076 0.1187 0 0 1 0.8483 0.3875 A 0.12 0.1875 0 1 1 0.8125 0.7541 A 0.118 0.1844 0 0 1 0.6232 0.8838 A 0.124 0.1938 0 0 1 0.4008 0.8645 A 0.132 0.2062 0 0 1 0.168 0.7358 A 0.116 0.1812 0 1 1 0.1475 0.3751 Z',
    rim:
      'M 147.5 375.1 A 108 168.8 0 0 1 287.3 198.4 A 146 228.1 0 0 1 566.7 166.7 A 118 184.4 0 0 1 749.7 306.8 A 76 118.8 0 0 1 848.3 387.5 A 120 187.5 0 1 1 812.5 754.1 A 118 184.4 0 0 1 623.2 883.8 A 124 193.8 0 0 1 400.8 864.5 A 132 206.3 0 0 1 168 735.8 A 116 181.3 0 1 1 147.5 375.1 Z',
  },
  medium: {
    unit:
      'M 0.18 0.06 C 0.38 0.02 0.68 0.03 0.84 0.10 C 0.96 0.16 0.98 0.34 0.97 0.56 C 0.96 0.78 0.90 0.92 0.76 0.96 C 0.56 1.00 0.26 0.97 0.12 0.88 C 0.02 0.80 0.02 0.60 0.03 0.38 C 0.04 0.18 0.06 0.09 0.18 0.06 Z',
    rim:
      'M 180 60 C 380 20 680 30 840 100 C 960 160 980 340 970 560 C 960 780 900 920 760 960 C 560 1000 260 970 120 880 C 20 800 20 600 30 380 C 40 180 60 90 180 60 Z',
  },
  small: {
    unit:
      'M 0.22 0.05 C 0.45 0.01 0.74 0.04 0.87 0.15 C 0.97 0.24 0.98 0.44 0.96 0.64 C 0.94 0.82 0.84 0.94 0.66 0.97 C 0.44 1.00 0.20 0.95 0.10 0.83 C 0.01 0.72 0.02 0.48 0.04 0.30 C 0.06 0.14 0.11 0.07 0.22 0.05 Z',
    rim:
      'M 220 50 C 450 10 740 40 870 150 C 970 240 980 440 960 640 C 940 820 840 940 660 970 C 440 1000 200 950 100 830 C 10 720 20 480 40 300 C 60 140 110 70 220 50 Z',
  },
  auth: {
    unit:
      'M 0.20 0.04 C 0.42 0.01 0.70 0.02 0.86 0.10 C 0.97 0.16 0.98 0.36 0.97 0.56 C 0.96 0.78 0.92 0.92 0.78 0.96 C 0.58 1.00 0.28 0.98 0.13 0.89 C 0.02 0.81 0.02 0.60 0.03 0.38 C 0.04 0.18 0.08 0.06 0.20 0.04 Z',
    rim:
      'M 200 40 C 420 10 700 20 860 100 C 970 160 980 360 970 560 C 960 780 920 920 780 960 C 580 1000 280 980 130 890 C 20 810 20 600 30 380 C 40 180 80 60 200 40 Z',
  },
};

/** Subtle bespoke Wand shader palettes per portal frame */
const WAND_PRESET: Record<PortalTone, { hueShift: number; coralBoost: number; brightness: number; timeOffset: number; zoom: number }> = {
  main: { hueShift: 0.0, coralBoost: 0.72, brightness: 1.04, timeOffset: 20, zoom: 0.82 },
  medium: { hueShift: 0.14, coralBoost: 0.88, brightness: 1.06, timeOffset: 49, zoom: 0.96 },
  small: { hueShift: -0.14, coralBoost: 0.46, brightness: 0.84, timeOffset: 84, zoom: 1.08 },
  auth: { hueShift: 0.04, coralBoost: 0.78, brightness: 1.14, timeOffset: 31, zoom: 0.80 },
};

/** Compact ambient studio Web Audio synth loop for the medium portal frame player */
function useAmbientStudioAudio() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<OscillatorNode[]>([]);
  const lfoRef = useRef<OscillatorNode | null>(null);

  const stop = () => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      window.setTimeout(() => {
        nodesRef.current.forEach((o) => { try { o.stop(); o.disconnect(); } catch {} });
        nodesRef.current = [];
        try { lfoRef.current?.stop(); lfoRef.current?.disconnect(); } catch {}
        lfoRef.current = null;
      }, 480);
    }
    setPlaying(false);
  };

  const start = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      let ctx = ctxRef.current;
      if (!ctx) {
        ctx = new AudioCtx();
        ctxRef.current = ctx;
      }
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      nodesRef.current.forEach((o) => { try { o.stop(); o.disconnect(); } catch {} });
      nodesRef.current = [];

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.085, ctx.currentTime + 0.6);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      filter.Q.setValueAtTime(1.1, ctx.currentTime);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.14, ctx.currentTime);
      lfoGain.gain.setValueAtTime(160, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      lfoRef.current = lfo;

      const freqs = [146.83, 220.0, 277.18, 329.63, 369.99];
      const oscs = freqs.map((f, i) => {
        const osc = ctx!.createOscillator();
        const g = ctx!.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx!.currentTime);
        osc.detune.setValueAtTime((i - 2) * 4.5, ctx!.currentTime);
        g.gain.setValueAtTime(i === 0 ? 0.34 : 0.16, ctx!.currentTime);
        osc.connect(g);
        g.connect(filter);
        osc.start();
        return osc;
      });

      filter.connect(master);
      master.connect(ctx.destination);
      masterRef.current = master;
      nodesRef.current = oscs;
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      nodesRef.current.forEach((o) => { try { o.stop(); } catch {} });
      try { lfoRef.current?.stop(); } catch {}
      try { void ctxRef.current?.close(); } catch {}
    };
  }, []);

  return {
    playing,
    toggle: () => (playing ? stop() : start()),
  };
}

/** Compact live ambient sound player nestled inside the medium Hero portal frame */
const PortalSoundPlayer: React.FC = () => {
  const { playing, toggle } = useAmbientStudioAudio();
  return (
    <div
      className={`ax-portal-player ${playing ? 'is-playing' : ''}`}
      role="region"
      aria-label="Anorix Studio ambient sound player"
    >
      <button
        type="button"
        className="ax-portal-play-btn"
        onClick={toggle}
        aria-label={playing ? 'Pause ambient sound' : 'Play ambient sound'}
        aria-pressed={playing}
      >
        {playing ? (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="3.5" y="3" width="3" height="10" rx="1" fill="currentColor" />
            <rect x="9.5" y="3" width="3" height="10" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4.5 3.2L13 8L4.5 12.8V3.2Z" fill="currentColor" />
          </svg>
        )}
      </button>
      <div className="ax-portal-track">
        <span className="ax-portal-track-title">Anorix Studio</span>
        <span className="ax-portal-track-sub">Ambient 01 · {playing ? 'Playing' : 'Ready'}</span>
      </div>
      <div className="ax-portal-eq" aria-hidden="true">
        <i /><i /><i /><i /><i />
      </div>
    </div>
  );
};

interface SinglePortalProps {
  tone: PortalTone;
  className: string;
  style?: React.CSSProperties;
  interactive?: boolean;
  children?: React.ReactNode;
}

const SinglePortal: React.FC<SinglePortalProps> = ({ tone, className, style, interactive = true, children }) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `ax-wclip-${uid}`;
  const rimGradId = `ax-wrim-${uid}`;
  const featherId = `ax-wfeather-${uid}`;
  const shape = PORTAL_SHAPES[tone];
  const preset = WAND_PRESET[tone];

  return (
    <div className={`ax-orb-portal ${className}`} style={style}>
      <div className={`ax-orb-portal-float ax-orb-portal-float--${tone}`}>
        {/* Hidden SVG defining the normalized objectBoundingBox clipPath for the WebGL canvas */}
        <svg className="ax-portal-defs" width="0" height="0" aria-hidden="true">
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <path d={shape.unit} />
            </clipPath>
          </defs>
        </svg>

        {/* Real Wand WebGL liquid gradient shader clipped cleanly into the sculpted portal aperture */}
        <div
          className={`ax-portal-shader-clip ax-portal-shader-clip--${tone}`}
          style={{
            clipPath: `url(#${clipId})`,
            WebkitClipPath: `url(#${clipId})`,
          }}
        >
          <AuthSmoke
            className="ax-portal-wand-canvas"
            interactive={interactive}
            fitContainer
            pauseOffscreen
            hueShift={preset.hueShift}
            coralBoost={preset.coralBoost}
            brightness={preset.brightness}
            timeOffset={preset.timeOffset}
            zoom={preset.zoom}
          />
          <span className="ax-portal-grain" aria-hidden="true" />
        </div>

        {/* Ultra-thin diffused rim + subtle dark edge feathering into #070b14 (no glossy bubble highlight) */}
        <svg
          className="ax-orb-portal-svg"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={rimGradId} x1="6%" y1="6%" x2="94%" y2="94%">
              <stop offset="0%" stopColor="rgba(166, 226, 255, 0.30)" />
              <stop offset="40%" stopColor="rgba(68, 197, 171, 0.16)" />
              <stop offset="72%" stopColor="rgba(255, 107, 76, 0.18)" />
              <stop offset="100%" stopColor="rgba(244, 241, 230, 0.16)" />
            </linearGradient>
            <filter id={featherId} x="-12%" y="-12%" width="124%" height="124%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>

          {/* Soft inner edge diffusion so the portal perimeter melts seamlessly into #070b14 */}
          <path
            d={shape.rim}
            fill="none"
            stroke="#070b14"
            strokeWidth="28"
            strokeLinejoin="round"
            filter={`url(#${featherId})`}
            opacity="0.82"
          />

          {/* Whisper-thin 1.1px luminous hairline rim */}
          <path
            d={shape.rim}
            fill="none"
            stroke={`url(#${rimGradId})`}
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>

        {children ? <div className="ax-orb-portal-overlay">{children}</div> : null}
      </div>
    </div>
  );
};

export interface OrbPortalFrameProps {
  media?: PortalMediaConfig;
}

export const OrbPortalFrame: React.FC<OrbPortalFrameProps> = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<HeroLayout>({
    main: { left: 0, top: 0, width: 0, height: 0 },
    medium: { left: 0, top: 0, width: 0, height: 0 },
    small: { left: 0, top: 0, width: 0, height: 0 },
    ready: false,
  });

  useEffect(() => {
    const el = stageRef.current;
    const host = el?.closest('.r3-hero') as HTMLElement | null;
    if (!host) return;

    const place = () => {
      const hb = host.getBoundingClientRect();
      if (hb.width < 8) return;
      const vh = Math.min(hb.height, window.innerHeight);
      const compact = window.matchMedia('(max-width: 1023px), (hover: none)').matches;

      if (compact) {
        const h1 = host.querySelector<HTMLElement>('.r3-hero-h1, .ah-hero-h1, h1');
        const tr = h1 ? h1.getBoundingClientRect() : null;
        const cx = hb.width / 2;
        const cy = tr && tr.height > 4 ? tr.top - hb.top + tr.height / 2 : vh * 0.42;
        const orbD = Math.min(hb.width * 0.96, window.innerHeight * 0.62, 640) * 0.62;
        const mw = Math.min(hb.width * 0.92, Math.max(orbD * 1.54, 310));
        const mh = mw * 1.04;

        const medW = Math.max(220, mw * 0.54);
        const medH = medW * 0.78;
        const smW = mw * 0.28;
        const smH = smW * 1.04;

        setLayout({
          main: { left: cx - mw / 2, top: cy - mh / 2, width: mw, height: mh },
          medium: { left: Math.max(8, cx - medW / 2), top: Math.min(hb.height - medH - 18, cy + mh * 0.22), width: medW, height: medH },
          small: { left: hb.width - smW * 0.85, top: Math.max(14, cy - mh * 0.56), width: smW, height: smH },
          ready: true,
        });
      } else {
        // 22 Dec final polish: balanced Hero composition.
        // 1. Main large Wand frame centred symmetrically behind the Hero copy
        //    (sized to hold the badge, headline, subtitle, CTAs and trust strip).
        const mainW = Math.round(Math.min(1040, hb.width * 0.74));
        const mainH = Math.round(Math.min(660, mainW * 0.64));
        const mainCx = hb.width / 2;
        const mainCy = vh * 0.5;

        // 2. Medium ambient sound-player frame anchored bottom-left, compact 255x160
        const medW = 255;
        const medH = 160;
        const medLeft = Math.round(hb.width * 0.045);
        const medTop = Math.round(vh - vh * 0.12 - medH);

        // 3. Small accent frame in the upper-left, clear of the headline letters
        const smW = 138;
        const smH = 138;
        const smLeft = Math.round(hb.width * 0.1);
        const smTop = Math.round(vh * 0.12);

        setLayout({
          main: { left: mainCx - mainW / 2, top: mainCy - mainH / 2, width: mainW, height: mainH },
          medium: { left: medLeft, top: medTop, width: medW, height: medH },
          small: { left: smLeft, top: smTop, width: smW, height: smH },
          ready: true,
        });
      }
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(host);
    window.addEventListener('resize', place);
    const t1 = window.setTimeout(place, 350);
    const t2 = window.setTimeout(place, 1100);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let tx = 0, ty = 0, px = 0, py = 0;
    const tick = () => {
      raf = 0;
      px += (tx - px) * 0.07;
      py += (ty - py) * 0.07;
      if (stageRef.current) {
        stageRef.current.style.setProperty('--ax-px', px.toFixed(2) + 'px');
        stageRef.current.style.setProperty('--ax-py', py.toFixed(2) + 'px');
      }
      if (Math.abs(tx - px) > 0.05 || Math.abs(ty - py) > 0.05) {
        raf = requestAnimationFrame(tick);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType === 'touch') return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      tx = nx * 16;
      ty = ny * 11;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('pointermove', onMove);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={stageRef} className="ax-portal-stage">
      {/* 1. Giant main Wand liquid shader portal behind HeroOrb */}
      <SinglePortal
        tone="main"
        className={`ax-orb-portal--main ${layout.ready ? 'is-ready' : ''}`}
        style={
          layout.ready
            ? {
                left: `${Math.round(layout.main.left)}px`,
                top: `${Math.round(layout.main.top)}px`,
                width: `${Math.round(layout.main.width)}px`,
                height: `${Math.round(layout.main.height)}px`,
              }
            : undefined
        }
      />

      {/* Liquid-glass stretch bridge connecting Hero cloud toward the right cloud rail with a 1-2px gap */}
      {layout.ready && (
        <div
          className="ax-cloud-bridge"
          aria-hidden="true"
          style={{
            left: `${Math.round(layout.main.left + layout.main.width - 14)}px`,
            top: `${Math.round(layout.main.top + layout.main.height * 0.56)}px`,
            width: `${Math.max(28, Math.round((typeof window !== 'undefined' ? window.innerWidth : 1440) - (layout.main.left + layout.main.width) - 96))}px`,
          }}
        >
          <svg viewBox="0 0 220 96" preserveAspectRatio="none" className="ax-cloud-bridge-svg">
            <defs>
              <linearGradient id="axBridgeFill" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="rgba(68, 197, 171, 0.34)" />
                <stop offset="50%" stopColor="rgba(128, 182, 255, 0.22)" />
                <stop offset="100%" stopColor="rgba(48, 122, 255, 0.38)" />
              </linearGradient>
              <linearGradient id="axBridgeRim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(195, 242, 255, 0.52)" />
                <stop offset="50%" stopColor="rgba(255, 253, 226, 0.34)" />
                <stop offset="100%" stopColor="rgba(165, 218, 255, 0.55)" />
              </linearGradient>
            </defs>
            <path
              d="M 4 8 C 68 30, 152 30, 216 10 L 216 86 C 152 66, 68 66, 4 88 Z"
              fill="url(#axBridgeFill)"
              stroke="url(#axBridgeRim)"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      )}

          </div>
  );
};

/**
 * Centered full-middle sculpted organic frame behind /sign-in & /sign-up.
 * Ultra-thin diffused border with the real Wand WebGL liquid gradient shader.
 */
export const AuthPortalFrame: React.FC<{ imageSrc?: string }> = () => (
  <div className="ax-auth-portal-wrap" aria-hidden="true">
    <SinglePortal
      tone="auth"
      className="ax-orb-portal--auth is-ready"
    />
  </div>
);

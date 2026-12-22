/**
 * LiquidWaveLoader: SAVED STANDALONE COMPONENT (reusable for future templates / products).
 *
 * This is the original Anorix rising-water loading screen, archived exactly as it looked and behaved before the
 * live site moved to the site-gradient + wind and leaves loader: a WebGL "liquid" colour field that rises in a
 * wavy 2D canvas water level, the ANORIX wordmark popping in letter by letter (0.30 s stagger) as rounded pixel
 * blocks that merge into a solid gradient wordmark, then a "With sound" / "Quietly" choice that drains the water.
 *
 * It is fully detached from the live site: nothing in the app imports it. It has no dependency on the site's
 * router, smooth-scroll, buttons, CSS or sound engine (its own styles are in ./LiquidWaveLoader.css).
 * Drop it into any React 18+/Next client tree:
 *
 *   <LiquidWaveLoader variant="water" onChoice={(withSound) => ...} onExit={() => setDone(true)} />
 *
 * Props
 *   variant      'water' | 'wind' | 'ice' | 'home-areas'   colour/decoration variants (default 'water')
 *   contained    fill the nearest positioned parent instead of the viewport (default false)
 *   popTrackUrl  optional 13.5 s track holding six letter pops (default /audio/letter-pops-elevenlabs-track.wav); null = silent
 *   popUrl       optional single-pop fallback (default /audio/pop-elevenlabs-clean.wav); null = silent
 *   onChoice     called with true ("With sound") or false ("Quietly") when the visitor picks
 *   onExit       called once the water has drained and the component has removed itself
 *
 * Archived on 2026-12-21 from src/components/v6/Intro.tsx (Operation 1, Step 1).
 */
'use client';
import React, { useEffect, useRef, useState } from 'react';
import './LiquidWaveLoader.css';

export type LiquidVariant = 'water' | 'wind' | 'ice' | 'home-areas';

const WORD = 'ANORIX';
const G: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
};

const WATER_FS = `precision mediump float;
uniform vec2 r; uniform float t; uniform float mode;
const vec3 mid = vec3(.020, .071, .212);
const vec3 nig = vec3(.063, .090, .294);
const vec3 cob = vec3(.090, .251, .663);
const vec3 blu = vec3(.310, .486, 1.00);
const vec3 tea = vec3(.267, .773, .671);
const vec3 cor = vec3(1.00, .420, .298);
const vec3 cre = vec3(1.00, .992, .886);
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p) { float v = 0.0, a = 0.5; mat2 k = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 5; i++) { v += a * n(p); p = k * p; a *= 0.5; } return v; }
float caustic(vec2 uv, float tm) { vec2 p = uv * 5.2; float c1 = sin(p.x * 1.4 + tm * 1.1 + sin(p.y * 1.6 - tm * 0.8)); float c2 = sin(p.y * 1.5 - tm * 0.9 + sin(p.x * 1.3 + tm * 0.7)); return pow(clamp(1.0 - abs(c1 + c2) * 0.5, 0.0, 1.0), 4.5); }
vec3 rampBlue(float x) { vec3 c = mix(mid, nig, smoothstep(0.0, 0.22, x)); c = mix(c, cob, smoothstep(0.22, 0.46, x)); c = mix(c, blu, smoothstep(0.46, 0.70, x)); c = mix(c, tea, smoothstep(0.70, 0.88, x)); return mix(c, cre, smoothstep(0.88, 1.0, x) * 0.42); }
void main() {
  vec2 uv = gl_FragCoord.xy / r; float z = min(r.x, r.y); vec2 p = (gl_FragCoord.xy - 0.5 * r) / z * 0.88;
  float T = t * 0.22;
  vec2 q = vec2(fbm(p * 1.1 + vec2(0.0, T)), fbm(p * 1.1 + vec2(5.2, 1.3) - T * 0.7));
  vec2 w = vec2(fbm(p + 3.8 * q + vec2(1.7, 9.2) + T * 0.55), fbm(p + 3.8 * q + vec2(8.3, 2.8) - T * 0.45));
  float f = fbm(p + 3.6 * w); float x = pow(smoothstep(0.18, 0.86, f), 1.25);
  vec3 col;
  if (mode < 0.5) {
    col = rampBlue(x * 0.92 + uv.y * 0.14);
    float ca = caustic(p * 0.7 + q * 0.35, t * 0.85);
    col += mix(blu, tea, 0.55) * ca * 0.22 + cre * pow(ca, 2.0) * 0.12;
  } else {
    vec3 obs = vec3(.027, .043, .078);
    col = mix(obs, mid, 0.45 + 0.35 * x);
    vec2 dL = (uv - vec2(0.18, 0.76)) * vec2(1.2, 1.4);
    vec2 dR = (uv - vec2(0.80, 0.48)) * vec2(1.1, 1.2);
    vec2 dT = (uv - vec2(0.86, 0.24)) * vec2(1.3, 1.4);
    col += cor * exp(-dot(dL, dL) * 3.8) * (0.28 + 0.14 * x);
    col += cob * exp(-dot(dR, dR) * 3.2) * (0.55 + 0.25 * x);
    col += tea * exp(-dot(dT, dT) * 4.5) * (0.34 + 0.18 * x);
    float ca = caustic(p * 0.7 + q * 0.35, t * 0.85);
    col += mix(blu, cre, 0.35) * ca * 0.14;
  }
  col *= 1.0 - 0.36 * smoothstep(0.42, 1.22, length(uv - 0.5) * 1.28);
  gl_FragColor = vec4(col, 1.0);
}`;

export interface LiquidWaveLoaderProps {
  variant?: LiquidVariant;
  contained?: boolean;
  popTrackUrl?: string | null;
  popUrl?: string | null;
  onChoice?: (withSound: boolean) => void;
  onExit?: () => void;
  className?: string;
}

export const LiquidWaveLoader: React.FC<LiquidWaveLoaderProps> = ({
  variant = 'water',
  contained = false,
  popTrackUrl = '/audio/letter-pops-elevenlabs-track.wav',
  popUrl = '/audio/pop-elevenlabs-clean.wav',
  onChoice,
  onExit,
  className,
}) => {
  const [show, setShow] = useState(true);
  const [gateVisible, setGateVisible] = useState(false);
  const [draining, setDraining] = useState(false);
  const bgRef = useRef<HTMLCanvasElement>(null);
  const txtRef = useRef<HTMLCanvasElement>(null);
  const smRef = useRef<HTMLCanvasElement>(null);
  const drainStartRef = useRef<number | null>(null);
  const soundEnabledRef = useRef<boolean>(false);
  const audioRef = useRef<{ ac: AudioContext | null; buf: AudioBuffer | null; track: AudioBuffer | null }>({ ac: null, buf: null, track: null });
  const cbRef = useRef({ onChoice, onExit });
  cbRef.current = { onChoice, onExit };

  useEffect(() => {
    if (!show) return;
    const bgc = bgRef.current, c = txtRef.current, sm = smRef.current;
    if (!bgc || !c || !sm) return;
    const bgx = bgc.getContext('2d'), ctx = c.getContext('2d');
    if (!bgx || !ctx) return;

    // Letter pops reuse the existing ElevenLabs files only (no new audio generated):
    // the 13.5 s track holds six slightly different pops, one used per letter.
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AC && !audioRef.current.ac) { try { audioRef.current.ac = new AC(); } catch {} }
    const decode = (url: string) => fetch(url).then((r) => r.arrayBuffer()).then((b) => {
      const ac = audioRef.current.ac;
      return ac ? ac.decodeAudioData(b) : null;
    });
    if (popUrl) decode(popUrl).then((d) => { if (d) audioRef.current.buf = d; }).catch(() => {});
    if (popTrackUrl) decode(popTrackUrl).then((d) => { if (d) audioRef.current.track = d; }).catch(() => {});

    // [start, end] in seconds inside letter-pops-elevenlabs-track.wav
    const POPS_IN: [number, number][] = [[2.560, 2.700], [2.832, 2.965], [3.160, 3.300], [3.432, 3.560], [3.732, 3.858], [4.032, 4.165]];
    const PITCH_IN = [0.94, 0.97, 1.0, 1.03, 1.06, 1.09];
    // reverse: same six pops, each a touch lower so leaving sounds different from arriving
    const PITCH_OUT = [0.90, 0.93, 0.96, 0.99, 1.02, 1.05];

    const playSlice = (buf: AudioBuffer, ac: AudioContext, seg: [number, number], rate: number, gainDb: number, pan: number) => {
      const s = ac.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
      const g = ac.createGain();
      const peak = Math.pow(10, gainDb / 20);
      const at = ac.currentTime;
      const len = (seg[1] - seg[0]) / rate;
      // short fade-in/out so a slice never clicks
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.004);
      g.gain.setValueAtTime(peak, at + Math.max(0.006, len - 0.03));
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      let tail: AudioNode = g;
      if (typeof ac.createStereoPanner === 'function') {
        const pn = ac.createStereoPanner(); pn.pan.value = pan; g.connect(pn); tail = pn;
      }
      // gentle warmth: keep the body, soften anything harsh
      if (typeof ac.createBiquadFilter === 'function') {
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 6500; f.Q.value = 0.5;
        tail.connect(f); f.connect(ac.destination);
      } else tail.connect(ac.destination);
      s.connect(g);
      s.start(at, seg[0], seg[1] - seg[0]);
    };

    // dir 'in': letters popping in (A -> X). dir 'out': letters popping away in reverse (X -> A).
    const playPop = (gainDb: number, k = 0, dir: 'in' | 'out' = 'in') => {
      const { ac, buf, track } = audioRef.current;
      if (!ac || ac.state !== 'running') return;
      const idx = Math.max(0, Math.min(5, k));
      const pan = (idx - 2.5) / 2.5 * 0.35;
      if (track) {
        if (dir === 'in') playSlice(track, ac, POPS_IN[idx], PITCH_IN[idx], gainDb, pan);
        else {
          playSlice(track, ac, POPS_IN[idx], PITCH_OUT[idx], gainDb, pan);
        }
        return;
      }
      if (!buf) return;
      const s = ac.createBufferSource(); s.buffer = buf;
      s.playbackRate.value = dir === 'in' ? PITCH_IN[idx] : PITCH_OUT[idx];
      const g = ac.createGain(); g.gain.value = Math.pow(10, gainDb / 20);
      s.connect(g).connect(ac.destination); s.start();
    };

    let W = window.innerWidth, H = window.innerHeight;
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
    const easeOut = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
    const back = (t: number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

    const gl = sm.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: true });
    let uR: WebGLUniformLocation | null = null, uT: WebGLUniformLocation | null = null, uM: WebGLUniformLocation | null = null;
    if (gl) {
      const sh = (ty: number, src: string) => { const o = gl.createShader(ty)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, WATER_FS));
      gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      uR = gl.getUniformLocation(pr, 'r'); uT = gl.getUniformLocation(pr, 't'); uM = gl.getUniformLocation(pr, 'mode');
    }

    let seed = 42;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const bubbles = Array.from({ length: 30 }, () => ({ x: rnd(), y: rnd(), r: 1.5 + rnd() * 3.8, spd: 0.04 + rnd() * 0.07, wob: rnd() * 6.28, a: 0.16 + rnd() * 0.3 }));
    const leaves = Array.from({ length: 12 }, (_, i) => ({ x: rnd(), y: 0.14 + rnd() * 0.72, sz: 10 + rnd() * 14, vx: 0.07 + rnd() * 0.08, rot: rnd() * 6.28, spin: (rnd() - 0.5) * 1.4, phase: i, tint: i % 3 === 0 ? '#44c5ab' : (i % 3 === 1 ? '#7aa4ff' : '#fffde2') }));
    const streaks = Array.from({ length: 7 }, (_, i) => ({ y: 0.18 + (i / 7) * 0.64, len: 140 + rnd() * 180, spd: 0.22 + rnd() * 0.16, off: rnd(), amp: 12 + rnd() * 14 }));
    const ice = Array.from({ length: 15 }, (_, i) => ({ x: 0.06 + (i / 14) * 0.88, w: 16 + rnd() * 24, h: 10 + rnd() * 20, depth: -4 + rnd() * 38, rot: (rnd() - 0.5) * 0.45, phase: rnd() * 6.28, icicle: i % 3 === 0 }));

    type Cell = { x: number; y: number; diag: number; tl: boolean; tr: boolean; br: boolean; bl: boolean; rt: boolean; dn: boolean };
    type Letter = { ch: string; w: number; on: (x: number, y: number) => boolean; cells: Cell[]; x: number };
    let totalCols = 0, cell = 36, gap = 4, ox = 0, oy = 0, PAD = 44;
    let letters: Letter[] = [];
    let grad: CanvasGradient;
    let solid: HTMLCanvasElement;

    const build = () => {
      W = window.innerWidth; H = window.innerHeight;
      bgc.width = W; bgc.height = H; c.width = W; c.height = H;
      sm.width = Math.max(2, Math.round(W * 0.5)); sm.height = Math.max(2, Math.round(H * 0.5));
      if (gl) gl.viewport(0, 0, sm.width, sm.height);
      totalCols = WORD.split('').reduce((a, ch) => a + G[ch][0].length, 0) + (WORD.length - 1) * 1.5;
      cell = Math.min(42, (W * 0.78) / totalCols);
      gap = Math.max(1.5, cell * 0.12);
      ox = (W - totalCols * cell) / 2; oy = H * 0.40 - 3.5 * cell;
      letters = []; let x0 = 0;
      WORD.split('').forEach((ch) => {
        const g = G[ch], w = g[0].length, cells: Cell[] = [];
        const on = (x: number, y: number) => y >= 0 && y < 7 && x >= 0 && x < w && g[y][x] === '#';
        for (let y = 0; y < 7; y++) for (let x = 0; x < w; x++) if (on(x, y)) {
          cells.push({ x, y, diag: x + y, tl: !on(x - 1, y) && !on(x, y - 1), tr: !on(x + 1, y) && !on(x, y - 1), br: !on(x + 1, y) && !on(x, y + 1), bl: !on(x - 1, y) && !on(x, y + 1), rt: on(x + 1, y), dn: on(x, y + 1) });
        }
        letters.push({ ch, w, on, cells, x: ox + x0 * cell }); x0 += w + 1.5;
      });
      grad = ctx.createLinearGradient(ox, 0, ox + totalCols * cell, 0);
      grad.addColorStop(0, '#fffde2'); grad.addColorStop(0.4, '#ffe3cc'); grad.addColorStop(0.72, '#ff9474'); grad.addColorStop(1, '#ff6b4c');

      PAD = Math.ceil(cell * 1.2);
      solid = document.createElement('canvas'); solid.width = Math.ceil(totalCols * cell + PAD * 2); solid.height = Math.ceil(7 * cell + PAD * 2);
      const raw = document.createElement('canvas'); raw.width = solid.width; raw.height = solid.height; const r = raw.getContext('2d')!; r.fillStyle = '#fff';
      letters.forEach((L) => {
        const bx = L.x - ox + PAD, by = PAD;
        for (let y = 0; y < 7; y++) for (let x = 0; x < L.w; x++) {
          if (!L.on(x, y)) continue;
          r.fillRect(bx + x * cell - 0.6, by + y * cell - 0.6, cell + 1.2, cell + 1.2);
          for (const dx of [1, -1]) {
            if (L.on(x + dx, y + 1)) {
              const ax = bx + x * cell, ay = by + y * cell;
              r.beginPath();
              if (dx === 1) { r.moveTo(ax, ay + cell); r.lineTo(ax + cell, ay); r.lineTo(ax + 2 * cell, ay + cell); r.lineTo(ax + cell, ay + 2 * cell); }
              else { r.moveTo(ax + cell, ay + cell); r.lineTo(ax, ay); r.lineTo(ax - cell, ay + cell); r.lineTo(ax, ay + 2 * cell); }
              r.closePath(); r.fill();
            }
          }
        }
      });
      const b1 = document.createElement('canvas'); b1.width = solid.width; b1.height = solid.height; const b1x = b1.getContext('2d')!;
      b1x.filter = 'blur(' + Math.max(2, Math.round(cell * 0.22)) + 'px)'; b1x.drawImage(raw, 0, 0);
      const id = b1x.getImageData(0, 0, solid.width, solid.height); const d = id.data;
      for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; d[i] = 255; d[i + 1] = 255; d[i + 2] = 255; d[i + 3] = a > 128 ? Math.min(255, (a - 115) * 6) : 0; }
      const sc = solid.getContext('2d')!; sc.putImageData(id, 0, 0); sc.globalCompositeOperation = 'source-in';
      const g2 = sc.createLinearGradient(PAD, 0, PAD + totalCols * cell, 0);
      g2.addColorStop(0, '#fffde2'); g2.addColorStop(0.4, '#ffe3cc'); g2.addColorStop(0.72, '#ff9474'); g2.addColorStop(1, '#ff6b4c');
      sc.fillStyle = g2; sc.fillRect(0, 0, solid.width, solid.height);
    };
    build();
    window.addEventListener('resize', build);

    const waveY = (nx: number, baseY: number, t: number, amp: number, ph: number) => {
      const a = (14 + 10 * amp) * Math.min(1, W / 900);
      return baseY + Math.sin(nx * 7.5 + t * 2.1 + ph) * a * 0.55 + Math.sin(nx * 16.3 - t * 1.5 + ph * 1.6) * a * 0.28 + Math.cos(nx * 28.0 + t * 2.9 - ph) * a * 0.14;
    };
    const traceWave = (level: number, t: number, ph: number, lift: number) => {
      const baseY = H * (1 - level) - lift, amp = Math.sin(clamp(level) * Math.PI);
      bgx.beginPath(); bgx.moveTo(0, H + 40);
      for (let i = 0; i <= 64; i++) {
        const nx = i / 64;
        bgx.lineTo(nx * W, level >= 0.998 ? -10 : (level <= 0.002 ? H + 40 : waveY(nx, baseY, t, amp, ph)));
      }
      bgx.lineTo(W, H + 40); bgx.closePath();
    };
    const rr = (x: number, y: number, w: number, h: number, r: number[]) => {
      ctx.beginPath(); ctx.moveTo(x + r[0], y); ctx.lineTo(x + w - r[1], y); ctx.arcTo(x + w, y, x + w, y + r[1], r[1]);
      ctx.lineTo(x + w, y + h - r[2]); ctx.arcTo(x + w, y + h, x + w - r[2], y + h, r[2]);
      ctx.lineTo(x + r[3], y + h); ctx.arcTo(x, y + h, x, y + h - r[3], r[3]);
      ctx.lineTo(x, y + r[0]); ctx.arcTo(x, y, x + r[0], y, r[0]); ctx.closePath(); ctx.fill();
    };
    const drawCell = (L: Letter, cl: Cell, sc: number, mo: number, lift: number, grow: number) => {
      const sz0 = cell - gap, sz = sz0 + (cell * 1.06 - sz0) * grow, big = sz / 2, small = Math.min(sz0 * 0.22, 5);
      const cx = L.x + cl.x * cell + cell / 2, cy = oy + cl.y * cell + cell / 2 - lift, s2 = sz * sc;
      if (s2 <= 0.3) return;
      const k = s2 / sz, f = (r: number) => (big + (r - big) * mo) * k;
      rr(cx - s2 / 2, cy - s2 / 2, s2, s2, [f(cl.tl ? big : small), f(cl.tr ? big : small), f(cl.br ? big : small), f(cl.bl ? big : small)]);
      if (grow > 0 && sc >= 0.999) { ctx.save(); ctx.globalAlpha *= grow; if (cl.rt) ctx.fillRect(cx, cy - s2 / 2, cell, s2); if (cl.dn) ctx.fillRect(cx - s2 / 2, cy, s2, cell); ctx.restore(); }
    };

    const T0 = 2.1, STAG = 0.30, FILL0 = 4.6, FILL1 = 5.6, GATE = 5.8;
    const t0 = performance.now();
    const playedIn = new Set<number>();
    const playedOut = new Set<number>();
    let gateShown = false;
    let raf = 0;

    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      const drainStart = drainStartRef.current;
      let rev = 0;
      if (drainStart !== null) {
        rev = clamp((now - drainStart) / 2100);
        if (rev >= 1) {
          cbRef.current.onExit?.();
          setShow(false);
          return;
        }
      }

      const tf = drainStart === null ? t : Math.max(0, FILL1 * (1 - ease(rev) * 1.15));
      const level = drainStart === null ? easeOut((t - 0.1) / 1.9) : 1 - ease(rev);

      if (gl) {
        gl.uniform2f(uR, sm.width, sm.height); gl.uniform1f(uT, 18 + t);
        gl.uniform1f(uM, variant === 'home-areas' ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      bgx.clearRect(0, 0, W, H);
      if (drainStart === null) {
        bgx.fillStyle = '#051236'; bgx.fillRect(0, 0, W, H);
      }
      if (level > 0.002) {
        if (level > 0.01 && level < 0.995) { bgx.save(); traceWave(level, t * 0.9, 1.8, 12); bgx.fillStyle = 'rgba(122,178,255,0.16)'; bgx.fill(); bgx.restore(); }
        bgx.save(); traceWave(level, t, 0, 0); bgx.clip(); bgx.drawImage(sm, 0, 0, W, H);
        const topY = H * (1 - level);
        const sheen = bgx.createLinearGradient(0, topY, 0, topY + H * 0.28);
        sheen.addColorStop(0, 'rgba(190,232,255,0.26)'); sheen.addColorStop(0.35, 'rgba(79,124,255,0.08)'); sheen.addColorStop(1, 'rgba(5,18,54,0)');
        bgx.fillStyle = sheen; bgx.fillRect(0, Math.max(0, topY - 30), W, H * 0.34);
        bgx.lineWidth = 1.1;
        for (const b of bubbles) {
          const by = H - (((b.y + t * b.spd) % 1) * H); if (by < topY + 14) continue;
          const bx = b.x * W + Math.sin(t * 1.6 + b.wob) * 10;
          const al = b.a * clamp((by - topY) / 90) * clamp(level * 1.4);
          bgx.strokeStyle = 'rgba(220,244,255,' + al.toFixed(3) + ')'; bgx.beginPath(); bgx.arc(bx, by, b.r, 0, 6.283); bgx.stroke();
        }
        if (variant === 'ice') {
          for (const ic of ice) {
            const sy = level >= 0.995 ? 28 + ic.depth * 1.4 : waveY(ic.x, H * (1 - level), t, Math.sin(clamp(level) * Math.PI), 0) + ic.depth;
            if (sy > H + 40) continue;
            bgx.save(); bgx.translate(ic.x * W + Math.sin(t * 0.8 + ic.phase) * 9, sy + Math.cos(t * 1.4 + ic.phase) * 4); bgx.rotate(ic.rot + Math.sin(t + ic.phase) * 0.08);
            bgx.beginPath();
            if (ic.icicle) { bgx.moveTo(0, -ic.h * 0.9); bgx.lineTo(ic.w * 0.36, -ic.h * 0.2); bgx.lineTo(0, ic.h * 1.1); bgx.lineTo(-ic.w * 0.36, -ic.h * 0.2); }
            else { bgx.moveTo(-ic.w * 0.45, -ic.h * 0.45); bgx.lineTo(ic.w * 0.35, -ic.h * 0.55); bgx.lineTo(ic.w * 0.55, ic.h * 0.25); bgx.lineTo(-ic.w * 0.25, ic.h * 0.52); bgx.lineTo(-ic.w * 0.55, ic.h * 0.05); }
            bgx.closePath(); bgx.fillStyle = 'rgba(200,234,255,0.28)'; bgx.fill(); bgx.strokeStyle = 'rgba(255,253,226,0.56)'; bgx.lineWidth = 1.1; bgx.stroke(); bgx.restore();
          }
        }
        bgx.restore();
        if (level > 0.01 && level < 0.995) {
          const baseY = H * (1 - level), amp = Math.sin(clamp(level) * Math.PI);
          bgx.save(); bgx.beginPath();
          for (let i = 0; i <= 64; i++) { const nx = i / 64, y = waveY(nx, baseY, t, amp, 0); if (i === 0) bgx.moveTo(0, y); else bgx.lineTo(nx * W, y); }
          bgx.strokeStyle = 'rgba(255,253,226,0.72)'; bgx.lineWidth = 2.2; bgx.shadowColor = 'rgba(122,184,255,0.85)'; bgx.shadowBlur = 14; bgx.stroke(); bgx.restore();
        }
        if (variant === 'wind' && level > 0.08) {
          bgx.save(); bgx.globalAlpha = clamp(level * 1.3) * 0.78;
          for (const ws of streaks) {
            const x0 = ((ws.off + t * ws.spd) % 1.4 - 0.2) * W, y0 = ws.y * H;
            const g = bgx.createLinearGradient(x0 - ws.len, y0, x0, y0);
            g.addColorStop(0, 'rgba(159,184,255,0)'); g.addColorStop(1, 'rgba(255,253,226,0.68)');
            bgx.strokeStyle = g; bgx.lineWidth = 2.1; bgx.lineCap = 'round'; bgx.beginPath();
            for (let k = 0; k <= 16; k++) { const u = k / 16, px = x0 - ws.len * (1 - u), py = y0 + Math.sin(u * 6.28 + t * 3.1 + ws.off * 6) * ws.amp * u; if (k === 0) bgx.moveTo(px, py); else bgx.lineTo(px, py); }
            bgx.stroke();
          }
          for (const lf of leaves) {
            const lx = (((lf.x + t * lf.vx) % 1.25) + 1.25) % 1.25 - 0.12, ly = lf.y + Math.sin(t * 1.7 + lf.phase) * 0.04;
            bgx.save(); bgx.translate(lx * W, ly * H); bgx.rotate(lf.rot + t * lf.spin);
            bgx.beginPath(); bgx.moveTo(-lf.sz, 0); bgx.quadraticCurveTo(0, -lf.sz * 0.5, lf.sz, 0); bgx.quadraticCurveTo(0, lf.sz * 0.5, -lf.sz, 0); bgx.closePath();
            bgx.fillStyle = lf.tint + '33'; bgx.fill(); bgx.strokeStyle = lf.tint; bgx.lineWidth = 1.4; bgx.stroke(); bgx.restore();
          }
          bgx.restore();
        }
      }

      ctx.clearRect(0, 0, W, H);
      const grow = ease((tf - FILL0) / (FILL1 - FILL0));
      const solidA = ease((grow - 0.45) / 0.55);
      ctx.fillStyle = grad;
      if (solidA < 1) {
        ctx.save(); ctx.globalAlpha = 1 - solidA;
        letters.forEach((L, k) => {
          const st = T0 + k * STAG;
          if (drainStart === null && t >= st && !playedIn.has(k)) { playedIn.add(k); playPop(-7, k, 'in'); }
          if (drainStart !== null && tf < st + 0.05 && !playedOut.has(k)) { playedOut.add(k); if (soundEnabledRef.current) playPop(-9, k, 'out'); }
          const lq = clamp((tf - st - 0.1) / 0.5), lift = Math.sin(Math.min(1, lq) * Math.PI) * cell * 0.35 * (1 - grow);
          L.cells.forEach((cl) => {
            const tc = st + cl.diag * 0.028, q = clamp((tf - tc) / 0.18); if (q <= 0) return;
            const m = clamp((tf - tc - 0.16) / 0.3), mm = m * m * (3 - 2 * m), sc = q < 1 ? back(q) : 1;
            drawCell(L, cl, sc * (0.78 + 0.22 * mm), mm, lift, grow);
          });
        });
        ctx.restore();
      }
      if (solidA > 0) {
        ctx.save(); ctx.globalAlpha = solidA;
        const sc = 0.985 + 0.015 * solidA, cx = W / 2, cy = oy + 3.5 * cell;
        ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
        ctx.drawImage(solid, ox - PAD, oy - PAD);
        ctx.restore();
      }

      if (!gateShown && t >= GATE && drainStart === null) { gateShown = true; setGateVisible(true); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', build); };
  }, [show, variant, popUrl, popTrackUrl]);

  const choose = (withSound: boolean) => {
    if (draining) return;
    soundEnabledRef.current = withSound;
    if (withSound && audioRef.current.ac?.state === 'suspended') audioRef.current.ac.resume().catch(() => {});
    cbRef.current.onChoice?.(withSound);
    setGateVisible(false);
    setDraining(true);
    drainStartRef.current = performance.now();
  };

  if (!show) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Loading"
      className={'lwl-root' + (className ? ' ' + className : '')}
      style={{ position: contained ? 'absolute' : 'fixed', inset: 0, zIndex: 9999, pointerEvents: draining ? 'none' : 'auto', overflow: 'hidden' }}
    >
      <canvas ref={smRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', visibility: 'hidden' }} />
      <canvas ref={bgRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <canvas ref={txtRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      <div className={'lwl-gate' + (gateVisible ? ' is-on' : '')}>
        <div className="lwl-label">How do you want to enter?</div>
        <div className="lwl-row">
          <button type="button" className="lwl-btn" onClick={() => choose(true)}>With sound</button>
          <button type="button" className="lwl-btn" onClick={() => choose(false)}>Quietly</button>
        </div>
      </div>
    </div>
  );
};

export default LiquidWaveLoader;

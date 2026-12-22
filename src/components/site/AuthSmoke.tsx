'use client';

import React, { useEffect, useRef } from 'react';

/* Flowing liquid gradient shader (Wand-inspired domain-warped FBM in the hero orb's palette):
 * night -> cobalt -> luminous blue -> teal -> cream + coral wisps + fine caustic ridges.
 * Drawn at capped resolution & 60fps, pauses when tab is hidden or scrolled off-screen,
 * renders one still frame under reduced motion, and releases its WebGL context cleanly on unmount. */
const SMOKE_FS = `precision mediump float;
uniform vec2 r;
uniform float t;
uniform vec3 m; // m.xy pointer (canvas px, eased), m.z pointer strength 0..1
uniform float uHue;
uniform float uCoral;
uniform float uBright;
uniform float uZoom;

// the hero orb's palette (components/morph/shaders.ts): night, cobalt, blue, teal, coral, cream
const vec3 nig = vec3(.063, .090, .294), cob = vec3(.090, .251, .663), blu = vec3(.31, .486, 1.);
const vec3 tea = vec3(.267, .773, .671), cor = vec3(1., .42, .298), cre = vec3(1., .992, .886);

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h(i), h(i + vec2(1.0, 0.0)), f.x),
    mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 k = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * n(p); p = k * p; a *= 0.5; }
  return v;
}

vec3 hueRotate(vec3 col, float angle) {
  if (abs(angle) < 0.001) return col;
  vec3 k = vec3(0.57735);
  float c = cos(angle), s = sin(angle);
  return col * c + cross(k, col) * s + k * dot(k, col) * (1.0 - c);
}

// distinct bands, dark to bright: night -> cobalt -> blue -> teal -> cream
vec3 ramp(float x) {
  vec3 c = mix(nig * 0.28, nig, smoothstep(0.0, 0.2, x));
  c = mix(c, cob, smoothstep(0.2, 0.4, x));
  c = mix(c, blu, smoothstep(0.42, 0.6, x));
  c = mix(c, tea, smoothstep(0.62, 0.78, x));
  return mix(c, cre, smoothstep(0.84, 0.98, x));
}

void main() {
  float z = min(r.x, r.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * r) / z * uZoom;
  vec2 mp = (m.xy - 0.5 * r) / z * uZoom, d = p - mp;
  float near = exp(-dot(d, d) * 5.0) * m.z;
  float sw = near * 1.8; // liquid curls around the pointer
  p = mp + mat2(cos(sw), -sin(sw), sin(sw), cos(sw)) * d;
  float T = t * 0.2;
  vec2 q = vec2(fbm(p * 1.1 + vec2(0.0, T)), fbm(p * 1.1 + vec2(5.2, 1.3) - T * 0.8));
  vec2 w = vec2(fbm(p + 4.2 * q + vec2(1.7, 9.2) + T * 0.6), fbm(p + 4.2 * q + vec2(8.3, 2.8) - T * 0.5));
  float f = fbm(p + 4.0 * w);
  float x = pow(smoothstep(0.2, 0.86, f), 1.3);
  vec3 col = ramp(x);
  col = mix(col, cor, smoothstep(0.6, 0.8, q.y) * smoothstep(0.3, 0.7, x) * uCoral);
  col += cre * pow(1.0 - abs(sin((f + w.y) * 12.0)), 8.0) * smoothstep(0.35, 0.8, x) * 0.1;
  col += (blu * 0.4 + cre * 0.18) * near * (0.35 + x);
  col = clamp(hueRotate(col, uHue) * uBright, 0.0, 1.0);
  vec2 uv = gl_FragCoord.xy / r;
  col *= 1.0 - 0.42 * smoothstep(0.42, 1.2, length(uv - 0.5) * 1.3);
  gl_FragColor = vec4(col, 1.0);
}`;

export interface AuthSmokeProps {
  className?: string;
  interactive?: boolean;
  /** Size canvas to its own container instead of window viewport (used inside OrbPortalFrame) */
  fitContainer?: boolean;
  /** Pause animation via IntersectionObserver when scrolled off-screen */
  pauseOffscreen?: boolean;
  /** Subtle Rodrigues hue rotation in radians (0 = exact original Wand palette) */
  hueShift?: number;
  /** Coral wisp blend strength (default 0.7) */
  coralBoost?: number;
  /** Overall luminance multiplier (default 1.0) */
  brightness?: number;
  /** Initial shader time offset so multiple frames never look identical */
  timeOffset?: number;
  /** Spatial frequency zoom (default 0.85) */
  zoom?: number;
}

export const AuthSmoke: React.FC<AuthSmokeProps> = ({
  className = 'ax-smoke',
  interactive = true,
  fitContainer = false,
  pauseOffscreen = false,
  hueShift = 0,
  coralBoost = 0.7,
  brightness = 1.0,
  timeOffset = 20,
  zoom = 0.85,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    const gl = c?.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!c || !gl) return;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }');
    const fs = sh(gl.FRAGMENT_SHADER, SMOKE_FS);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
      return;
    }

    gl.useProgram(prog);
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uR = gl.getUniformLocation(prog, 'r');
    const uT = gl.getUniformLocation(prog, 't');
    const uM = gl.getUniformLocation(prog, 'm');
    const uHue = gl.getUniformLocation(prog, 'uHue');
    const uCoral = gl.getUniformLocation(prog, 'uCoral');
    const uBright = gl.getUniformLocation(prog, 'uBright');
    const uZoom = gl.getUniformLocation(prog, 'uZoom');

    gl.uniform1f(uHue, hueShift);
    gl.uniform1f(uCoral, coralBoost);
    gl.uniform1f(uBright, brightness);
    gl.uniform1f(uZoom, zoom);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ptr = { tx: 0, ty: 0, x: 0, y: 0, on: 0, k: 0 };
    let raf = 0;
    let last = 0;
    let time = timeOffset;
    let inView = true;

    const size = () => {
      let w: number;
      let h: number;
      if (fitContainer) {
        const rect = c.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.15);
        const rawW = Math.max(1, Math.round(rect.width * dpr));
        const rawH = Math.max(1, Math.round(rect.height * dpr));
        const maxDim = 560;
        const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
        w = Math.max(1, Math.round(rawW * scale));
        h = Math.max(1, Math.round(rawH * scale));
      } else {
        const K = 0.5;
        w = Math.max(1, Math.round(window.innerWidth * K));
        h = Math.max(1, Math.round(window.innerHeight * K));
      }
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const draw = () => {
      if (c.width < 2 || c.height < 2) return;
      gl.uniform2f(uR, c.width, c.height);
      gl.uniform1f(uT, time);
      gl.uniform3f(uM, ptr.x, ptr.y, ptr.k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      c.dataset.on = '1';
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 60 - 1) return;
      const dt = Math.min((now - (last || now)) / 1000, 0.1);
      time += dt;
      last = now;
      const e = Math.min(1, dt * 3.5);
      ptr.x += (ptr.tx - ptr.x) * e;
      ptr.y += (ptr.ty - ptr.y) * e;
      ptr.k += (ptr.on - ptr.k) * Math.min(1, dt * 2);
      draw();
    };

    const start = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      size();
      if (still.matches || document.hidden || !inView) {
        draw();
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const onResize = () => {
      size();
      if (still.matches || !inView) draw();
    };

    const onMove = (ev: PointerEvent) => {
      if (fitContainer) {
        const rect = c.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return;
        const sx = c.width / rect.width;
        const sy = c.height / rect.height;
        ptr.tx = (ev.clientX - rect.left) * sx;
        ptr.ty = (rect.bottom - ev.clientY) * sy;
      } else {
        const K = 0.5;
        ptr.tx = ev.clientX * K;
        ptr.ty = (window.innerHeight - ev.clientY) * K;
      }
      if (!ptr.on) {
        ptr.x = ptr.tx;
        ptr.y = ptr.ty;
      }
      ptr.on = 1;
    };
    const onLeave = () => { ptr.on = 0; };

    let ro: ResizeObserver | null = null;
    if (fitContainer && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(c);
    }

    let io: IntersectionObserver | null = null;
    if (pauseOffscreen && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const vis = entries[0]?.isIntersecting ?? true;
          if (vis !== inView) {
            inView = vis;
            start();
          }
        },
        { rootMargin: '120px' }
      );
      io.observe(c);
    }

    start();
    window.addEventListener('resize', onResize);
    if (interactive) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    document.addEventListener('visibilitychange', start);
    still.addEventListener('change', start);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      if (interactive) {
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
      }
      document.removeEventListener('visibilitychange', start);
      still.removeEventListener('change', start);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [interactive, fitContainer, pauseOffscreen, hueShift, coralBoost, brightness, timeOffset, zoom]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
};

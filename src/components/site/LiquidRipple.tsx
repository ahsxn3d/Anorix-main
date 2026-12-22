'use client';

/**
 * Own liquid-ripple hover for work/project images.
 * Inspired by GSAP Vault Liquid Ripple Image behaviour (rings, refraction, settle),
 * but original WebGL height-field code — not Vault source.
 * Desktop fine-pointer hover only; static on touch / reduced motion / no WebGL.
 */

import React, { useEffect, useRef } from 'react';

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Max refraction in UV space */
  strength?: number;
};

const VS = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FS = `
precision highp float;
uniform sampler2D u_img;
uniform sampler2D u_h;
uniform vec2 u_texel;
uniform float u_refract;
varying vec2 v_uv;
void main() {
  float c = texture2D(u_h, v_uv).r;
  float r = texture2D(u_h, v_uv + vec2(u_texel.x, 0.0)).r;
  float l = texture2D(u_h, v_uv - vec2(u_texel.x, 0.0)).r;
  float t = texture2D(u_h, v_uv + vec2(0.0, u_texel.y)).r;
  float b = texture2D(u_h, v_uv - vec2(0.0, u_texel.y)).r;
  vec2 slope = vec2(r - l, t - b);
  vec2 uv = v_uv + slope * u_refract;
  uv = clamp(uv, 0.001, 0.999);
  vec3 col = texture2D(u_img, uv).rgb;
  // soft relief + crest glint (vanishes on flat water)
  float shade = slope.x * 0.35 + slope.y * 0.2;
  float spec = pow(max(0.0, 1.0 - length(slope) * 18.0), 24.0) * length(slope) * 6.0;
  col *= 1.0 + shade * 0.55;
  col += vec3(spec * 0.55);
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const err = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(err || 'shader');
  }
  return s;
}

function createProgram(gl: WebGLRenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
  return p;
}

export const LiquidRipple: React.FC<Props> = ({ children, className = '', strength = 0.012 }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    if (!fine || reduced || touch) return;

    const imgEl = wrap.querySelector('img') as HTMLImageElement | null;
    if (!imgEl) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }
    if (!gl) return;

    const EXT = gl.getExtension('OES_texture_float');
    const EXT2 = gl.getExtension('OES_texture_half_float');
    // use unsigned byte height field if float unavailable
    const useFloat = !!(EXT || EXT2);
    void useFloat;

    let prog: WebGLProgram;
    try {
      prog = createProgram(gl, VS, FS);
    } catch {
      return;
    }

    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    const uImg = gl.getUniformLocation(prog, 'u_img');
    const uH = gl.getUniformLocation(prog, 'u_h');
    const uTexel = gl.getUniformLocation(prog, 'u_texel');
    const uRefract = gl.getUniformLocation(prog, 'u_refract');

    const imgTex = gl.createTexture()!;
    const hTex = gl.createTexture()!;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let curr: Float32Array | null = null;
    let prev: Float32Array | null = null;
    let energy = 0;
    let raf = 0;
    let running = false;
    let disposed = false;
    let lastX = 0;
    let lastY = 0;
    let hasLast = false;

    const loadImageTex = () => {
      if (!gl || !imgEl.naturalWidth) return;
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgEl);
      } catch {
        // CORS tainted — abort effect, leave static image
        dispose();
      }
    };

    const resize = () => {
      if (!gl) return;
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = Math.max(2, Math.floor(rect.width * dpr));
      h = Math.max(2, Math.floor(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      gl.viewport(0, 0, w, h);
      // simulation grid ~1 cell / 3 css px
      cols = Math.max(24, Math.floor(rect.width / 3));
      rows = Math.max(24, Math.floor(rect.height / 3));
      curr = new Float32Array(cols * rows);
      prev = new Float32Array(cols * rows);
      gl.bindTexture(gl.TEXTURE_2D, hTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, cols, rows, 0, gl.LUMINANCE, gl.FLOAT, null);
      // fallback unsigned byte path via packing into RGBA later if FLOAT fails
      const err = gl.getError();
      if (err) {
        // use byte buffer via RGBA upsample in sim step
      }
      loadImageTex();
    };

    const disturb = (nx: number, ny: number, force: number, radius = 2.6) => {
      if (!curr || !prev) return;
      const cx = Math.floor(nx * (cols - 1));
      const cy = Math.floor(ny * (rows - 1));
      const r = Math.max(1, Math.floor(radius));
      for (let y = -r; y <= r; y++) {
        for (let x = -r; x <= r; x++) {
          const d = Math.sqrt(x * x + y * y);
          if (d > r) continue;
          const ix = cx + x;
          const iy = cy + y;
          if (ix < 1 || iy < 1 || ix >= cols - 1 || iy >= rows - 1) continue;
          const fall = (1 - d / r);
          curr[iy * cols + ix] += force * fall * fall;
        }
      }
      energy = Math.max(energy, Math.abs(force) * 4);
      wake();
    };

    const stepSim = () => {
      if (!curr || !prev) return;
      const next = prev; // reuse
      let e = 0;
      const damp = 0.985;
      for (let y = 1; y < rows - 1; y++) {
        for (let x = 1; x < cols - 1; x++) {
          const i = y * cols + x;
          const v =
            (curr[i - 1] + curr[i + 1] + curr[i - cols] + curr[i + cols]) / 2 - next[i];
          const n = v * damp;
          next[i] = n;
          e += n * n;
        }
      }
      // absorb edges
      for (let x = 0; x < cols; x++) {
        next[x] = 0;
        next[(rows - 1) * cols + x] = 0;
      }
      for (let y = 0; y < rows; y++) {
        next[y * cols] = 0;
        next[y * cols + cols - 1] = 0;
      }
      prev = curr;
      curr = next;
      energy = e;
    };

    const uploadHeight = () => {
      if (!gl || !curr) return;
      // pack float heights into luminance via byte clamp for compatibility
      const bytes = new Uint8Array(cols * rows);
      for (let i = 0; i < curr.length; i++) {
        const v = Math.max(-1, Math.min(1, curr[i] * 1.8));
        bytes[i] = (v * 0.5 + 0.5) * 255;
      }
      gl.bindTexture(gl.TEXTURE_2D, hTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, cols, rows, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes);
    };

    const draw = () => {
      if (!gl) return;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.uniform1i(uImg, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, hTex);
      gl.uniform1i(uH, 1);
      gl.uniform2f(uTexel, 1 / cols, 1 / rows);
      gl.uniform1f(uRefract, strength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const loop = () => {
      if (disposed) return;
      stepSim();
      stepSim();
      uploadHeight();
      draw();
      if (energy < 0.00004) {
        running = false;
        // final calm frame identical-ish to photo
        draw();
        canvas.style.opacity = '0';
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      canvas.style.opacity = '1';
      if (running || disposed) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse') return;
      const r = wrap.getBoundingClientRect();
      const nx = (ev.clientX - r.left) / r.width;
      const ny = (ev.clientY - r.top) / r.height;
      let force = 0.18;
      if (hasLast) {
        const dx = nx - lastX;
        const dy = ny - lastY;
        const spd = Math.min(1.4, Math.sqrt(dx * dx + dy * dy) * 18);
        force = 0.08 + spd * 0.28;
      }
      lastX = nx;
      lastY = ny;
      hasLast = true;
      disturb(nx, ny, force, 2.2 + force * 2);
    };

    const onEnter = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse') return;
      hasLast = false;
      loadImageTex();
      const r = wrap.getBoundingClientRect();
      disturb((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height, 0.35, 3.2);
    };

    const onLeave = () => {
      hasLast = false;
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(wrap);

    const ready = () => {
      resize();
      canvas.style.opacity = '0';
    };
    if (imgEl.complete && imgEl.naturalWidth) ready();
    else imgEl.addEventListener('load', ready, { once: true });

    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);

    const dispose = () => {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      if (gl) {
        gl.deleteTexture(imgTex);
        gl.deleteTexture(hTex);
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
      }
    };

    return dispose;
  }, [strength]);

  return (
    <div ref={wrapRef} className={`ah-ripple ${className}`.trim()} style={{ position: 'relative', display: 'block', width: '100%', height: '100%' }}>
      {children}
      <canvas
        ref={canvasRef}
        className="ah-ripple-canvas"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: 0,
          transition: 'opacity 0.2s ease',
        }}
      />
    </div>
  );
};

export default LiquidRipple;

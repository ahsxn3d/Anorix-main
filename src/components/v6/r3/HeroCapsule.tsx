'use client';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const VORTEX_FS = `precision mediump float;
uniform vec2 r; uniform float t; uniform float p;
const vec3 mid = vec3(.020, .071, .212);
const vec3 nig = vec3(.063, .090, .294);
const vec3 cob = vec3(.090, .251, .663);
const vec3 blu = vec3(.310, .486, 1.00);
const vec3 tea = vec3(.267, .773, .671);
const vec3 cre = vec3(1.00, .992, .886);
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}
float fbm(vec2 q){float v=0.0,a=0.5;mat2 k=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(q);q=k*q;a*=0.5;}return v;}
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  float asp = r.x / max(r.y, 1.0);
  vec2 c = (uv - 0.5) * vec2(asp, 1.0);
  float rad = length(c), ang = atan(c.y, c.x);
  vec2 q = vec2(fbm(c * 2.1 + vec2(0.0, t * 0.25)), fbm(c * 2.1 + vec2(4.1, 1.9) - t * 0.2));
  float baseF = fbm(c * 2.4 + 2.6 * q);
  vec3 pillCol = mix(mid, cob, smoothstep(0.18, 0.52, baseF));
  pillCol = mix(pillCol, blu, smoothstep(0.45, 0.74, baseF));
  pillCol = mix(pillCol, tea, smoothstep(0.68, 0.92, baseF) * 0.85);
  float vortMix = smoothstep(0.14, 0.68, p);
  float twist = 5.6 / (rad + 0.24) - t * 1.45 - p * 5.0;
  float spAng = ang + twist * (0.45 + 0.55 * vortMix);
  float arms = sin(spAng * 6.0 + rad * 7.5 - t * 2.2) * 0.5 + 0.5;
  float arms2 = sin(spAng * 11.0 - rad * 12.0 + t * 3.1) * 0.5 + 0.5;
  float turb = fbm(vec2(spAng * 1.8, log(rad + 0.08) * 3.2 - t * 0.9));
  float ribbon = pow(arms * 0.65 + arms2 * 0.35, 1.8) * (0.55 + 0.45 * turb);
  float ringGlow = exp(-pow((rad - 0.30) * 5.2, 2.0)) * 0.95;
  float innerCore = exp(-rad * rad * 16.0);
  vec3 vCol = mix(mid * 0.85, nig, smoothstep(0.12, 0.88, rad));
  vCol = mix(vCol, cob, smoothstep(0.15, 0.55, ribbon + turb * 0.35));
  vCol = mix(vCol, blu, smoothstep(0.42, 0.78, ribbon));
  vCol = mix(vCol, tea, smoothstep(0.62, 0.92, ribbon * arms2) * 0.9);
  vCol += mix(blu, cre, 0.55) * ringGlow * (0.55 + 0.45 * arms);
  vCol += mix(tea, cre, 0.65) * innerCore * 0.72;
  vCol += cre * pow(clamp(arms * arms2 * (1.0 - smoothstep(0.55, 1.05, rad)), 0.0, 1.0), 3.0) * 0.55;
  vCol *= 1.0 - 0.42 * smoothstep(0.48, 1.15, rad);
  gl_FragColor = vec4(mix(pillCol, vCol, vortMix), 1.0);
}`;

export const HeroCapsule: React.FC = () => {
  const pillRef = useRef<HTMLSpanElement>(null);
  const inlineCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const [prog, setProg] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const vgl = glCanvasRef.current, ov = overlayCanvasRef.current, inl = inlineCanvasRef.current;
    if (!vgl || !ov || !inl) return;
    const gl = vgl.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: true });
    const octx = ov.getContext('2d'), ictx = inl.getContext('2d');
    if (!octx || !ictx) return;

    let uR: WebGLUniformLocation | null = null, uT: WebGLUniformLocation | null = null, uP: WebGLUniformLocation | null = null;
    if (gl) {
      const sh = (ty: number, src: string) => { const o = gl.createShader(ty)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, VORTEX_FS));
      gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      uR = gl.getUniformLocation(pr, 'r'); uT = gl.getUniformLocation(pr, 't'); uP = gl.getUniformLocation(pr, 'p');
    }

    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    let W = window.innerWidth, H = window.innerHeight;
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      ov.width = W; ov.height = H;
      vgl.width = Math.max(2, Math.round(W * 0.45)); vgl.height = Math.max(2, Math.round(H * 0.45));
      if (gl) gl.viewport(0, 0, vgl.width, vgl.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0, cur = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      const y = window.scrollY;
      const openSpan = H * 0.75;
      const holdSpan = H * 1.25;
      const target = y <= openSpan ? clamp(y / openSpan) : (y <= holdSpan ? 1 : clamp(1 - (y - holdSpan) / (H * 0.35)));
      cur += (target - cur) * 0.16;
      if (Math.abs(target - cur) < 0.001) cur = target;
      setProg(cur);

      if (gl) {
        gl.uniform2f(uR, vgl.width, vgl.height); gl.uniform1f(uT, t); gl.uniform1f(uP, cur);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      if (cur < 0.04) {
        ictx.clearRect(0, 0, inl.width, inl.height);
        ictx.drawImage(vgl, 0, 0, inl.width, inl.height);
      }

      octx.clearRect(0, 0, W, H); if (cur > 0.08) { octx.fillStyle = 'rgba(5, 11, 26, ' + (0.86 * ease((cur - 0.08) / 0.55)).toFixed(3) + ')'; octx.fillRect(0, 0, W, H); }
      const rect = pillRef.current?.getBoundingClientRect();
      if (cur > 0.015 && rect) {
        const p = cur;
        const a = ease(p / 0.45), b = ease((p - 0.25) / 0.62);
        const cx = lerp(rect.left + rect.width / 2, W / 2, ease(p / 0.52));
        const cy = lerp(rect.top + rect.height / 2, H / 2, ease(p / 0.52));
        const pw = lerp(lerp(rect.width, W * 0.68, a), W * (W < 768 ? 0.94 : 0.86), b);
        const ph = lerp(lerp(rect.height, rect.height * 2.5, a), H * (W < 768 ? 0.64 : 0.78), b);
        const rad = lerp(rect.height / 2, 26, ease(p / 0.7));
        const bow = Math.sin(clamp(p / 0.78) * Math.PI) * (1 - b * 0.65) * Math.min(ph * 0.16, 62);
        const tilt = Math.sin(clamp(p / 0.72) * Math.PI) * -0.06;

        const trace = () => {
          octx.save(); octx.translate(cx, cy); octx.rotate(tilt);
          const hw = pw / 2, hh = ph / 2, rr = Math.min(rad, hw, hh);
          octx.beginPath();
          octx.moveTo(-hw + rr, -hh);
          octx.quadraticCurveTo(0, -hh - bow, hw - rr, -hh);
          octx.quadraticCurveTo(hw, -hh, hw, -hh + rr);
          octx.lineTo(hw, hh - rr);
          octx.quadraticCurveTo(hw, hh, hw - rr, hh);
          octx.quadraticCurveTo(0, hh - bow * 0.72, -hw + rr, hh);
          octx.quadraticCurveTo(-hw, hh, -hw, hh - rr);
          octx.lineTo(-hw, -hh + rr);
          octx.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
          octx.closePath();
        };

        octx.save();
        octx.globalAlpha = clamp(p * 6);
        trace(); octx.clip();
        octx.drawImage(vgl, -pw / 2 - 20, -ph / 2 - 60, pw + 40, ph + 120);
        octx.restore();

        octx.save();
        octx.globalAlpha = clamp(p * 5);
        trace();
        octx.strokeStyle = 'rgba(255,253,226,0.34)'; octx.lineWidth = 1.4; octx.stroke();
        octx.restore();

        if (b > 0.55) {
          const q = ease((b - 0.55) / 0.35), bw = 82 * q, bh = 48 * q;
          octx.save(); octx.globalAlpha = q;
          octx.fillStyle = 'rgba(255,253,226,0.94)';
          octx.beginPath(); octx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, bh / 2); octx.fill();
          octx.fillStyle = '#070b14';
          const tri = bh * 0.22;
          octx.beginPath(); octx.moveTo(cx - tri * 0.55, cy - tri); octx.lineTo(cx + tri * 0.95, cy); octx.lineTo(cx - tri * 0.55, cy + tri); octx.closePath(); octx.fill();
          octx.restore();
        }
        octx.restore();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [mounted]);

  return (
    <>
      <span
        ref={pillRef}
        className="ax-hero-cap"
        aria-hidden="true"
        style={{
          display: 'inline-block',
          verticalAlign: 'middle',
          width: '1.78em',
          height: '0.72em',
          margin: '0 0.12em',
          borderRadius: 999,
          overflow: 'hidden',
          position: 'relative',
          boxShadow: 'inset 0 0 0 1px rgba(255,253,226,.28), 0 8px 28px -10px rgba(79,124,255,.55)',
          opacity: prog > 0.04 ? 0 : 1,
          transform: 'translateY(-0.04em)',
        }}
      >
        <canvas ref={inlineCanvasRef} width={220} height={96} style={{ width: '100%', height: '100%', display: 'block' }} />
      </span>
      <canvas ref={glCanvasRef} style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', visibility: 'hidden', pointerEvents: 'none' }} />
      {mounted ? createPortal(<canvas ref={overlayCanvasRef} style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 120 }} />, document.body) : null}
    </>
  );
};

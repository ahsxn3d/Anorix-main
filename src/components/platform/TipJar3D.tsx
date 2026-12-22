'use client';
/**
 * Anorix tip orb: liquid fill inside the site orb look (no coins).
 * Canvas sized from container (ResizeObserver), camera fit so orb+liquid+glow
 * always fits with padding, cream/dark palettes, depthWrite-safe glass.
 */
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { NOISE, QUAD_V, BRIGHT_F, BLUR_F, COMP_F } from '../morph/shaders';

export interface TipJarHandle { drop: (dollars: number) => void }

/** Mild breath + pointer bulge — no big liquid morph so the sphere stays in frame. */
const TIP_VERT = /* glsl */ `
uniform float uT, uBreath, uPulse, uHov, uPush;
uniform vec3 uPtr;
varying vec3 vView; varying vec3 vWorld; varying vec3 vObj;
${NOISE}
void main(){
  vec3 p = position;
  float breath = 1.0 + uBreath * 0.028 * sin(uT * 1.2) + uPulse * 0.05 * sin(uT * 2.4);
  p *= breath;
  // soft pointer bulge (kept small so it never crops)
  float toward = max(dot(normalize(p), normalize(uPtr)), 0.0);
  p += normalize(p) * pow(toward, 3.0) * uHov * 0.06 * uPush;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vView = mv.xyz;
  vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
  vObj = position;
  gl_Position = projectionMatrix * mv;
}`;

/** Glass shell only — depthWrite off, drawn after liquid. */
const GLASS_FRAG = /* glsl */ `
precision highp float;
uniform float uT, uAlpha, uGlow, uTheme;
uniform vec3 uTint;
varying vec3 vView; varying vec3 vObj;
void main(){
  vec3 N = normalize(cross(dFdx(vView), dFdy(vView)));
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vView);
  float ndv = max(dot(N, V), 0.0);
  float fres = pow(1.0 - ndv, 2.4);
  float theme = clamp(uTheme, 0.0, 1.0);

  // dark: cobalt night glass; cream: warm clear glass with amber rim
  vec3 darkShell = mix(vec3(0.06, 0.10, 0.30), vec3(0.12, 0.32, 0.72), 0.4 + 0.4 * ndv);
  darkShell = mix(darkShell, vec3(0.70, 0.84, 0.94), fres * 0.55);
  darkShell += uTint * (0.12 + 0.28 * fres);

  // cream: warm frosted glass that stays readable on cream page bg
  vec3 creamShell = mix(vec3(0.86, 0.72, 0.48), vec3(1.0, 0.94, 0.82), 0.35 + 0.45 * ndv);
  creamShell = mix(creamShell, vec3(1.0, 0.72, 0.28), fres * 0.75); // strong amber rim
  creamShell += vec3(0.90, 0.48, 0.12) * fres * 0.55;

  vec3 shell = mix(darkShell, creamShell, theme);
  float shellA = mix(
    mix(0.18, 0.55, fres),
    mix(0.38, 0.78, fres), // cream shell always visible
    theme
  ) * uAlpha;
  // extra rim stroke so silhouette never washes out
  float rim = pow(fres, 1.4);
  shell = mix(shell, mix(vec3(1.0, 0.78, 0.35), vec3(0.70, 0.84, 0.94), 1.0 - theme), rim * mix(0.25, 0.7, theme));
  shellA = clamp(shellA + rim * mix(0.12, 0.35, theme) + uGlow * fres * 0.12, 0.0, 1.0);
  gl_FragColor = vec4(shell * shellA, shellA);
}`;

/** Liquid body + meniscus — drawn first. */
const LIQUID_FRAG = /* glsl */ `
precision highp float;
uniform float uT, uAlpha, uGlow, uFill, uSloshX, uSloshZ, uTheme;
uniform vec3 uTint;
varying vec3 vView; varying vec3 vObj;
${NOISE}
void main(){
  float fill = clamp(uFill, 0.0, 1.0);
  // keep surface slightly inside the sphere at 0 and 100 to avoid NaN/edge fights
  float fillY = mix(-0.98, 0.98, fill);
  float wave = 0.0;
  if (fill > 0.004 && fill < 0.996) {
    wave = 0.04 * sin(vObj.x * 5.5 + uT * 2.0) + 0.028 * sin(vObj.z * 4.8 - uT * 1.6);
    wave += uSloshX * vObj.x * 0.10 + uSloshZ * vObj.z * 0.10;
  }
  float surface = fillY + wave;
  float below = smoothstep(surface + 0.035, surface - 0.018, vObj.y);
  if (below < 0.001) discard;

  vec3 N = normalize(cross(dFdx(vView), dFdy(vView)));
  if (!gl_FrontFacing) N = -N;
  float ndv = max(dot(N, normalize(-vView)), 0.0);
  float theme = clamp(uTheme, 0.0, 1.0);
  float n = snoise(vObj * 2.0 + vec3(0.0, uT * 0.12, 0.0));

  // dark: cobalt → teal; cream: amber → honey (no dark blobs)
  vec3 darkLiq = mix(vec3(0.10, 0.28, 0.70), vec3(0.25, 0.78, 0.68), 0.45 + 0.25 * n);
  darkLiq = mix(darkLiq, vec3(1.0, 0.42, 0.30), 0.08);
  darkLiq += uTint * 0.28;

  vec3 creamLiq = mix(vec3(0.92, 0.55, 0.12), vec3(1.0, 0.78, 0.28), 0.4 + 0.3 * n);
  creamLiq = mix(creamLiq, vec3(1.0, 0.90, 0.55), 0.25 * ndv);

  vec3 liquid = mix(darkLiq, creamLiq, theme);
  float liqA = (0.78 + 0.18 * ndv) * below * uAlpha;

  float meniscus = exp(-pow((vObj.y - surface) * 26.0, 2.0)) * step(0.004, fill) * step(fill, 0.996);
  vec3 surfDark = mix(vec3(0.30, 0.82, 0.72), vec3(1.0, 0.99, 0.90), 0.45) + vec3(1.0, 0.42, 0.30) * 0.2;
  vec3 surfCream = mix(vec3(1.0, 0.85, 0.40), vec3(1.0, 0.98, 0.88), 0.5);
  vec3 surfCol = mix(surfDark, surfCream, theme);
  float surfA = meniscus * (0.5 + 0.4 * uGlow) * uAlpha;

  vec3 col = liquid * liqA;
  float a = liqA;
  col = col * (1.0 - surfA) + surfCol * surfA;
  a = max(a, surfA);
  a = clamp(a, 0.0, 1.0);
  if (a < 0.002) discard;
  gl_FragColor = vec4(col * a, a);
}`;

export const TipJar3D = forwardRef<TipJarHandle, { ratio: number; className?: string; onReady?: () => void }>(
  ({ ratio, className, onReady }, ref) => {
    const host = useRef<HTMLDivElement>(null);
    const api = useRef<{ drop: (d: number) => void; setRatio: (r: number) => void } | null>(null);
    useImperativeHandle(ref, () => ({ drop: (d) => api.current?.drop(d) }), []);
    useEffect(() => { api.current?.setRatio(ratio); }, [ratio]);

    useEffect(() => {
      const el = host.current;
      if (!el) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          premultipliedAlpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }
      const canvas = renderer.domElement;
      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      el.appendChild(canvas);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.sortObjects = true;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 40);
      camera.position.set(0, 0, 4);

      const shared = {
        uT: { value: 0 },
        uBreath: { value: reduced ? 0 : 1 },
        uPulse: { value: 0 },
        uAlpha: { value: 1 },
        uGlow: { value: 0.3 },
        uTint: { value: new THREE.Color(0x44c5ab) },
        uPtr: { value: new THREE.Vector3(0, 0, 1) },
        uHov: { value: 0 },
        uPush: { value: 1 },
        uFill: { value: 0 },
        uSloshX: { value: 0 },
        uSloshZ: { value: 0 },
        uTheme: { value: 0 },
      };

      const liqMat = new THREE.ShaderMaterial({
        vertexShader: TIP_VERT,
        fragmentShader: LIQUID_FRAG,
        uniforms: shared,
        transparent: true,
        premultipliedAlpha: true,
        depthWrite: true,
        depthTest: true,
        side: THREE.FrontSide,
      });
      const glassMat = new THREE.ShaderMaterial({
        vertexShader: TIP_VERT,
        fragmentShader: GLASS_FRAG,
        uniforms: shared,
        transparent: true,
        premultipliedAlpha: true,
        depthWrite: false,
        depthTest: true,
        side: THREE.DoubleSide,
      });

      const geo = new THREE.IcosahedronGeometry(1, mobile ? 32 : 48);
      const liquid = new THREE.Mesh(geo, liqMat);
      liquid.renderOrder = 0;
      liquid.scale.setScalar(0.92);
      const glass = new THREE.Mesh(geo, glassMat);
      glass.renderOrder = 1;
      glass.scale.setScalar(0.94);
      scene.add(liquid);
      scene.add(glass);

      const rtS = new THREE.WebGLRenderTarget(1, 1, {
        type: THREE.HalfFloatType,
        colorSpace: THREE.SRGBColorSpace,
      });
      const rtA = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
      const rtB = rtA.clone();
      const quad = new THREE.PlaneGeometry(2, 2);
      const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const pass = (f: string, uu: Record<string, THREE.IUniform>) => {
        const m = new THREE.ShaderMaterial({
          vertexShader: QUAD_V,
          fragmentShader: f,
          uniforms: uu,
          depthTest: false,
          depthWrite: false,
          transparent: true,
          premultipliedAlpha: true,
        });
        const s = new THREE.Scene();
        s.add(new THREE.Mesh(quad, m));
        return { s, m };
      };
      const bright = pass(BRIGHT_F, { tMap: { value: rtS.texture } });
      const blur = pass(BLUR_F, { tMap: { value: rtA.texture }, uDir: { value: new THREE.Vector2() } });
      const comp = pass(COMP_F, {
        tScene: { value: rtS.texture },
        tBloom: { value: rtA.texture },
        uCA: { value: 0.0015 },
        uBloom: { value: 0.55 },
      });

      let target = Number.isFinite(ratio) ? Math.max(0, Math.min(1, ratio)) : 0;
      let level = reduced ? target : 0;
      let from = 0;
      let t0 = performance.now();
      let rising = !reduced;
      let splash = 0;
      let hov = 0;
      let ptr = { x: 0, y: 0 };
      let raf = 0;
      let alive = true;
      let visible = true;
      let themeSmoothed = 0;

      const themeOf = () => ((document.documentElement.getAttribute('data-theme') || '') === 'cream' ? 1 : 0);

      /** Fit full orb + glow into the view with padding; size canvas from container. */
      const resize = () => {
        const w = Math.max(1, el.clientWidth);
        const h = Math.max(1, el.clientHeight);
        const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // world radius of glass (1.0) * mild breath (~1.04) + bloom margin
        const R = 1.45;
        const halfV = (camera.fov * Math.PI) / 180 / 2;
        const halfH = Math.atan(Math.tan(halfV) * camera.aspect);
        const dist = R / Math.min(Math.sin(halfV), Math.sin(halfH));
        camera.position.set(0, 0.02, dist * 1.12);
        camera.near = Math.max(0.05, dist * 0.05);
        camera.far = dist * 4;
        camera.updateProjectionMatrix();
        const dw = Math.max(1, Math.floor(w * dpr));
        const dh = Math.max(1, Math.floor(h * dpr));
        rtS.setSize(dw, dh);
        const bw = Math.max(1, Math.floor(dw * 0.5));
        const bh = Math.max(1, Math.floor(dh * 0.5));
        rtA.setSize(bw, bh);
        rtB.setSize(bw, bh);
      };

      const setRatio = (r: number) => {
        const n = Number.isFinite(r) ? Math.max(0, Math.min(1, r)) : 0;
        if (Math.abs(n - target) < 1e-4) return;
        from = level;
        target = n;
        t0 = performance.now();
        rising = !reduced;
        if (reduced) level = target;
      };

      const drop = (dollars: number) => {
        if (reduced) return;
        const d = Number.isFinite(dollars) ? Math.max(0, dollars) : 0;
        splash = Math.min(1, splash + 0.3 + Math.min(0.35, d / 80));
        shared.uPulse.value = Math.min(1, shared.uPulse.value + 0.5);
        const bump = Math.min(1, target + Math.min(0.08, d / 400));
        from = level;
        target = bump;
        t0 = performance.now();
        rising = true;
      };
      api.current = { drop, setRatio };

      const onPtr = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        ptr.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
        hov = 1;
      };
      const onLeave = () => { hov = 0; };
      el.addEventListener('pointermove', onPtr);
      el.addEventListener('pointerleave', onLeave);

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) wake();
      }, { rootMargin: '80px' });
      io.observe(el);
      const ro = new ResizeObserver(() => { resize(); });
      ro.observe(el);
      resize();

      let last = performance.now();
      const tick = (now: number) => {
        if (!alive) return;
        raf = 0;
        if (!visible) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        shared.uT.value = now * 0.001;

        const themeT = themeOf();
        themeSmoothed += (themeT - themeSmoothed) * Math.min(1, dt * 8);
        shared.uTheme.value = themeSmoothed;
        // cream: ACES + slight exposure so amber reads; dark: linear, no mapping wash
        if (themeSmoothed > 0.5) {
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.12;
          shared.uTint.value.set(0xe8a04a);
          (comp.m.uniforms.uBloom as THREE.IUniform).value = 0.42;
        } else {
          renderer.toneMapping = THREE.NoToneMapping;
          renderer.toneMappingExposure = 1.0;
          shared.uTint.value.set(0x44c5ab);
          (comp.m.uniforms.uBloom as THREE.IUniform).value = 0.55;
        }

        if (rising) {
          const p = Math.min(1, (now - t0) / 1600);
          const e = 1 - Math.pow(1 - p, 3);
          level = from + (target - from) * e;
          if (p >= 1) { level = target; rising = false; }
        }
        if (!Number.isFinite(level)) level = target;
        shared.uFill.value = Math.max(0, Math.min(1, level));

        const wantH = reduced ? 0 : hov;
        shared.uHov.value += (wantH - shared.uHov.value) * Math.min(1, dt * 6);
        shared.uSloshX.value += (ptr.x * wantH * 0.8 - shared.uSloshX.value) * Math.min(1, dt * 4);
        shared.uSloshZ.value += (ptr.y * wantH * 0.8 - shared.uSloshZ.value) * Math.min(1, dt * 4);
        if (shared.uHov.value > 0.01) {
          shared.uPtr.value.set(ptr.x, ptr.y, 0.9).normalize();
        }
        splash = Math.max(0, splash - dt * 0.55);
        shared.uPulse.value = Math.max(0, shared.uPulse.value - dt * 0.8);
        shared.uGlow.value = 0.26 + splash * 0.5;

        if (!reduced) {
          liquid.rotation.y += dt * 0.16;
          glass.rotation.y = liquid.rotation.y;
        }

        renderer.setRenderTarget(rtS);
        renderer.clear(true, true, true);
        renderer.render(scene, camera);
        renderer.setRenderTarget(rtA);
        renderer.clear(true, true, true);
        renderer.render(bright.s, qc);
        const px = 1 / Math.max(1, rtA.width);
        const py = 1 / Math.max(1, rtA.height);
        (blur.m.uniforms.uDir.value as THREE.Vector2).set(px * 1.1, 0);
        blur.m.uniforms.tMap.value = rtA.texture;
        renderer.setRenderTarget(rtB);
        renderer.clear(true, true, true);
        renderer.render(blur.s, qc);
        (blur.m.uniforms.uDir.value as THREE.Vector2).set(0, py * 1.1);
        blur.m.uniforms.tMap.value = rtB.texture;
        renderer.setRenderTarget(rtA);
        renderer.clear(true, true, true);
        renderer.render(blur.s, qc);
        comp.m.uniforms.tBloom.value = rtA.texture;
        renderer.setRenderTarget(null);
        renderer.clear(true, true, true);
        renderer.render(comp.s, qc);

        raf = requestAnimationFrame(tick);
      };
      const wake = () => {
        if (!raf && alive && visible) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      };

      setRatio(ratio);
      wake();
      onReady?.();

      return () => {
        alive = false;
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        el.removeEventListener('pointermove', onPtr);
        el.removeEventListener('pointerleave', onLeave);
        api.current = null;
        geo.dispose();
        liqMat.dispose();
        glassMat.dispose();
        quad.dispose();
        rtS.dispose();
        rtA.dispose();
        rtB.dispose();
        bright.m.dispose();
        blur.m.dispose();
        comp.m.dispose();
        renderer.dispose(); renderer.forceContextLoss();
        if (canvas.parentElement === el) el.removeChild(canvas);
      };
    }, []);

    return (
      <div
        ref={host}
        className={className}
        style={{ width: '100%', height: '100%', overflow: 'visible', position: 'relative' }}
      />
    );
  }
);
TipJar3D.displayName = 'TipJar3D';

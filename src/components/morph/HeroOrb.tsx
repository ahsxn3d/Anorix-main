'use client';

/**
 * HeroOrb: one live orb per page, living INSIDE the page's opening section (position:absolute),
 * so it scrolls away with it. Home: behind the hero copy in its usual spot. Inner pages: the
 * largest free spot that touches no text, button or image (phones: above/below the copy, smaller).
 * Motion is its own: liquid surface, gentle breathing, slow rotation. Nothing scroll-driven.
 * Renders only while on screen and the tab is visible; dpr <= 1.5.
 */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import * as THREE from 'three';
import { VERT, FRAG, QUAD_V, BRIGHT_F, BLUR_F, COMP_F } from './shaders';

type Spot = { x: number; y: number; d: number }; // centre + canvas side, px within the host

const OBST = 'canvas,table,dl,form,nav,[class*="meter"],.px-sum,.px-card,.px-box,.px-tier,.px-side,.ah-admin-row,h1,h2,h3,h4,p,a,button,img,svg,video,input,textarea,select,label,li,blockquote,figure,.ah-btn,.ah-label,[class*="card"],[class*="badge"],[class*="chip"]';

/** largest square (orb + bloom margin) inside host that clears every obstacle */
function findFree(host: HTMLElement, canvas: HTMLElement | null, mobile: boolean): Spot | null {
  const hb = host.getBoundingClientRect();
  const pad = mobile ? 14 : 32;
  // listed blocks + every element that carries its own text (labels, pills, prices, spans)
  const textEls = Array.from(host.querySelectorAll<HTMLElement>('*')).filter((e) => Array.from(e.childNodes).some((n) => n.nodeType === 3 && /\S/.test(n.textContent || '')));
  const rects = Array.from(new Set([...Array.from(host.querySelectorAll<HTMLElement>(OBST)), ...textEls]))
    .filter((e) => e !== canvas && !canvas?.contains(e) && e.offsetParent !== null)
    .map((e) => e.getBoundingClientRect())
    .filter((r) => r.width > 2 && r.height > 2)
    .map((r) => ({ l: r.left - hb.left - pad, t: r.top - hb.top - pad, r: r.right - hb.left + pad, b: r.bottom - hb.top + pad }));
  const W = hb.width, H = Math.min(hb.height, window.innerHeight * (mobile ? 1.6 : 1.05)); // opening screen only
  const maxD = Math.min(mobile ? 200 : 480, W * (mobile ? 0.62 : 0.44), H * 0.92);
  const minD = mobile ? 72 : 160;
  const step = mobile ? 8 : 16;
  for (let d = maxD; d >= minD; d -= mobile ? 8 : 16) {
    const h = d / 2; let best: Spot | null = null, bs = -1;
    // orb body is ~70% of the canvas; only the body must clear obstacles
    const k = h * 0.62;
    for (let y = h; y <= H - h; y += step) for (let x = h; x <= W - h; x += step) {
      if (rects.some((r) => x + k > r.l && x - k < r.r && y + k > r.t && y - k < r.b)) continue;
      // prefer away from edges, slightly right
      const sc = Math.min(x, W - x, y, H - y) + x * 0.05 - Math.max(0, y - window.innerHeight * 0.6) * 0.5;
      if (sc > bs) { bs = sc; best = { x, y, d }; }
    }
    if (best) return best;
  }
  return null;
}

export const HeroOrb: React.FC = () => {
  const path = usePathname() || '/';
  const [host, setHost] = useState<HTMLElement | null>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0, tries = 0;
    const find = () => {
      const h = document.querySelector<HTMLElement>('.ah-home .ah-hero, .ah-home .ax-studio-hero')
        || document.querySelector<HTMLElement>('.ah-main .ah-phero')
        || document.querySelector<HTMLElement>('.ah-main .px-hero, .ah-main .px-page')
        || document.querySelector<HTMLElement>('.ah-main section');
      if (h) setHost(h); else if (tries++ < 120) raf = requestAnimationFrame(find);
    };
    setHost(null); find();
    const onHero = () => { tries = 0; setHost(null); find(); };
    window.addEventListener('ah:hero-variant', onHero);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('ah:hero-variant', onHero); };
  }, [path]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !host) return;
    const home = host.classList.contains('ah-hero');
    const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    host.classList.add('ah-orb-host');
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); }
    catch { host.classList.remove('ah-orb-host'); return; }
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.25);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 6);
    const u = {
      uT: { value: 0 }, uLiquid: { value: 1 }, uRibbon: { value: 0 }, uFacet: { value: 0 }, uLens: { value: 0 }, uCore: { value: 0 },
      uPulse: { value: 0 }, uBreath: { value: 1 }, uAlpha: { value: 1 }, uGlow: { value: 0.15 }, uIri: { value: 0 }, uTintA: { value: 0 },
      uTint: { value: new THREE.Color(0x44c5ab) }, uRes: { value: new THREE.Vector2() }, uRect: { value: new THREE.Vector4() },
      uThumb: { value: new THREE.Texture() }, uThumbOn: { value: 0 },
      uPtr: { value: new THREE.Vector3(0, 0, 1) }, uHov: { value: 0 }, uPush: { value: 1 },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, transparent: true, premultipliedAlpha: true });
    const geo = new THREE.IcosahedronGeometry(1, mobile ? 14 : 28);
    // shader expects the morph attributes; base state ignores them
    geo.setAttribute('aFacet', geo.attributes.position.clone());
    geo.setAttribute('aRib', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    // orb radius = 70% of half the canvas height in world units at z=0
    mesh.scale.setScalar(0.62 * 6 * Math.tan((15 * Math.PI) / 180));

    // bloom + subtle chromatic aberration (same chain as the morph orb)
    const rtS = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    const rtA = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
    const rtB = rtA.clone();
    const quad = new THREE.PlaneGeometry(2, 2), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const pass = (f: string, uu: Record<string, THREE.IUniform>) => { const m = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: f, uniforms: uu, depthTest: false, depthWrite: false }); const s = new THREE.Scene(); s.add(new THREE.Mesh(quad, m)); return { s, m }; };
    const bright = pass(BRIGHT_F, { tMap: { value: rtS.texture } });
    const blur = pass(BLUR_F, { tMap: { value: rtA.texture }, uDir: { value: new THREE.Vector2() } });
    const comp = pass(COMP_F, { tScene: { value: rtS.texture }, tBloom: { value: rtA.texture }, uCA: { value: 0.0035 }, uBloom: { value: 0.85 } });

    let side = 0, idle = false;
    const place = () => {
      const hb = host.getBoundingClientRect();
      let s: Spot | null;
      if (home) {
        // its usual spot behind the hero copy (right of centre)
        const m = Math.min(hb.width, window.innerHeight);
        // touch screens / up to 1023px: centred behind the main heading (copy stays on top, z 2 > 1),
        // sized to fit the screen; no hover there, so it idles on its own (see draw)
        idle = window.matchMedia('(max-width: 1023px), (hover: none)').matches;
        if (idle) {
          const h1 = host.querySelector<HTMLElement>('.r3-hero-h1, .ah-hero-h1, h1');
          const tr = h1 ? h1.getBoundingClientRect() : null;
          const cy = tr && tr.height > 4 ? tr.top - hb.top + tr.height / 2 : Math.min(hb.height, window.innerHeight) * 0.42;
          s = { x: hb.width / 2, y: cy, d: Math.min(hb.width * 0.96, window.innerHeight * 0.62, 640) };
        } else {
          // Stay centred inside the main portal frame, which is now centred on the Hero.
          const orbVh = Math.min(hb.height, window.innerHeight);
          const orbMainH = Math.min(740, orbVh * 0.82);
          const orbCx = hb.width / 2;
          const orbD = Math.min((0.24 * m / 0.62) * 2, orbMainH * 0.92);
          s = { x: orbCx, y: orbVh * 0.5, d: orbD };

        }
      } else {
        // a page can reserve an explicit spot for the orb (e.g. sign-in: between copy and panel)
        const slot = host.querySelector<HTMLElement>('[data-orb-slot]');
        const sr = slot && slot.offsetParent !== null ? slot.getBoundingClientRect() : null;
        if (sr && sr.width > 40 && sr.height > 40) {
          const d = Math.min(sr.width, sr.height) / 0.62;
          s = { x: sr.left - hb.left + sr.width / 2, y: sr.top - hb.top + sr.height / 2, d };
        } else s = findFree(host, canvas, mobile);
      }
      if (!s || !(s.d >= 8) || hb.width < 8) { canvas.style.display = 'none'; side = 0; return; }
      canvas.style.display = '';
      canvas.style.left = `${s.x - s.d / 2}px`; canvas.style.top = `${s.y - s.d / 2}px`;
      canvas.style.width = canvas.style.height = `${s.d}px`;
      if (Math.round(s.d) !== side) {
        side = Math.round(s.d);
        renderer.setSize(side, side, false);
        const px = Math.round(side * dpr);
        rtS.setSize(px, px); rtA.setSize(Math.max(1, px >> 1), Math.max(1, px >> 1)); rtB.setSize(Math.max(1, px >> 1), Math.max(1, px >> 1));
      }
      draw(performance.now());
    };

    let t = 0, last = performance.now(), onScreen = false, raf = 0;
    // pointer -> object-space direction on the orb (the orb stays put; only its surface reacts)
    let hovT = 0; const ptrT = new THREE.Vector3(0, 0, 1);
    const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); const sph = new THREE.Sphere(new THREE.Vector3(), 1); const hit = new THREE.Vector3();
    const onPtr = (e: PointerEvent) => {
      if (reduced || e.pointerType === 'touch') return;
      const r = canvas.getBoundingClientRect(); if (!r.width) return;
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      sph.radius = mesh.scale.x * 1.05;
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectSphere(sph, hit)) { ptrT.copy(hit).normalize(); hovT = 1; }
      else {
        // just outside the silhouette: point toward the cursor, fade with distance
        ptrT.set(ndc.x, ndc.y, 0.35).normalize();
        const dd = Math.hypot(ndc.x, ndc.y);
        hovT = Math.max(0, 1 - (dd - 0.75) * 1.6) * 0.8;
      }
      kick();
    };
    const onOut = () => { hovT = 0; kick(); };
    window.addEventListener('pointermove', onPtr, { passive: true });
    document.addEventListener('pointerleave', onOut);
    const draw = (now: number) => {
      if (!side) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!reduced) t += dt;
      if (idle) {
        // gentle self-driven motion: the surface bulge wanders slowly and the orb floats a few px
        ptrT.set(Math.sin(t * 0.45) * 0.7, Math.cos(t * 0.31) * 0.55, 0.65).normalize();
        hovT = 0.45 + 0.25 * Math.sin(t * 0.23);
        canvas.style.translate = `0 ${(Math.sin(t * 0.5) * 6).toFixed(1)}px`;
      } else if (canvas.style.translate) canvas.style.translate = '';
      u.uT.value = t;
      // ease the pointer bulge in/out and glide its direction (no snapping)
      const k = 1 - Math.exp(-dt * 7);
      u.uHov.value += (hovT - u.uHov.value) * k;
      (u.uPtr.value as THREE.Vector3).lerp(ptrT, k).normalize();
      mesh.rotation.y = t * 0.12; mesh.rotation.x = Math.sin(t * 0.07) * 0.15;
      renderer.setRenderTarget(rtS); renderer.clear(); renderer.render(scene, camera);
      renderer.setRenderTarget(rtA); renderer.render(bright.s, qc);
      for (let p = 0; p < 1; p++) {
        blur.m.uniforms.tMap.value = rtA.texture; blur.m.uniforms.uDir.value.set((p + 1) / rtA.width, 0);
        renderer.setRenderTarget(rtB); renderer.render(blur.s, qc);
        blur.m.uniforms.tMap.value = rtB.texture; blur.m.uniforms.uDir.value.set(0, (p + 1) / rtA.height);
        renderer.setRenderTarget(rtA); renderer.render(blur.s, qc);
      }
      renderer.setRenderTarget(null); renderer.clear(); renderer.render(comp.s, qc);
      canvas.classList.add('is-on');
    };
    // cap at ~45fps (orb motion is slow; halves GPU work on 120Hz screens)
    // the orb holds still while the page scrolls (scroll gets the whole frame), then resumes
    let lastDraw = 0, lastScroll = 0;
    const onScroll = () => { lastScroll = performance.now(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    const loop = (now: number) => { raf = 0; if (!onScreen || document.hidden || !side) return; if (now - lastScroll > 180 && now - lastDraw >= 21) { lastDraw = now; draw(now); } if (!reduced) raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && onScreen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };

    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; kick(); }, { rootMargin: '0px' });
    io.observe(canvas);
    const onVis = () => kick();
    document.addEventListener('visibilitychange', onVis);
    const ro = new ResizeObserver(() => place());
    ro.observe(host);
    // content that mounts later (tabs, client data) moves the free space: re-place, debounced
    let mt = 0;
    const mo = new MutationObserver(() => { clearTimeout(mt); mt = window.setTimeout(place, 200); });
    if (!home) mo.observe(host, { childList: true, subtree: true });
    window.addEventListener('resize', place);
    place();
    const late = [setTimeout(place, 500), setTimeout(place, 1600)];

    return () => {
      cancelAnimationFrame(raf); late.forEach(clearTimeout); io.disconnect(); ro.disconnect(); mo.disconnect(); clearTimeout(mt);
      document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', place);
      window.removeEventListener('pointermove', onPtr); document.removeEventListener('pointerleave', onOut); window.removeEventListener('scroll', onScroll);
      host.classList.remove('ah-orb-host');
      [rtS, rtA, rtB].forEach((r) => r.dispose()); geo.dispose(); mat.dispose(); renderer.dispose(); renderer.forceContextLoss();
    };
  }, [host]);

  if (!host) return null;
  return createPortal(<canvas ref={ref} className="ah-hero-orb" aria-hidden="true" />, host);
};

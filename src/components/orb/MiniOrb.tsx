'use client';
/**
 * MiniOrb: the homepage hero orb's core (same liquid shader, same cursor-reactive surface bulge),
 * sized to fill its parent and tinted with a cream-to-orange gradient (uWarm). Used as Nex's body.
 * No bloom chain (too small to need it). Renders only while visible; holds still under reduced motion.
 * Sets data-gl / data-dark-face on the parent .nori-body like NexSphere did, so the CSS glass layers step aside.
 */
import React, { useEffect, useRef } from 'react';
import { presetOf } from './look';

export const MiniOrb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const body = canvas?.parentElement;
    const host = canvas?.closest<HTMLElement>('[data-tint]');
    if (!canvas || !body) return;
    let dead = false, cleanup = () => {};
    (async () => {
      const THREE = await import('three');
      const { VERT, FRAG } = await import('../morph/shaders');
      if (dead) return;
      let renderer: import('three').WebGLRenderer;
      try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); }
      catch { return; } // no WebGL: the CSS orb stays
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr); renderer.setClearColor(0, 0);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(0, 0, 6);
      const u = {
        uT: { value: 0 }, uLiquid: { value: 1 }, uRibbon: { value: 0 }, uFacet: { value: 0 }, uLens: { value: 0 }, uCore: { value: 0 },
        uPulse: { value: 0 }, uBreath: { value: 1 }, uAlpha: { value: 1 }, uGlow: { value: 0.15 }, uIri: { value: 0 }, uTintA: { value: 0 },
        uTint: { value: new THREE.Color(0xff6b4c) }, uRes: { value: new THREE.Vector2() }, uRect: { value: new THREE.Vector4() },
        uThumb: { value: new THREE.Texture() }, uThumbOn: { value: 0 },
        uPtr: { value: new THREE.Vector3(0, 0, 1) }, uHov: { value: 0 }, uPush: { value: 1 },
        uPal: { value: 1 }, uSheen: { value: 0.5 }, uIriP: { value: 0 },
        uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() },
      };
      const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, transparent: true, premultipliedAlpha: true });
      const geo = new THREE.IcosahedronGeometry(1, 24);
      geo.setAttribute('aFacet', geo.attributes.position.clone());
      geo.setAttribute('aRib', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      const mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
      // body fills ~86% of the canvas (room for the surface bulge)
      mesh.scale.setScalar(0.86 * 6 * Math.tan((15 * Math.PI) / 180));
      let side = 0;
      // palette: read the host's data-preset every frame and glide to it (instant under reduced motion)
      let pid = '', faceDark: boolean | null = null;
      const tC = [new THREE.Color(), new THREE.Color(), new THREE.Color()]; const tv = { pal: 1, sheen: 0.5, iri: 0 };
      const target = () => { const p = presetOf(host?.getAttribute('data-preset')); if (p.id === pid) return false; pid = p.id; if (p.c) p.c.forEach((h, i) => tC[i].set(h)); tv.pal = p.c ? 1 : 0; tv.sheen = p.sheen; tv.iri = p.iri; if (p.darkFace !== faceDark) { faceDark = p.darkFace; body.toggleAttribute('data-dark-face', p.darkFace); } return true; };
      target(); [u.uC1, u.uC2, u.uC3].forEach((c, i) => c.value.copy(tC[i])); u.uPal.value = tv.pal; u.uSheen.value = tv.sheen; u.uIriP.value = tv.iri;
      const size = () => { const r = canvas.getBoundingClientRect(); const s = Math.round(Math.max(r.width, r.height)); if (s && s !== side) { side = s; renderer.setSize(s, s, false); } };

      // cursor: same reaction as the hero orb, reaching a bit further since Nex is small
      let hovT = 0; const ptrT = new THREE.Vector3(0, 0, 1);
      const onPtr = (e: PointerEvent) => {
        if (reduced || e.pointerType === 'touch') return;
        const r = canvas.getBoundingClientRect(); if (!r.width) return;
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = -((e.clientY - r.top) / r.height) * 2 + 1;
        const d = Math.hypot(nx, ny);
        if (d <= 1) { ptrT.set(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))).normalize(); hovT = 1; }
        else { ptrT.set(nx, ny, 0.35).normalize(); hovT = Math.max(0, 1 - (d - 1) / 5) * 0.85; }
        kick();
      };
      const onOut = () => { hovT = 0; kick(); };
      window.addEventListener('pointermove', onPtr, { passive: true });
      document.addEventListener('pointerleave', onOut);

      let t = 0, last = performance.now(), raf = 0, onScreen = true, first = true, lastDraw = 0;
      const draw = (now: number) => {
        size(); if (!side) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (!reduced) t += dt;
        const talking = host?.getAttribute('data-talking') === '1';
        u.uT.value = t;
        if (target()) kick();
        const kc = reduced ? 1 : 1 - Math.exp(-dt * 6);
        [u.uC1, u.uC2, u.uC3].forEach((c, i) => { if (tv.pal) c.value.lerp(tC[i], kc); });
        u.uPal.value += (tv.pal - u.uPal.value) * kc; u.uSheen.value += (tv.sheen - u.uSheen.value) * kc; u.uIriP.value += (tv.iri - u.uIriP.value) * kc;
        u.uPulse.value = reduced ? 0 : talking ? 0.9 : 0;
        const k = 1 - Math.exp(-dt * 7);
        u.uHov.value += (hovT - u.uHov.value) * k;
        (u.uPtr.value as import('three').Vector3).lerp(ptrT, k).normalize();
        mesh.rotation.y = t * 0.12; mesh.rotation.x = Math.sin(t * 0.07) * 0.15;
        renderer.render(scene, camera);
        if (first) { first = false; body.setAttribute('data-gl', '1'); }
      };
      const loop = (now: number) => { raf = 0; if (!onScreen || document.hidden) return; if (now - lastDraw >= 21) { lastDraw = now; draw(now); } if (!reduced) raf = requestAnimationFrame(loop); };
      const kick = () => { if (!raf && onScreen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
      const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; kick(); });
      io.observe(canvas);
      const onVis = () => kick();
      document.addEventListener('visibilitychange', onVis);
      const mo = host ? new MutationObserver(() => { last = performance.now(); draw(last); }) : null;
      if (host && mo) mo.observe(host, { attributes: true, attributeFilter: ['data-preset'] });
      draw(performance.now()); kick();
      cleanup = () => {
        cancelAnimationFrame(raf); io.disconnect(); mo?.disconnect(); document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('pointermove', onPtr); document.removeEventListener('pointerleave', onOut);
        body.removeAttribute('data-gl'); body.removeAttribute('data-dark-face');
        geo.dispose(); mat.dispose(); renderer.dispose(); renderer.forceContextLoss();
      };
    })();
    return () => { dead = true; cleanup(); };
  }, []);
  return <canvas ref={ref} className="nori-gl" aria-hidden="true" />;
};

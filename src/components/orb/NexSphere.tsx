'use client';
/**
 * Nex v8: a real 3D liquid-metal sphere behind the SVG face. three.js is lazy-loaded; if WebGL
 * is missing the CSS orb stays as-is (data-gl is only set once the first frame is drawn).
 * Reads data-tint / data-talking from the nearest [data-tint] ancestor, renders only when visible.
 */
import React, { useEffect, useRef } from 'react';

type Skin = { color: string; metal: number; rough: number; irid?: number; iridRange?: [number, number]; clear?: number; env?: number; sheen?: number; fringe: number };
/* pearl was the benchmark: soft, physical, low saturation. Default (ink) = silver liquid chrome. */
const SKINS: Record<string, Skin> = {
  ink: { color: '#f6f7f9', metal: 1, rough: 0.04, clear: 1, env: 1.1, fringe: 0.28 },
  pearl: { color: '#f4eee6', metal: 0.35, rough: 0.18, irid: 0.7, iridRange: [180, 620], clear: 1, env: 1, sheen: 0.4, fringe: 0.12 },
  coral: { color: '#f0c1ad', metal: 1, rough: 0.1, clear: 1, env: 0.95, irid: 0.15, fringe: 0.18 },
  aurora: { color: '#eef3f5', metal: 1, rough: 0.05, irid: 0.7, iridRange: [240, 900], clear: 1, env: 1.05, fringe: 0.22 },
  mercury: { color: '#d4d8de', metal: 1, rough: 0.04, clear: 1, env: 1.15, fringe: 0.24 },
  smoke: { color: '#615c6b', metal: 0.9, rough: 0.14, clear: 1, env: 1, sheen: 0.3, fringe: 0.2 },
};
const DARK_FACE = new Set(['ink', 'pearl', 'coral', 'aurora', 'mercury']);
/** same noise as the vertex shader, used to skew the SVG face with the surface */
const nz = (x: number, y: number, z: number, t: number) =>
  Math.sin(x * 1.8 + t * 0.7) * Math.sin(y * 2.1 + t * 0.9) * Math.sin(z * 1.6 + t * 0.55) + 0.18 * Math.sin(x * 3.2 - t * 0.8 + z * 2.0) * Math.sin(y * 2.8 + t * 0.7);

export const NexSphere: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const body = canvas?.parentElement;
    const host = canvas?.closest<HTMLElement>('[data-tint]');
    if (!canvas || !body || !host) return;
    let dead = false, raf = 0, cleanup = () => {};
    (async () => {
      const THREE = await import('three');
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
      if (dead) return;
      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      } catch { return; } // no WebGL: keep the CSS orb
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      // high-contrast studio: dark horizon band, bright sky/floor, soft window panels top-right
      const studio = new RoomEnvironment();
      const domeGeo = new THREE.SphereGeometry(8, 48, 24);
      const cols: number[] = [];
      const pos = domeGeo.attributes.position;
      for (let k = 0; k < pos.count; k++) {
        const y = pos.getY(k) / 8;
        const v = y > 0.06 ? 0.5 + y * 1.5 : y > -0.06 ? 0.01 : 0.85 + -y * 0.7; // bright sky + floor, thin black horizon
        cols.push(v, v, v * 1.02);
      }
      domeGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      studio.add(new THREE.Mesh(domeGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      const panel = (w: number, h: number, x: number, y: number, z: number, k: number) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
        m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
      };
      panel(3.2, 1.6, 3.5, 4.5, 3, 14); panel(1.4, 0.9, 5.5, 2.4, 1.5, 10); panel(5, 0.6, -4, 1.2, -3, 4); panel(2, 2, -5, -1, 4, 3); panel(6, 0.35, 0, -2.2, -6, 0.0);
      const env = pmrem.fromScene(studio, 0.008).texture;
      scene.environment = env;
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      cam.position.z = 3;
      const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-1.5, 2, 2.5); scene.add(key);
      const rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(2, -1.5, -1); scene.add(rim);
      const mat = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04, iridescenceIOR: 1.5, iridescenceThicknessRange: [120, 720] });
      const uni = { uTime: { value: 0 }, uAmp: { value: 0.016 }, uFringe: { value: 0.22 } };
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, uni);
        const NZ = `uniform float uTime; uniform float uAmp;
          float nz(vec3 p) { return sin(p.x * 1.8 + uTime * 0.7) * sin(p.y * 2.1 + uTime * 0.9) * sin(p.z * 1.6 + uTime * 0.55)
            + 0.18 * sin(p.x * 3.2 - uTime * 0.8 + p.z * 2.0) * sin(p.y * 2.8 + uTime * 0.7); }
          vec3 nzGrad(vec3 p) { float e = 0.02; return vec3(nz(p + vec3(e,0,0)) - nz(p - vec3(e,0,0)), nz(p + vec3(0,e,0)) - nz(p - vec3(0,e,0)), nz(p + vec3(0,0,e)) - nz(p - vec3(0,0,e))) / (2.0 * e); }
`;
        sh.vertexShader = NZ + sh.vertexShader
          .replace('#include <beginnormal_vertex>', `vec3 objectNormal = normal;
            { vec3 g = nzGrad(position); g -= dot(g, normal) * normal; objectNormal = normalize(normal - g * uAmp * 1.6); }`)
          .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * nz(position) * uAmp;');
        // chromatic fringe: a thin rainbow on grazing angles, like light splitting at the edge of liquid chrome
        sh.fragmentShader = 'uniform float uFringe; uniform float uTime;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>', `{
            float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.8);
            vec3 rb = 0.5 + 0.5 * cos(6.2831 * (fr * 1.7 + vec3(0.0, 0.33, 0.67)) + uTime * 0.25);
            float band = smoothstep(0.25, 0.75, fr) * (1.0 - smoothstep(0.9, 1.0, fr));
            gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * (0.4 + rb * 1.3) + rb * 0.12, clamp(band * uFringe * 1.6, 0.0, 0.85));
          }
          #include <tonemapping_fragment>`);
      };
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.82, 128, 96), mat);
      mesh.scale.set(1.1, 0.93, 1); // never a perfect sphere: slightly squashed, like a drop at rest
      scene.add(mesh);
      let tint = '', glow = new THREE.Color();
      const applySkin = (t: string) => {
        const s = SKINS[t] || SKINS.ink;
        mat.color.set(s.color); mat.metalness = s.metal; mat.roughness = s.rough;
        mat.iridescence = s.irid || 0; mat.iridescenceThicknessRange = s.iridRange || [120, 720]; mat.clearcoat = s.clear ?? 1; mat.envMapIntensity = s.env ?? 1;
        mat.sheen = s.sheen || 0; mat.sheenColor.set('#ffffff'); mat.sheenRoughness = 0.5; uni.uFringe.value = s.fringe;
        body.toggleAttribute('data-dark-face', DARK_FACE.has(t));
        const g = getComputedStyle(host).getPropertyValue('--glow-rgb').trim().split(/[ ,]+/).map(Number);
        if (g.length === 3 && g.every((n) => !isNaN(n))) { glow.setRGB(g[0] / 255, g[1] / 255, g[2] / 255, THREE.SRGBColorSpace); rim.color.copy(glow); }
        tint = t;
      };
      const size = () => {
        const r = body.getBoundingClientRect();
        if (r.width > 0) renderer.setSize(r.width, r.height, false);
      };
      size();
      const ro = new ResizeObserver(size); ro.observe(body);
      let onScreen = true;
      const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) loop(); }, { rootMargin: '40px' });
      io.observe(body);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let t0 = performance.now(), amp = 0.016, first = true, mx = 0, my = 0, rx = 0, ry = 0;
      const onMove = (e: PointerEvent) => {
        const r = body.getBoundingClientRect();
        mx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 520));
        my = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 420));
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      const loop = () => {
        cancelAnimationFrame(raf);
        if (dead || lostCtx || !onScreen || document.hidden) return;
        raf = requestAnimationFrame(loop);
        const now = performance.now(), dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
        const t = host.getAttribute('data-tint') || 'ink';
        if (t !== tint) applySkin(t);
        const talking = host.getAttribute('data-talking') === '1';
        const talkCss = parseFloat(getComputedStyle(host).getPropertyValue('--talk')) || 0;
        const talk = talking ? (talkCss > 0.02 ? talkCss : 0.35 + 0.25 * Math.sin(now / 90)) : 0;
        const targetAmp = reduce ? 0 : talking ? 0.018 + talk * 0.028 : 0.014;
        amp += (targetAmp - amp) * Math.min(1, dt * 6);
        uni.uAmp.value = amp;
        const k = Math.min(1, dt * 4);
        ry += (mx * 0.7 - ry) * k; rx += (my * 0.5 - rx) * k;
        if (!reduce) uni.uTime.value += dt;
        const tt = uni.uTime.value;
        const pulse = reduce ? 0 : talking ? talk * 0.045 : Math.sin(now / 1400) * 0.012;
        mesh.scale.set(1.1 * (1 + pulse), 0.93 * (1 + pulse), 1 + pulse);
        mesh.rotation.y = ry + Math.sin(tt * 0.3) * 0.18; mesh.rotation.x = rx + Math.sin(tt * 0.4) * 0.1;
        // face rides the surface: stretch/skew from the same noise at the front of the drop
        const f = nz(0, 0, 0.82, tt) * amp, g = nz(0.3, 0.1, 0.78, tt) * amp;
        body.style.setProperty('--fsx', (1 + f * 2.2).toFixed(3));
        body.style.setProperty('--fsy', (1 - f * 1.8).toFixed(3));
        body.style.setProperty('--fsk', (g * 60).toFixed(2) + 'deg');
        body.style.setProperty('--ftx', (ry * 7).toFixed(2) + 'px');
        body.style.setProperty('--fty', (rx * 6).toFixed(2) + 'px');
        renderer.render(scene, cam);
        if (first) { first = false; body.setAttribute('data-gl', '1'); }
      };
      const onVis = () => { if (!document.hidden) { t0 = performance.now(); loop(); } };
      // context lost (too many WebGL canvases on the page, GPU reset): show the CSS orb, never a blank one
      let lostCtx = false;
      const onLost = (e: Event) => { e.preventDefault(); lostCtx = true; cancelAnimationFrame(raf); body.removeAttribute('data-gl'); };
      const onRestored = () => { lostCtx = false; first = true; tint = ''; t0 = performance.now(); loop(); };
      canvas.addEventListener('webglcontextlost', onLost);
      canvas.addEventListener('webglcontextrestored', onRestored);
      document.addEventListener('visibilitychange', onVis);
      loop();
      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
        body.removeAttribute('data-gl'); body.removeAttribute('data-dark-face');
        mesh.geometry.dispose(); mat.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); // free the context so they don't pile up across navigations
      };
    })().catch(() => { /* keep CSS orb */ });
    return () => { dead = true; cleanup(); };
  }, []);
  return <canvas ref={ref} className="nori-gl" aria-hidden="true" />;
};

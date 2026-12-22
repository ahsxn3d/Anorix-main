'use client';

/**
 * ProcessEnv: the live stage behind the Process card stack. Glossy floor with a blurred
 * reflection pool + contact shadow under the cards, a fine grid with caustic shimmer that
 * fades into fog, soft volumetric light shafts, drifting dust motes, and a light sweep that
 * crosses the floor as each card hands over. Camera dollies with scroll progress and leans
 * with the cursor. Dark + cream each get their own floor/light palette. One draw-light scene,
 * dpr <= 1.5 (1 on phones), renders only while on screen.
 */
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type EnvState = { p: number; glow: number; vel: number };

const FLOOR_V = `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FLOOR_F = `
precision highp float; varying vec3 vW;
uniform float uT, uP, uGlow, uSweep, uLight, uCream; uniform vec3 uBg, uAcc, uCool, uFg;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
void main(){
  vec2 q = vW.xz; float d = length(q*vec2(.55,1.));
  vec3 col = uBg;
  float pool = exp(-pow(length((q-vec2(0.,.2))*vec2(.42,1.1)),2.)*1.1);
  float streak = exp(-pow(q.x*1.25,2.)) * smoothstep(3.2,.0,q.y+1.)*(.6+.4*n(vec2(q.x*6.,uT*.4)));
  float shadow = exp(-pow(length((q-vec2(0.,-.15))*vec2(.6,2.4)),2.)*2.);
  vec2 g = abs(fract(q*1.35)-.5); float line = smoothstep(.485,.5,max(g.x,g.y));
  float c1 = n(q*2.2+vec2(uT*.18,uT*.11)), c2 = n(q*3.1-vec2(uT*.13,-uT*.2));
  float caus = pow(1.-abs(c1-c2),9.);
  float sw = exp(-pow((q.x - mix(-6.,6.,uSweep))*.9 - q.y*.35,2.)*1.4) * sin(uSweep*3.14159);
  float fog = smoothstep(9.5,1.5,d) * smoothstep(-7.5,-2.5,q.y) * smoothstep(9.,4.,abs(q.x));
  // cream needs stronger ink contrast on paper; dark uses the original light-on-midnight mix
  float poolK = mix(.16, .38, uCream) + uGlow * mix(.22, .32, uCream);
  float streakK = mix(.10, .28, uCream) + uGlow * mix(.18, .26, uCream);
  float lineK = mix(.055, .14, uCream);
  float causK = mix(.07, .16, uCream);
  float swK = mix(.22, .34, uCream);
  float shK = mix(.55, .72, uCream);
  vec3 lit = mix(uCool, uAcc, .35+.35*sin(uP*1.7));
  col += lit * pool * poolK * uLight;
  col += mix(uCool,uAcc,.5) * streak * streakK * uLight;
  col += uFg * line * lineK * fog * (1. - pool*.6);
  col += uCool * caus * causK * fog * uLight;
  col += uAcc * sw * swK * fog * uLight;
  // cream: deepen the contact shadow toward ink rather than washing it out
  vec3 shade = mix(col*(1.-.55*(1.-uLight*.5)), mix(col, uFg, .22), uCream);
  col = mix(col, shade, shadow * shK);
  col = mix(uBg, col, fog);
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;
const RAY_V = `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const RAY_F = `precision highp float; varying vec2 vU; uniform vec3 uC; uniform float uA, uT, uS, uCream;
void main(){ float x=abs(vU.x-.5)*2.; float beam=pow(1.-x,2.2)*smoothstep(0.,.55,vU.y)*smoothstep(1.,.7,vU.y);
  float flick=.8+.2*sin(uT*.6+uS*7.+vU.y*3.);
  float a = beam * uA * flick * mix(1., 1.55, uCream);
  vec3 c = mix(uC, uC * .55, uCream); // cream: ink-warm shafts on paper
  gl_FragColor=vec4(c*a, a);
  #include <colorspace_fragment>
}`;
const DUST_V = `attribute float aS; uniform float uT, uPx, uV; uniform vec2 uM; varying float vA;
void main(){ vec3 p=position; p.y=mod(p.y+uT*.06*aS+uV*.4,6.)-1.2; p.x+=sin(uT*.3*aS+p.z)*.25+uM.x*.35*aS; p.z+=uM.y*.2*aS;
  vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*(1.2+aS*1.6)/-mv.z; vA=smoothstep(-1.2,-.4,p.y)*smoothstep(4.8,2.5,p.y)*(.35+.65*aS); }`;
const DUST_F = `precision highp float; uniform vec3 uC; uniform float uO; varying float vA; void main(){ float r=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,r)*vA*uO; gl_FragColor=vec4(uC*a,a);
  #include <colorspace_fragment>
}`;

const css = (name: string, fb: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || getComputedStyle(document.querySelector('.ah-site') || document.body).getPropertyValue(name).trim();
  return new THREE.Color(v || fb);
};

export const ProcessEnv: React.FC<{ state: React.MutableRefObject<EnvState> }> = ({ state }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5));
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(mobile ? 50 : 38, 1, 0.1, 60);

    const U = { uT: { value: 0 }, uP: { value: 0 }, uGlow: { value: 0 }, uSweep: { value: 0 }, uLight: { value: 1 }, uCream: { value: 0 },
      uBg: { value: new THREE.Color() }, uAcc: { value: new THREE.Color() }, uCool: { value: new THREE.Color() }, uFg: { value: new THREE.Color() } };
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.ShaderMaterial({ vertexShader: FLOOR_V, fragmentShader: FLOOR_F, uniforms: U }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.6; scene.add(floor);
    const rays: THREE.Mesh[] = [];
    const rayGeo = new THREE.PlaneGeometry(1, 1);
    [[-2.6, 0.22, -0.32], [0.4, 0.16, 0.12], [2.9, 0.2, 0.36]].forEach(([x, a, r], i) => {
      const m = new THREE.ShaderMaterial({ vertexShader: RAY_V, fragmentShader: RAY_F, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
        uniforms: { uC: { value: new THREE.Color() }, uA: { value: a }, uT: U.uT, uS: { value: i }, uCream: U.uCream } });
      const ray = new THREE.Mesh(rayGeo, m); ray.scale.set(2.2, 9, 1); ray.position.set(x, 2.4, -3.2); ray.rotation.z = r; scene.add(ray); rays.push(ray);
    });
    const N = mobile ? 160 : 520; const pos = new Float32Array(N * 3), sz = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 12; pos[i * 3 + 1] = Math.random() * 6 - 1.2; pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1; sz[i] = Math.random(); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); dg.setAttribute('aS', new THREE.BufferAttribute(sz, 1));
    const DU = { uT: U.uT, uPx: { value: 60 }, uV: { value: 0 }, uM: { value: new THREE.Vector2() }, uC: { value: new THREE.Color() }, uO: { value: 1 } };
    const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ vertexShader: DUST_V, fragmentShader: DUST_F, uniforms: DU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dust);

    const applyTheme = () => {
      const cream = document.documentElement.dataset.theme === 'cream';
      U.uCream.value = cream ? 1 : 0;
      const bg = css('--ah-midnight', cream ? '#f3ecdd' : '#051236');
      U.uBg.value.copy(bg); renderer.setClearColor(bg, 1); scene.fog = null;
      U.uAcc.value.copy(css('--ah-coral', cream ? '#c9541f' : '#ff6b4c'));
      // cream: warm bronze + ink for a readable floor; dark: blue + cream
      U.uCool.value.copy(cream ? new THREE.Color('#a67c3d') : css('--ah-blue', '#4f7cff'));
      U.uFg.value.copy(cream ? new THREE.Color('#2a2218') : css('--ah-cream', '#fffde2'));
      U.uLight.value = cream ? 1.15 : 1;
      rays.forEach((r) => {
        const mat = r.material as THREE.ShaderMaterial;
        (mat.uniforms.uC.value as THREE.Color).copy(cream ? new THREE.Color('#8a5a28') : new THREE.Color('#9fb8ff'));
        mat.blending = cream ? THREE.NormalBlending : THREE.AdditiveBlending;
        mat.needsUpdate = true;
      });
      // restore dark ray alphas (uA was set in construction; cream overwrote — fix properly)
      [[0.22], [0.16], [0.2]].forEach((a, i) => { (rays[i].material as THREE.ShaderMaterial).uniforms.uA.value = cream ? a[0] * 1.35 : a[0]; });
      DU.uC.value.copy(cream ? new THREE.Color('#5c4030') : new THREE.Color('#fffde2'));
      (dust.material as THREE.ShaderMaterial).blending = cream ? THREE.NormalBlending : THREE.AdditiveBlending;
      (dust.material as THREE.ShaderMaterial).needsUpdate = true;
      DU.uO.value = cream ? 0.7 : 0.85;
      draw(performance.now());
    };

    let w = 0, h = 0;
    const size = () => { const r = canvas.getBoundingClientRect(); w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); DU.uPx.value = h * (mobile ? 0.035 : 0.026); };
    const mouse = new THREE.Vector2(), mT = new THREE.Vector2();
    const onPtr = (e: PointerEvent) => { if (e.pointerType === 'touch') return; mT.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1); };
    window.addEventListener('pointermove', onPtr, { passive: true });

    let t = 0, last = performance.now(), raf = 0, on = false, sp = 0, vel = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!reduced) t += dt;
      const s = state.current; const k = 1 - Math.exp(-dt * 6);
      sp += (s.p - sp) * k; vel += (s.vel - vel) * k; s.vel *= 0.9;
      mouse.lerp(mT, 1 - Math.exp(-dt * 3));
      U.uT.value = t; U.uP.value = sp; U.uGlow.value += (s.glow - U.uGlow.value) * k;
      U.uSweep.value = sp % 1;
      DU.uV.value += vel * dt; DU.uM.value.copy(mouse);
      const z = (mobile ? 8.4 : 7.4) - sp * 0.45; cam.position.set(mouse.x * 0.35 + Math.sin(sp * 1.1) * 0.25, 0.5 - mouse.y * 0.12 + sp * 0.06, z);
      cam.lookAt(0, -0.35, -1);
      rays.forEach((r, i) => { r.rotation.z = [-0.32, 0.12, 0.36][i] + Math.sin(t * 0.15 + i) * 0.04 + mouse.x * 0.03; });
      renderer.render(scene, cam);
    };
    const loop = (now: number) => { raf = 0; if (!on || document.hidden) return; draw(now); if (!reduced) raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && on && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; kick(); }, { rootMargin: '120px' }); io.observe(canvas);
    const ro = new ResizeObserver(() => { size(); draw(performance.now()); }); ro.observe(canvas);
    const onTheme = () => applyTheme();
    window.addEventListener('ah-theme', onTheme);
    const onVis = () => kick(); document.addEventListener('visibilitychange', onVis);
    size(); applyTheme();
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener('ah-theme', onTheme); window.removeEventListener('pointermove', onPtr); document.removeEventListener('visibilitychange', onVis);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); }); renderer.dispose(); renderer.forceContextLoss(); };
  }, [state]);
  return <canvas ref={ref} className="ps-env" aria-hidden="true" />;
};
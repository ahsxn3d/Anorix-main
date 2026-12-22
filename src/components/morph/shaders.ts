/* Morph orb shaders. One mesh carries every state; uniforms blend them (all scroll-scrubbed). */
export const NOISE = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod(i,289.0);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

export const VERT = /* glsl */ `
uniform float uT, uLiquid, uRibbon, uFacet, uLens, uCore, uPulse, uBreath;
uniform vec3 uPtr; uniform float uHov, uPush;
attribute vec3 aFacet; attribute vec2 aRib;
varying vec3 vView; varying vec3 vWorld; varying vec3 vObj; varying float vRibV;
${NOISE}
void main(){
  vec3 p = position;
  // liquid: two octaves of flowing noise + a slow breath
  float n = snoise(p*1.35 + vec3(0.0, uT*0.28, uT*0.17))*0.62 + snoise(p*2.7 - vec3(uT*0.21))*0.26;
  float breath = 1.0 + uBreath*0.035*sin(uT*1.25) + uPulse*0.07*sin(uT*2.2);
  vec3 liquid = p*(1.0 + n*0.16*uLiquid)*breath;
  // ribbon: the sphere unrolls into a flowing band (u along, v across), waving in time
  float u = aRib.x, v = aRib.y;
  float tw = 0.75*sin(u*1.4 + uT*0.35);
  vec3 rib = vec3(u*2.3, 0.42*sin(u*2.2 + uT*0.7), 0.5*cos(u*1.6 + uT*0.55));
  rib += vec3(0.0, cos(tw), sin(tw))*v*0.42;
  rib.y += 0.08*snoise(vec3(u*1.5, v, uT*0.3));
  // crystal: each vertex pushed onto its icosahedron face plane (hard facets)
  vec3 crys = aFacet*(1.0 + 0.02*sin(uT*0.8));
  vec3 q = mix(liquid, rib, uRibbon);
  q = mix(q, crys, uFacet);
  // lens: a flattened refractive disc
  q.z *= mix(1.0, 0.32, uLens);
  q.xy *= mix(1.0, 1.12, uLens);
  // core: condensed
  q *= mix(1.0, 0.55, uCore);
  vObj = q; vRibV = v;
  #ifdef USE_INSTANCING
  vec4 w = modelMatrix*instanceMatrix*vec4(q,1.0);
  #else
  vec4 w = modelMatrix*vec4(q,1.0);
  #endif
  // pointer: the surface bulges (or dents) toward the cursor with a ripple and a smooth falloff
  if (uHov > 0.001) {
    float r = length(w.xyz);
    vec3 dir = w.xyz / max(r, 1e-4);
    float d = acos(clamp(dot(dir, uPtr), -1.0, 1.0));
    float fall = exp(-d*d*5.5);
    float ripple = 0.75 + 0.25*sin(d*16.0 - uT*5.5);
    w.xyz += dir * r * uHov * fall * ripple * 0.16 * uPush;
  }
  vWorld = w.xyz;
  vec4 mv = viewMatrix*w;
  vView = mv.xyz;
  gl_Position = projectionMatrix*mv;
}`;

export const FRAG = /* glsl */ `
precision highp float;
uniform float uT, uFacet, uLens, uCore, uPulse, uAlpha, uGlow, uRibbon, uTintA, uIri, uPal, uSheen, uIriP;
uniform vec3 uC1, uC2, uC3;
uniform vec3 uTint; uniform vec2 uRes; uniform vec4 uRect; uniform sampler2D uThumb; uniform float uThumbOn;
varying vec3 vView; varying vec3 vWorld; varying vec3 vObj; varying float vRibV;
const vec3 cob=vec3(.090,.251,.663),nig=vec3(.063,.090,.294),tea=vec3(.267,.773,.671),cor=vec3(1.,.42,.298),cre=vec3(1.,.992,.886),sky=vec3(.694,.843,.929),blu=vec3(.31,.486,1.);
void main(){
  // derivative normal: smooth on the dense liquid mesh, crisp on facets, works for every morph
  vec3 N = normalize(cross(dFdx(vView), dFdy(vView)));
  vec3 V = normalize(-vView);
  if(dot(N,V)<0.0) N=-N;
  float fr = pow(1.0-max(dot(N,V),0.0), 1.6);
  vec3 L = normalize(vec3(-0.5,0.7,0.6));
  float lit = clamp(0.55+0.45*N.y-0.2*N.x,0.0,1.0);
  // base: the liked look (night/cobalt body, teal->coral rim, cream speculars)
  vec3 col = mix(nig*0.85, cob*1.1, lit);
  float side = 0.5+0.5*sin(atan(N.y,N.x)+uT*0.21);
  vec3 rim = mix(tea, cor, smoothstep(0.25,0.85,side));
  rim = mix(rim, uTint, uTintA);
  col = mix(col, rim, clamp(fr*(1.6+uGlow),0.0,1.0));
  float dif = max(dot(N,L),0.0);
  col *= 0.75+0.35*dif;
  float sp = pow(max(dot(reflect(-L,N),V),0.0), mix(18.0, 60.0, uFacet));
  col += cre*sp*(0.6+0.8*uFacet) + sky*pow(fr,4.0)*0.25;
  // crystal material shift: thin-film iridescence on the facets
  vec3 iri = 0.5+0.5*cos(6.2831*(vec3(0.0,0.33,0.67)+dot(N,V)*1.6+uT*0.05));
  col = mix(col, mix(col, iri*0.9+cob*0.3, 0.55), uIri);
  // ribbon: soft stripes across the band
  col += uRibbon*0.12*cre*smoothstep(0.85,1.0,abs(vRibV));
  float a = uAlpha;
  // lens: screen-space refraction of the case thumbnail lying behind it
  if(uLens>0.001){
    vec2 sp2 = gl_FragCoord.xy + N.xy*(90.0 + 160.0*fr)*uLens;
    vec2 uv = (sp2 - uRect.xy)/max(uRect.zw, vec2(1.0));
    vec3 thumb = texture2D(uThumb, vec2(uv.x, 1.0-uv.y)).rgb;
    float inside = step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0)*uThumbOn;
    vec3 glass = mix(vec3(0.05,0.08,0.2), thumb*1.08, inside);
    glass += cre*sp*1.2 + mix(blu, uTint, uTintA)*fr*0.9;
    col = mix(col, glass, uLens);
    a = mix(a, 0.96, uLens);
  }
  // core: bright condensed light
  col = mix(col, mix(cre, cor, 0.35)*1.6 + blu*fr, uCore*0.85);
  col *= 1.0 + uPulse*0.25*(0.5+0.5*sin(uT*2.2));
  // palette skin (Nex presets): highlight -> mid -> rim gradient over the liquid shading, plus sheen
  // and soft iridescence. uPal = 0 keeps the original look (the hero orb never sets it).
  if(uPal>0.001){
    float sh = clamp(0.62+0.38*N.y-0.18*N.x, 0.0, 1.0);
    vec3 g = mix(uC3, uC2, smoothstep(0.05, 0.55, sh));
    g = mix(g, uC1, smoothstep(0.5, 0.98, sh));
    g = mix(g, uC3*1.05, clamp(fr*1.3, 0.0, 1.0)*0.5);
    g *= 0.8+0.3*dif;
    vec3 pir = 0.5+0.5*cos(6.2831*(vec3(0.0,0.33,0.67)+dot(N,V)*2.2+uT*0.04));
    g = mix(g, g*0.55+pir*0.6, uIriP*clamp(fr*1.4+sp*0.6, 0.0, 1.0));
    g += cre*sp*(0.4+uSheen) + vec3(1.0)*pow(fr, 3.0)*uSheen*0.22;
    col = mix(col, g, uPal);
  }
  gl_FragColor = vec4(col*a, a);
}`;

/* full-screen post: bright-pass, separable blur, composite with subtle chromatic aberration */
export const QUAD_V = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const BRIGHT_F = /* glsl */ `precision highp float; uniform sampler2D tMap; varying vec2 vUv;
void main(){ vec4 c = texture2D(tMap, vUv); float l = dot(c.rgb, vec3(0.299,0.587,0.114)); gl_FragColor = c*smoothstep(0.45, 1.0, l); }`;
export const BLUR_F = /* glsl */ `precision highp float; uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;
void main(){ vec4 s = texture2D(tMap, vUv)*0.227;
  s += (texture2D(tMap, vUv+uDir*1.385)+texture2D(tMap, vUv-uDir*1.385))*0.316;
  s += (texture2D(tMap, vUv+uDir*3.231)+texture2D(tMap, vUv-uDir*3.231))*0.07; gl_FragColor = s; }`;
export const COMP_F = /* glsl */ `precision highp float; uniform sampler2D tScene, tBloom; uniform float uCA, uBloom; varying vec2 vUv;
void main(){
  vec2 d = (vUv-0.5)*uCA;
  vec4 c = texture2D(tScene, vUv);
  float r = texture2D(tScene, vUv+d).r, b = texture2D(tScene, vUv-d).b;
  c.rgb = vec3(r, c.g, b);
  vec4 bl = texture2D(tBloom, vUv)*uBloom;
  vec3 col = c.rgb + bl.rgb;
  float a = clamp(max(c.a, dot(bl.rgb, vec3(0.333))*1.2), 0.0, 1.0);
  gl_FragColor = vec4(col, a);
}`;

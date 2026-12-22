// Custom GLSL shaders for GLACIER // 001 (igloo.inc inspired arctic atmosphere)

export const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(worldPosition.xyz - cameraPosition);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uZenithColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDirection;
  uniform float uTime;

  varying vec3 vWorldDirection;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 dir = normalize(vWorldDirection);
    float h = clamp(dir.y, -0.25, 1.0);

    // Cold desaturated arctic gradient: horizon -> mid -> zenith
    vec3 col = mix(uHorizonColor, uMidColor, smoothstep(-0.04, 0.28, h));
    col = mix(col, uZenithColor, smoothstep(0.22, 0.85, h));

    // Subtle frosted arctic sun halo
    float sunAmt = max(dot(dir, normalize(uSunDirection)), 0.0);
    col += vec3(0.92, 0.96, 1.0) * pow(sunAmt, 14.0) * 0.18;
    col += vec3(0.84, 0.92, 0.98) * pow(sunAmt, 4.0) * 0.08;

    // Soft atmospheric mist band right at horizon
    float mistBand = exp(-abs(dir.y - 0.01) * 11.0);
    col = mix(col, uHorizonColor * 1.05, mistBand * 0.35);

    // Faint cold aurora / cloud drift shimmer high in the sky
    float wave = sin(dir.x * 5.0 + uTime * 0.08) * cos(dir.z * 4.0 - uTime * 0.05);
    col += vec3(0.03, 0.045, 0.06) * smoothstep(0.1, 0.6, h) * (0.5 + 0.5 * wave);

    // Subtle dithering to prevent gradient banding
    float dither = (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(col + dither, 1.0);
  }
`;

export const TERRAIN_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying float vElevation;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vElevation = position.y;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDirection;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uTime;

  varying vec3 vWorldPos;
  varying float vElevation;

  void main() {
    // Crisp faceted crystalline normals via screen-space derivatives
    vec3 fdx = dFdx(vWorldPos);
    vec3 fdy = dFdy(vWorldPos);
    vec3 normal = normalize(cross(fdx, fdy));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunDirection);

    float ndl = max(dot(normal, sunDir), 0.0);
    float upFactor = clamp(normal.y, 0.0, 1.0);

    // Glacial palette: deep slate shadow, mid blue-grey ice, crisp snow caps
    vec3 shadowIce = vec3(0.11, 0.16, 0.21);
    vec3 midIce    = vec3(0.37, 0.45, 0.52);
    vec3 snowWhite = vec3(0.84, 0.90, 0.95);
    vec3 rimCyan   = vec3(0.90, 0.96, 1.0);

    // Snow accumulates on flatter upward facets and higher elevations
    float snowMask = smoothstep(0.45, 0.85, upFactor) * smoothstep(0.6, 5.2, vElevation);
    float ridgeIce = smoothstep(1.8, 7.5, vElevation) * (1.0 - upFactor);

    vec3 baseColor = mix(shadowIce, midIce, smoothstep(-0.3, 3.8, vElevation));
    baseColor = mix(baseColor, snowWhite, snowMask * 0.82);

    // Lighting: cold directional sun + sky hemisphere fill + subtle ice bounce
    vec3 ambient = mix(vec3(0.16, 0.22, 0.28), vec3(0.58, 0.67, 0.74), upFactor * 0.5 + 0.5);
    vec3 diffuse = vec3(0.94, 0.97, 1.0) * ndl * 0.92;

    // Specular ice glint on steep facets
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 42.0) * (0.28 + ridgeIce * 0.45);

    // Fresnel arctic rim glow
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);

    vec3 color = baseColor * (ambient * 0.72 + diffuse * 0.85);
    color += rimCyan * spec * 0.65;
    color += vec3(0.76, 0.88, 0.96) * fresnel * (0.18 + ridgeIce * 0.22);

    // Exponential squared fog seamlessly matched to horizon
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const ICE_FLOOR_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const ICE_FLOOR_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform vec3 uSunDirection;
  uniform float uTime;

  varying vec3 vWorldPos;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 p = vWorldPos.xz * 0.16;
    float n1 = noise(p);
    float n2 = noise(p * 3.2 + vec2(4.1, 1.7));
    float crack = 1.0 - smoothstep(0.0, 0.06, abs(n1 - 0.5) + abs(n2 - 0.5) * 0.35);

    vec3 normal = normalize(vec3((n2 - 0.5) * 0.08, 1.0, (n1 - 0.5) * 0.08));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunDirection);

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 64.0);

    vec3 deepIce = vec3(0.24, 0.32, 0.39);
    vec3 skyReflect = vec3(0.70, 0.78, 0.85);
    vec3 col = mix(deepIce, skyReflect, clamp(fresnel * 0.85 + 0.18, 0.0, 1.0));

    // Subtle frosted ice veins / cracks
    col += vec3(0.78, 0.89, 0.96) * crack * 0.18;
    col += vec3(0.95, 0.98, 1.0) * spec * 0.55;

    // Gentle snow drift patches
    float snowPatch = smoothstep(0.55, 0.82, n1 * 0.7 + n2 * 0.3);
    col = mix(col, vec3(0.78, 0.85, 0.90), snowPatch * 0.35);

    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const SANCTUARY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SANCTUARY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDirection;
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  void main() {
    // Faceted crystalline normals
    vec3 fdx = dFdx(vWorldPos);
    vec3 fdy = dFdy(vWorldPos);
    vec3 normal = normalize(cross(fdx, fdy));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunDirection);

    float ndl = max(dot(normal, sunDir), 0.0);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.4);

    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 72.0);

    // Subtle glowing sanctuary interior core rising from the base
    float corePulse = 0.85 + 0.15 * sin(uTime * 1.4);
    float innerGlow = smoothstep(2.4, -0.3, vLocalPos.y) * 0.48 * corePulse;

    vec3 glassBase = vec3(0.46, 0.57, 0.66);
    vec3 frostTint = vec3(0.84, 0.93, 0.99);
    vec3 warmCore  = vec3(0.86, 0.95, 1.0);

    vec3 col = mix(glassBase, frostTint, ndl * 0.55 + fresnel * 0.6);
    col += warmCore * innerGlow;
    col += vec3(0.96, 0.99, 1.0) * spec * 0.85;
    col += vec3(0.85, 0.95, 1.0) * fresnel * 0.45;

    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    float alpha = clamp(0.68 + fresnel * 0.28 + spec * 0.2, 0.62, 0.96);
    gl_FragColor = vec4(col, alpha);
  }
`;

export const MONOLITH_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const MONOLITH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uFrostDensity;
  uniform float uIorRim;
  uniform float uHover;
  uniform float uSelected;
  uniform vec3 uAccent;
  uniform vec3 uSunDirection;
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormal;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    // Sharp faceted normals for cut-crystal look
    vec3 fdx = dFdx(vWorldPos);
    vec3 fdy = dFdy(vWorldPos);
    vec3 normal = normalize(cross(fdx, fdy));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunDirection);

    float ndv = max(dot(normal, viewDir), 0.0);
    float ndl = max(dot(normal, sunDir), 0.0);

    // Animated 3D frost veins & internal crystalline refraction pattern
    vec3 samplePos = vLocalPos * (2.6 + uFrostDensity * 2.4) + vec3(0.0, uTime * 0.12, uTime * 0.07);
    float f1 = noise3(samplePos);
    float f2 = noise3(samplePos * 2.3 - vec3(uTime * 0.08));
    float veins = 1.0 - smoothstep(0.0, 0.14, abs(f1 - 0.5) * 1.4 + abs(f2 - 0.5) * 0.4);
    float frost = clamp((f1 * 0.65 + f2 * 0.35) * uFrostDensity + veins * 0.45 * uFrostDensity, 0.0, 1.0);

    // Physically inspired Fresnel + chromatic ice-dispersion
    float fresnelPower = clamp(3.6 - uIorRim * 0.85, 1.2, 3.8);
    float fresnel = pow(1.0 - ndv, fresnelPower);

    // Subtle RGB dispersion along grazing angles
    vec3 dispColor = vec3(
      pow(1.0 - ndv, fresnelPower * 0.88),
      pow(1.0 - ndv, fresnelPower * 1.0),
      pow(1.0 - ndv, fresnelPower * 1.15)
    );
    vec3 dispersion = dispColor * vec3(0.84, 0.94, 1.0) * (0.45 * uIorRim);

    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 86.0);

    vec3 deepCrystal = vec3(0.14, 0.22, 0.30);
    vec3 litCrystal  = vec3(0.56, 0.69, 0.80);
    vec3 frostWhite  = vec3(0.90, 0.96, 1.0);

    vec3 col = mix(deepCrystal, litCrystal, ndl * 0.72 + 0.18);
    col = mix(col, frostWhite, frost * 0.68);
    col += dispersion;
    col += uAccent * veins * 0.32 * (0.4 + uFrostDensity);
    col += vec3(0.97, 0.99, 1.0) * spec * 1.15;

    // Hover & selected inspection rim boost
    float highlight = max(uHover * 0.65, uSelected * 0.85);
    col += vec3(0.86, 0.96, 1.0) * fresnel * (0.35 + highlight * 0.75);

    // Exponential fog
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor * (1.0 - uSelected * 0.45), 0.0, 1.0));

    float alpha = clamp(0.72 + frost * 0.18 + fresnel * 0.24, 0.68, 0.97);
    gl_FragColor = vec4(col, alpha);
  }
`;

export const SNOW_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform vec3 uCameraPos;

  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Continuous wind drift & gentle fall wrapped around a volume following the camera
    float speed = 0.55 + aScale * 0.35;
    pos.y = mod(pos.y - uTime * speed - uCameraPos.y + 12.0, 24.0) - 12.0 + uCameraPos.y;
    pos.x = mod(pos.x + sin(uTime * 0.35 + aPhase) * 1.2 + uTime * 0.4 - uCameraPos.x + 28.0, 56.0) - 28.0 + uCameraPos.x;
    pos.z = mod(pos.z - uCameraPos.z + 32.0, 64.0) - 32.0 + uCameraPos.z;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = -mvPosition.z;

    gl_PointSize = clamp(aScale * (26.0 / max(dist, 1.0)), 1.2, 7.5);
    vAlpha = smoothstep(42.0, 6.0, dist) * smoothstep(0.8, 3.5, dist) * (0.38 + 0.32 * sin(uTime * 1.2 + aPhase));

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const SNOW_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 1.8);
    gl_FragColor = vec4(0.92, 0.96, 1.0, soft * vAlpha);
  }
`;

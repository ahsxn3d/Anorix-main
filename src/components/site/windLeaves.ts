/**
 * Atmosphere painter v5:
 * - Clearly visible, graceful flowing silky wind streams sweeping across the dark sky
 *   (tapered luminous ribbons + soft atmospheric mist halo + fine parallel airflow strands,
 *   gently parting and bending around the cursor).
 * - Slender, delicate, elongated botanical willow/olive leaves (high ~3.4:1 aspect ratio,
 *   pointed tips, curved Bezier silhouette, translucent frosted fill, thin 0.8px rim highlight,
 *   subtle central vein) riding smoothly along the wind currents with real 3D pitch/yaw/roll
 *   flutter & gentle aerodynamic lift — NEVER chunky bricks or stiff sticks.
 */

type Tint = readonly [number, number, number];
const CREAM: Tint = [255, 253, 226];
const ICE: Tint = [165, 202, 255];
const CORAL: Tint = [255, 134, 108];
const TEAL: Tint = [96, 214, 190];

export interface WindPointer {
  x: number;
  y: number;
  active: number;
}

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const rgba = (c: Tint, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

interface WindRibbon {
  y: number;
  len: number;
  spd: number;
  off: number;
  amp1: number;
  amp2: number;
  freq1: number;
  freq2: number;
  ph: number;
  peakW: number;
  tint: number;
  alpha: number;
  strands: number;
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  ph: number;
  a: number;
  tint: number;
  bob: number;
}

interface SlenderLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: 0 | 1 | 2;
  len: number;   // 9..19px slender length
  ratio: number; // ~0.26..0.32 width-to-length ratio (3.2:1 to 3.8:1 slender!)
  pitch: number;
  yaw: number;
  roll: number;
  vPitch: number;
  vYaw: number;
  vRoll: number;
  flutterPhase: number;
  flutterFreq: number;
  tint: number;
  alpha: number;
  curve: number;
}

const rnd = seeded(20261224);
const TINTS: Tint[] = [CREAM, ICE, CORAL, TEAL];

// 8 unmistakable, silky flowing wind ribbons + fine parallel airflow strands
const RIBBONS: WindRibbon[] = [
  { y: 0.14, len: 0.62, spd: 0.044, off: 0.08, amp1: 0.036, amp2: 0.015, freq1: 3.0, freq2: 6.4, ph: 0.3, peakW: 3.4, tint: 0, alpha: 0.28, strands: 2 },
  { y: 0.24, len: 0.52, spd: 0.056, off: 0.42, amp1: 0.030, amp2: 0.013, freq1: 3.5, freq2: 7.2, ph: 1.4, peakW: 2.6, tint: 1, alpha: 0.24, strands: 2 },
  { y: 0.35, len: 0.68, spd: 0.038, off: 0.72, amp1: 0.042, amp2: 0.017, freq1: 2.7, freq2: 5.8, ph: 2.3, peakW: 4.0, tint: 0, alpha: 0.26, strands: 3 },
  { y: 0.47, len: 0.56, spd: 0.052, off: 0.20, amp1: 0.034, amp2: 0.014, freq1: 3.3, freq2: 6.9, ph: 3.2, peakW: 2.8, tint: 2, alpha: 0.20, strands: 2 },
  { y: 0.58, len: 0.64, spd: 0.046, off: 0.58, amp1: 0.038, amp2: 0.016, freq1: 2.9, freq2: 6.1, ph: 4.1, peakW: 3.5, tint: 1, alpha: 0.24, strands: 2 },
  { y: 0.69, len: 0.50, spd: 0.060, off: 0.86, amp1: 0.028, amp2: 0.012, freq1: 3.8, freq2: 7.6, ph: 5.0, peakW: 2.4, tint: 0, alpha: 0.26, strands: 2 },
  { y: 0.80, len: 0.66, spd: 0.040, off: 0.34, amp1: 0.035, amp2: 0.015, freq1: 3.1, freq2: 6.5, ph: 5.8, peakW: 3.2, tint: 3, alpha: 0.21, strands: 2 },
  { y: 0.90, len: 0.48, spd: 0.050, off: 0.66, amp1: 0.026, amp2: 0.011, freq1: 3.6, freq2: 7.3, ph: 0.9, peakW: 2.2, tint: 0, alpha: 0.20, strands: 1 },
];

const MOTES: Mote[] = Array.from({ length: 18 }, (_, i) => ({
  x: rnd(),
  y: 0.08 + rnd() * 0.84,
  r: 1.4 + rnd() * 3.2,
  vx: 0.016 + rnd() * 0.028,
  ph: rnd() * 6.283,
  a: 0.08 + rnd() * 0.14,
  tint: i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
  bob: 0.008 + rnd() * 0.016,
}));

// 14 slender, delicate botanical leaves (9px..19px long, 3.2:1..3.8:1 slender willow profile)
const LEAVES: SlenderLeaf[] = [
  [0, 0], [0, 1], [0, 3], [0, 0],
  [1, 0], [1, 1], [1, 2], [1, 3], [1, 0],
  [2, 0], [2, 1], [2, 2], [2, 0], [2, 3],
].map(([d, ti]) => ({
  x: rnd(),
  y: 0.10 + rnd() * 0.78,
  vx: (d === 0 ? 0.018 : d === 1 ? 0.028 : 0.040) + rnd() * 0.010,
  vy: (rnd() - 0.5) * 0.005,
  depth: d as 0 | 1 | 2,
  len: d === 0 ? 9 + rnd() * 3 : d === 1 ? 12 + rnd() * 3.5 : 15 + rnd() * 4,
  ratio: 0.25 + rnd() * 0.07, // slender 3.2:1 to 4.0:1 botanical leaf!
  pitch: rnd() * 6.283,
  yaw: rnd() * 6.283,
  roll: (rnd() - 0.5) * 0.6,
  vPitch: (rnd() - 0.5) * 1.15,
  vYaw: (rnd() - 0.5) * 0.95,
  vRoll: (rnd() - 0.5) * 0.45,
  flutterPhase: rnd() * 6.283,
  flutterFreq: 1.5 + rnd() * 1.3,
  tint: ti,
  alpha: d === 0 ? 0.16 : d === 1 ? 0.21 : 0.25,
  curve: (rnd() - 0.5) * 0.34,
}));

function pointerDeflect(nx: number, ny: number, ptr?: WindPointer): { dx: number; dy: number; swirl: number } {
  if (!ptr || ptr.active <= 0.005 || ptr.x < 0 || ptr.y < 0) return { dx: 0, dy: 0, swirl: 0 };
  const rx = nx - ptr.x;
  const ry = ny - ptr.y;
  const dist2 = rx * rx + ry * ry;
  const radius = 0.22;
  const r2 = radius * radius;
  if (dist2 >= r2 || dist2 < 1e-6) return { dx: 0, dy: 0, swirl: 0 };
  const dist = Math.sqrt(dist2);
  const falloff = Math.pow(1 - dist / radius, 2) * ptr.active;
  const push = 0.055 * falloff;
  return {
    dx: (rx / dist) * push * 0.55 - (ry / dist) * push * 0.45,
    dy: (ry / dist) * push * 1.15 + (rx / dist) * push * 0.35,
    swirl: falloff,
  };
}

function windField(nx: number, ny: number, t: number): { wx: number; wy: number } {
  const w1 = Math.sin(nx * 4.0 - t * 0.72 + ny * 2.2);
  const w2 = Math.cos(nx * 7.2 - t * 1.05 - ny * 3.1);
  return {
    wx: 0.026 + 0.009 * w1,
    wy: 0.011 * w1 + 0.005 * w2,
  };
}

function drawWindRibbon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: WindRibbon,
  t: number,
  ptr?: WindPointer,
) {
  const span = 1 + s.len * 1.3;
  const head = ((t * s.spd + s.off) % span) - s.len * 0.25;
  const tail = head - s.len;
  const STEPS = 52;
  const c = TINTS[s.tint];

  // Build centerline points once
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS;
    const nx = tail + u * s.len;
    const wave =
      Math.sin(nx * s.freq1 * Math.PI - t * 0.65 + s.ph) * s.amp1 +
      Math.sin(nx * s.freq2 * Math.PI - t * 1.12 + s.ph * 1.6) * s.amp2;
    let ny = s.y + wave;
    const d = pointerDeflect(nx, ny, ptr);
    ny += d.dy;
    pts.push({ x: (nx + d.dx * 0.45) * w, y: ny * h });
  }

  // Draw continuous silky curved wind stream (linearGradient fade — zero segmented bead artifacts!)
  const p0 = pts[0];
  const pN = pts[pts.length - 1];
  const makeGrad = (alphaPeak: number) => {
    const g = ctx.createLinearGradient(p0.x, p0.y, pN.x, pN.y);
    g.addColorStop(0, rgba(c, 0));
    g.addColorStop(0.2, rgba(c, alphaPeak * 0.55));
    g.addColorStop(0.5, rgba(c, alphaPeak));
    g.addColorStop(0.8, rgba(c, alphaPeak * 0.55));
    g.addColorStop(1, rgba(c, 0));
    return g;
  };
  const strokePath = (offsetY = 0, driftPhase = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS;
      const dy = offsetY + (driftPhase ? Math.sin(u * Math.PI * 2 + driftPhase - t * 0.8) * 3.5 : 0);
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y + dy);
      else ctx.lineTo(pts[i].x, pts[i].y + dy);
    }
    ctx.stroke();
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // 1. Soft wide atmospheric mist halo
  ctx.strokeStyle = makeGrad(s.alpha * 0.24);
  ctx.lineWidth = s.peakW * 4.8;
  strokePath(0, 0);
  // 2. Primary silky luminous wind core
  ctx.strokeStyle = makeGrad(s.alpha * 0.92);
  ctx.lineWidth = s.peakW * 0.85;
  strokePath(0, 0);
  // 3. Fine parallel silky airflow filaments
  ctx.strokeStyle = makeGrad(s.alpha * 0.48);
  ctx.lineWidth = 0.9;
  for (let k = 1; k <= s.strands; k++) {
    const offsetPx = (k % 2 === 1 ? 1 : -1) * (5 + k * 5.2);
    strokePath(offsetPx, k * 0.9);
  }
  ctx.restore();
}

function drawSlenderLeaf(ctx: CanvasRenderingContext2D, lf: SlenderLeaf, w: number, h: number) {
  const px = lf.x * w;
  const py = lf.y * h;
  const L = lf.len;
  const W = L * lf.ratio;

  // 3D foreshortening from pitch & yaw, clamped gracefully so leaf never turns into a 1px line or square
  const cosP = Math.cos(lf.pitch);
  const cosY = Math.cos(lf.yaw);
  const scaleX = 0.62 + 0.38 * Math.abs(cosY);
  const scaleY = 0.38 + 0.62 * Math.abs(cosP);
  const skew = Math.sin(lf.pitch) * Math.sin(lf.yaw) * 0.24;

  // Specular glint when leaf catches overhead light
  const glint = Math.pow(Math.max(0, Math.abs(Math.sin(lf.pitch * 0.8 + lf.yaw * 0.5))), 2.2);
  const c = TINTS[lf.tint];
  const bend = lf.curve * L;

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(lf.roll);
  ctx.transform(scaleX, skew, 0, scaleY, 0, 0);

  // Slender pointed willow/olive botanical silhouette (graceful double Bezier)
  ctx.beginPath();
  ctx.moveTo(-L * 0.54, 0); // slender stem base
  ctx.bezierCurveTo(-L * 0.22, -W * 1.12 + bend * 0.25, L * 0.22, -W * 0.92 + bend * 0.55, L * 0.56, bend * 0.32);
  ctx.bezierCurveTo(L * 0.20, W * 0.86 + bend * 0.45, -L * 0.22, W * 1.05 + bend * 0.15, -L * 0.54, 0);
  ctx.closePath();

  // Translucent frosted glass gradient across the slender blade
  const grad = ctx.createLinearGradient(-L * 0.5, -W, L * 0.5, W);
  grad.addColorStop(0, rgba(c, lf.alpha * (0.58 + glint * 0.35)));
  grad.addColorStop(0.52, rgba(CREAM, lf.alpha * (0.95 + glint * 0.72)));
  grad.addColorStop(1, rgba(c, lf.alpha * 0.42));
  ctx.fillStyle = grad;
  ctx.fill();

  // Crisp delicate 0.8px rim highlight
  ctx.strokeStyle = rgba(CREAM, Math.min(0.68, lf.alpha * 1.55 + glint * 0.35));
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Delicate curved central midrib vein + tiny petiole stem
  ctx.beginPath();
  ctx.moveTo(-L * 0.66, 0.3);
  ctx.quadraticCurveTo(0, bend * 0.35, L * 0.46, bend * 0.30);
  ctx.strokeStyle = rgba(CREAM, Math.min(0.5, lf.alpha * 1.1 + glint * 0.22));
  ctx.lineWidth = 0.6;
  ctx.stroke();

  ctx.restore();
}

let lastT = 0;

export function paintWindLeaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  alpha = 1,
  pointer?: WindPointer,
) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0, alpha));
  const dt = lastT === 0 ? 0.016 : Math.min(0.05, Math.max(0.001, t - lastT));
  lastT = t;

  ctx.clearRect(0, 0, w, h);

  // 1. Subtle deep atmospheric glow pools
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g1 = ctx.createRadialGradient(w * 0.74, h * 0.22, 0, w * 0.74, h * 0.22, Math.max(w, h) * 0.48);
  g1.addColorStop(0, 'rgba(130, 175, 255, 0.055)');
  g1.addColorStop(1, 'rgba(130, 175, 255, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(w * 0.22, h * 0.76, 0, w * 0.22, h * 0.76, Math.max(w, h) * 0.42);
  g2.addColorStop(0, 'rgba(255, 118, 92, 0.040)');
  g2.addColorStop(1, 'rgba(255, 118, 92, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);

  // 2. Clearly visible silky flowing wind ribbons
  for (const s of RIBBONS) {
    drawWindRibbon(ctx, w, h, s, t, pointer);
  }
  ctx.restore();

  // 3. Soft drifting dust motes caught in the airflow
  for (const m of MOTES) {
    const nx = (m.x + t * m.vx) % 1.08 - 0.04;
    const ny = m.y + Math.sin(t * 0.55 + m.ph) * m.bob;
    const d = pointerDeflect(nx, ny, pointer);
    const px = (nx + d.dx * 0.75) * w;
    const py = (ny + d.dy * 0.75) * h;
    const pulse = 0.72 + 0.28 * Math.sin(t * 0.9 + m.ph);
    const c = TINTS[m.tint];
    const gr = ctx.createRadialGradient(px, py, 0, px, py, m.r * 2.4);
    gr.addColorStop(0, rgba(c, m.a * pulse));
    gr.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(px, py, m.r * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Slender organic 3D leaves riding smoothly along the wind currents
  for (const lf of LEAVES) {
    const depthScale = lf.depth === 0 ? 0.65 : lf.depth === 1 ? 1.0 : 1.32;
    const wf = windField(lf.x, lf.y, t);
    const flutter = Math.sin(t * lf.flutterFreq + lf.flutterPhase);
    const def = pointerDeflect(lf.x, lf.y, pointer);

    const targetVx = wf.wx * depthScale + def.dx * 0.48;
    const targetVy = wf.wy * depthScale + flutter * 0.008 + def.dy * 0.55;
    lf.vx += (targetVx - lf.vx) * Math.min(1, dt * 3.0);
    lf.vy += (targetVy - lf.vy) * Math.min(1, dt * 3.0);

    lf.x += lf.vx * dt;
    lf.y += lf.vy * dt;

    // Gentle 3D tumble + align loosely with airflow angle
    const flowAngle = Math.atan2(lf.vy, Math.max(0.008, lf.vx));
    lf.pitch += (lf.vPitch + flutter * 0.48 + def.swirl * 2.0) * dt;
    lf.yaw += (lf.vYaw + Math.cos(t * lf.flutterFreq * 0.8 + lf.flutterPhase) * 0.40 + def.swirl * 1.6) * dt;
    lf.roll += ((flowAngle + Math.sin(t * 1.1 + lf.flutterPhase) * 0.35) - lf.roll) * Math.min(1, dt * 2.4);

    if (lf.x > 1.08) {
      lf.x = -0.06;
      lf.y = 0.08 + ((lf.y + 0.37) % 0.84);
    }
    if (lf.y < -0.06) lf.y = 1.04;
    if (lf.y > 1.06) lf.y = -0.04;

    drawSlenderLeaf(ctx, lf, w, h);
  }
  ctx.restore();
}

export const drawWindLeaves = paintWindLeaves;

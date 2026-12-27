import { AI_ENGINE_CELL_RADIUS } from '../constants/ai-engine';

type Rgb = [number, number, number];

export type AiEngineCellColors = {
  green: string;
  greenLight: string;
  mint: string;
};

export type AiEngineCell = {
  resize: () => void;
  /**
   * @param time seconds since the animation started
   * @param energy 0..1 glow of the current step pulse
   * @param sincePulse seconds since the last step lit up
   */
  draw: (time: number, energy: number, sincePulse: number) => void;
};

// The cell is drawn in a square box around the inner circle of the engine.
const CORE = AI_ENGINE_CELL_RADIUS;
const TAU = Math.PI * 2;
const MEMBRANE_DOTS = 900;
const NUCLEUS_DOTS = 210;
const BUCKETS = 16;
const CELL_WIDTH = 108;
const CELL_HEIGHT = 68;
const TILT = 0.3;
const FOCAL = 700;
const CELL_X = CORE;
const CELL_Y = CORE + 96;
// How far the pulse wave travels: almost to the edge of the inner circle.
const WAVE_REACH = 204;
const COS_TILT = Math.cos(TILT);
const SIN_TILT = Math.sin(TILT);
const LIGHT = normalize([-0.42, 0.62, 0.66]);

function normalize(vector: Rgb): Rgb {
  const length = Math.hypot(...vector);
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

// The canvas normalizes any CSS color it is given to #rrggbb.
function toRgb(ctx: CanvasRenderingContext2D, color: string): Rgb {
  ctx.fillStyle = color;
  const hex = String(ctx.fillStyle).replace('#', '');
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0) as Rgb;
}

const mix = (a: Rgb, b: Rgb, k: number): Rgb => [
  Math.round(a[0] + (b[0] - a[0]) * k),
  Math.round(a[1] + (b[1] - a[1]) * k),
  Math.round(a[2] + (b[2] - a[2]) * k),
];

const rgba = (c: Rgb, alpha: number) =>
  `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;

// Evenly spread points on a unit sphere: x, y, z, longitude, latitude.
function sphere(count: number) {
  const points = new Float32Array(count * 5);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const x = Math.cos(goldenAngle * i) * r;
    const z = Math.sin(goldenAngle * i) * r;
    points.set([x, y, z, Math.atan2(z, x), Math.asin(y)], i * 5);
  }
  return points;
}

/**
 * A dotted membrane around a nucleus, drawn on canvas. It waves, its shade
 * fades on and off, and each time a step lights up it pulses and sends a
 * double ring of dots across the inner circle.
 */
export function createAiEngineCell(
  canvas: HTMLCanvasElement,
  colors: AiEngineCellColors,
  angularSpeed: number,
): AiEngineCell | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const W = angularSpeed;
  const C5 = toRgb(ctx, colors.green);
  const C3 = toRgb(ctx, colors.greenLight);
  const C1 = toRgb(ctx, colors.mint);

  // Seeded, so a given moment always looks the same.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const membrane = sphere(MEMBRANE_DOTS);
  const nucleus = sphere(NUCLEUS_DOTS);
  const phases = Float32Array.from(
    { length: MEMBRANE_DOTS + NUCLEUS_DOTS },
    () => random() * TAU,
  );
  const buckets = Array.from(
    { length: BUCKETS },
    () => new Float32Array((MEMBRANE_DOTS + NUCLEUS_DOTS) * 3),
  );
  const counts = new Int32Array(BUCKETS);
  let scale = 1;

  const push = (value: number, x: number, y: number, r: number) => {
    const b = Math.min(BUCKETS - 1, Math.floor(value * BUCKETS));
    const n = counts[b];
    buckets[b][n] = x;
    buckets[b][n + 1] = y;
    buckets[b][n + 2] = r;
    counts[b] = n + 3;
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = canvas.width / (CORE * 2);
  }

  function drawGlow(cx: number, cy: number, energy: number) {
    if (!ctx) return;
    let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, CELL_WIDTH * 1.25);
    g.addColorStop(0, rgba(C5, 0.13 + 0.2 * energy));
    g.addColorStop(1, rgba(C5, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, CELL_WIDTH * 1.25, 0, TAU);
    ctx.fill();

    // soft reflection under the cell
    ctx.save();
    ctx.translate(cx, CELL_Y + 100);
    ctx.scale(1, 0.15);
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, CELL_WIDTH * 1.25);
    g.addColorStop(0, rgba(C5, 0.22 + 0.18 * energy));
    g.addColorStop(1, rgba(C5, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, CELL_WIDTH * 1.25, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // A double ring of dots on a soft band of light, sent out on every step.
  function drawWave(cx: number, cy: number, time: number, sincePulse: number) {
    if (!ctx) return;
    const progress = sincePulse / 2.4;
    if (progress <= 0 || progress >= 1) return;

    const eased = 1 - Math.pow(1 - progress, 2.4);
    const fade = Math.pow(1 - progress, 1.4);
    const ry = SIN_TILT * 1.05;
    const R0 = CELL_WIDTH + (WAVE_REACH - CELL_WIDTH) * eased;

    ctx.strokeStyle = rgba(C3, 0.1 * fade);
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, R0 - 9, (R0 - 9) * ry, 0, 0, TAU);
    ctx.stroke();

    for (const [lag, strength] of [
      [0, 1],
      [18, 0.5],
    ]) {
      const R = R0 - lag;
      if (R < CELL_WIDTH) continue;
      const n = Math.round(R * 0.95);
      for (const front of [false, true]) {
        ctx.fillStyle = rgba(
          front ? C1 : C3,
          fade * strength * (front ? 0.85 : 0.32),
        );
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + W * time;
          const sa = Math.sin(a);
          if (sa > 0 !== front) continue;
          const x = cx + R * Math.cos(a);
          const y = cy + R * ry * sa;
          const r = front ? 1.25 : 0.85;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, TAU);
        }
        ctx.fill();
      }
    }
  }

  // Waves glide around the membrane; a light band scans upward on each pulse.
  function projectMembrane(
    cx: number,
    cy: number,
    time: number,
    energy: number,
    sincePulse: number,
  ) {
    const gain = 0.64 + 0.36 * energy + 0.05 * Math.sin(3 * W * time);
    const rotation = W * time;
    const cr = Math.cos(rotation);
    const sr = Math.sin(rotation);
    const scanCenter = -1.8 + 3.6 * (sincePulse / 1.3);
    const scanAlpha = sincePulse < 1.5 ? 1 - sincePulse / 1.5 : 0;

    for (let i = 0; i < MEMBRANE_DOTS; i++) {
      const o = i * 5;
      const ux = membrane[o];
      const uy = membrane[o + 1];
      const uz = membrane[o + 2];
      const lon = membrane[o + 3];
      const lat = membrane[o + 4];
      const d =
        1 +
        0.085 * Math.sin(3 * lon - 4 * W * time) * Math.cos(lat) +
        0.05 * Math.sin(4 * lat + 5 * W * time) +
        0.03 * energy;
      const rx = ux * cr - uz * sr;
      const rz = ux * sr + uz * cr;
      const X = CELL_WIDTH * d * rx;
      const Y = CELL_HEIGHT * d * uy;
      const Z = CELL_WIDTH * d * rz;
      const Y2 = Y * COS_TILT - Z * SIN_TILT;
      const Z2 = Y * SIN_TILT + Z * COS_TILT;
      const k = FOCAL / (FOCAL - Z2);
      const ny = uy * COS_TILT - rz * SIN_TILT;
      const nz = uy * SIN_TILT + rz * COS_TILT;
      const lit = Math.max(0, rx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      const depth = nz * 0.5 + 0.5;
      const band = scanAlpha * Math.exp(-(((lat - scanCenter) / 0.2) ** 2));
      // green light reflected up from the floor glow
      const bounce = Math.max(0, -ny) * (0.5 + 0.5 * depth);
      const value =
        (0.07 + 0.5 * lit + 0.24 * depth + 0.26 * bounce) *
          gain *
          (0.86 + 0.14 * Math.sin(4 * W * time + phases[i])) +
        0.8 * band;
      push(
        Math.min(value, 1),
        cx + X * k,
        cy - Y2 * k,
        (0.7 + 0.85 * depth) * k * (1 + 0.6 * band),
      );
    }
  }

  // The nucleus turns the other way and brightens with every pulse.
  function projectNucleus(
    cx: number,
    cy: number,
    time: number,
    energy: number,
  ) {
    const radius = CELL_WIDTH * 0.34;
    const rotation = -W * time;
    const cr = Math.cos(rotation);
    const sr = Math.sin(rotation);

    for (let j = 0; j < NUCLEUS_DOTS; j++) {
      const o = j * 5;
      const ux = nucleus[o];
      const uy = nucleus[o + 1];
      const uz = nucleus[o + 2];
      const lon = nucleus[o + 3];
      const lat = nucleus[o + 4];
      const d =
        1 + 0.12 * Math.sin(2 * lon + 3 * lat + 4 * W * time) + 0.2 * energy;
      const rx = ux * cr - uz * sr;
      const rz = ux * sr + uz * cr;
      const X = radius * d * rx;
      const Y = radius * d * uy;
      const Z = radius * d * rz;
      const Y2 = Y * COS_TILT - Z * SIN_TILT;
      const Z2 = Y * SIN_TILT + Z * COS_TILT;
      const k = FOCAL / (FOCAL - Z2);
      const ny = uy * COS_TILT - rz * SIN_TILT;
      const nz = uy * SIN_TILT + rz * COS_TILT;
      const lit = Math.max(0, rx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      const depth = nz * 0.5 + 0.5;
      const value =
        (0.2 + 0.45 * lit + 0.2 * depth) *
        (0.5 + 0.8 * energy) *
        (0.8 + 0.2 * Math.sin(7 * W * time + phases[MEMBRANE_DOTS + j]));
      push(
        Math.min(value, 1),
        cx + X * k,
        cy - Y2 * k,
        (0.65 + 0.55 * depth) * k,
      );
    }

    if (!ctx) return;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.7);
    g.addColorStop(0, rgba(C1, 0.08 + 0.26 * energy));
    g.addColorStop(0.45, rgba(C3, 0.05 + 0.1 * energy));
    g.addColorStop(1, rgba(C3, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.7, 0, TAU);
    ctx.fill();
  }

  // Dots are drawn in brightness buckets: one fill per bucket keeps it light.
  function drawDots() {
    if (!ctx) return;
    for (let b = 0; b < BUCKETS; b++) {
      const n = counts[b];
      if (!n) continue;
      const value = (b + 0.5) / BUCKETS;
      const points = buckets[b];
      const color = mix(C5, C1, Math.pow(value, 1.7));

      if (value > 0.55) {
        ctx.fillStyle = rgba(color, 0.03 + (0.08 * (value - 0.55)) / 0.45);
        ctx.beginPath();
        for (let j = 0; j < n; j += 3) {
          const r = points[j + 2] * 2.6;
          ctx.moveTo(points[j] + r, points[j + 1]);
          ctx.arc(points[j], points[j + 1], r, 0, TAU);
        }
        ctx.fill();
      }

      ctx.fillStyle = rgba(color, 0.1 + 0.9 * value);
      ctx.beginPath();
      for (let j = 0; j < n; j += 3) {
        const r = points[j + 2];
        ctx.moveTo(points[j] + r, points[j + 1]);
        ctx.arc(points[j], points[j + 1], r, 0, TAU);
      }
      ctx.fill();
    }
  }

  function draw(time: number, energy: number, sincePulse: number) {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.globalCompositeOperation = 'lighter';

    const cx = CELL_X + 3 * Math.sin(W * time);
    const cy = CELL_Y + 3 * Math.sin(2 * W * time);

    drawGlow(cx, cy, energy);
    drawWave(cx, cy, time, sincePulse);
    counts.fill(0);
    projectMembrane(cx, cy, time, energy, sincePulse);
    projectNucleus(cx, cy, time, energy);
    drawDots();

    ctx.globalCompositeOperation = 'source-over';
  }

  return { draw, resize };
}

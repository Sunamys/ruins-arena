// A small watercolour kit: ragged translucent washes, tapered brush strokes and paper grain on a 2D canvas.
export type Pt = [number, number];
export type RGB = [number, number, number];
let seed = 1;
export const reseed = (n: number) => { seed = n; };
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.9;
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const hex = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as RGB;

export interface Sheet { c: HTMLCanvasElement; g: CanvasRenderingContext2D; ox: number; oy: number; s: number }
/** A canvas whose drawing units are world units, with (ox, oy) as its origin. */
export function sheet(w: number, h: number, ox: number, oy: number, s = 2): Sheet {
  const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s);
  const g = c.getContext('2d')!; g.scale(s, s); g.translate(ox, oy); g.lineCap = 'round'; g.lineJoin = 'round'; return { c, g, ox, oy, s };
}
/** Smooth closed curve through points, as a dense polygon. */
export function smooth(p: Pt[], n = 8): Pt[] {
  const out: Pt[] = [], L = p.length;
  for (let i = 0; i < L; i++) { const a = p[(i + L - 1) % L]!, b = p[i]!, c = p[(i + 1) % L]!, d = p[(i + 2) % L]!;
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); out.push([f(0), f(1)]); } }
  return out;
}
export function path(p: Pt[]) { const q = new Path2D(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); return q; }
function ragged(p: Pt[], v: number, depth: number): Pt[] {
  for (let d = 0; d < depth; d++) { const o: Pt[] = []; for (let i = 0; i < p.length; i++) { const a = p[i]!, b = p[(i + 1) % p.length]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) * v; o.push(a, [(a[0] + b[0]) / 2 + gauss() * l, (a[1] + b[1]) / 2 + gauss() * l]); } p = o; }
  return p;
}
/** Many near-transparent ragged copies: soft bleeding edge, mottled middle. */
export function wash(g: CanvasRenderingContext2D, p: Pt[], c: RGB, strength = 0.6, layers = 14, v = 0.32) {
  const base = ragged(p, v, 2), a = 1 - (1 - strength) ** (1 / layers);
  for (let i = 0; i < layers; i++) { g.fillStyle = css(mix(c, [c[0] * 0.8, c[1] * 0.85, c[2]], rnd() * 0.35), a); g.fill(path(ragged(base, v * 1.2, 3))); }
}
export function stroke(g: CanvasRenderingContext2D, x: number, y: number, ang: number, len: number, w: number, fill: string, bend = 0) {
  const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, nx = -Math.sin(ang), ny = Math.cos(ang), mx = (x + ex) / 2 + nx * bend * len, my = (y + ey) / 2 + ny * bend * len;
  g.fillStyle = fill; g.beginPath(); g.moveTo(x - nx * w * 0.2, y - ny * w * 0.2); g.quadraticCurveTo(mx + nx * w * 0.6, my + ny * w * 0.6, ex, ey); g.quadraticCurveTo(mx - nx * w * 0.6, my - ny * w * 0.6, x + nx * w * 0.2, y + ny * w * 0.2); g.fill();
}
export const ellipse = (x: number, y: number, rx: number, ry: number, n = 10): Pt[] => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + gauss() * 0.12; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });

let grainTile: HTMLCanvasElement;
function grain() {
  if (grainTile) return grainTile; const n = 384, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!, d = g.createImageData(n, n);
  const lat = (k: number) => { const v = Array.from({ length: k * k }, rnd); return (x: number, y: number) => { const fx = x / n * k, fy = y / n * k, x0 = fx | 0, y0 = fy | 0, u = fx - x0, w = fy - y0, q = (a: number, b: number) => v[(a % k) + (b % k) * k]!; return (q(x0, y0) * (1 - u) + q(x0 + 1, y0) * u) * (1 - w) + (q(x0, y0 + 1) * (1 - u) + q(x0 + 1, y0 + 1) * u) * w; }; };
  const a = lat(6), b = lat(24), e = lat(128);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = a(x, y) * 0.35 + b(x, y) * 0.25 + e(x, y) * 0.28 + rnd() * 0.12, i = (y * n + x) * 4, k = (v - 0.5) * 2; const lit = k > 0; d.data[i] = lit ? 255 : 58; d.data[i + 1] = lit ? 249 : 50; d.data[i + 2] = lit ? 230 : 70; d.data[i + 3] = Math.min(255, Math.abs(k) * 150); }
  g.putImageData(d, 0, 0); return grainTile = c;
}
/** Pigment settling into paper: only touches what is already painted. */
export function settle(s: Sheet, amount = 0.6) {
  const g = s.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = amount; g.fillStyle = g.createPattern(grain(), 'repeat')!; g.fillRect(0, 0, s.c.width, s.c.height); g.restore();
}
/** Fill a shape with brush strokes. `flow` gives direction, `light` 0..1 picks from dark to light paint. */
export function brush(s: Sheet, area: Path2D, box: [number, number, number, number], o: { n: number; len: number; w: number; a: number; tones: RGB[]; flow: (x: number, y: number) => number; light: (x: number, y: number) => number; vary?: number }) {
  const g = s.g, todo: [number, number, number][] = [];
  for (let i = 0; i < o.n; i++) { const x = box[0] + rnd() * box[2], y = box[1] + rnd() * box[3]; if (g.isPointInPath(area, (x + s.ox) * s.s, (y + s.oy) * s.s)) todo.push([x, y, rnd()]); }
  todo.sort((a, b) => a[1] - b[1] + (a[2] - b[2]) * 40).reverse(); // lower fur first, so upper locks overlap it
  for (const [x, y] of todo) {
    const l = Math.min(0.999, Math.max(0, o.light(x, y) + gauss() * (o.vary ?? 0.16))) * (o.tones.length - 1), k = l | 0, c = mix(o.tones[k]!, o.tones[Math.min(k + 1, o.tones.length - 1)]!, l - k);
    stroke(g, x, y, o.flow(x, y) + gauss() * 0.2, o.len * (0.6 + rnd() * 0.8), o.w * (0.6 + rnd() * 0.8), css(c, o.a * (0.7 + rnd() * 0.5)), gauss() * 0.16);
  }
}

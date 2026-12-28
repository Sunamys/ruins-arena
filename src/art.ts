import { brush, css, ellipse, gauss, hex, mix, path, reseed, rnd, settle, sheet, smooth, stroke, wash, type Pt, type RGB, type Sheet } from './paint';
import { BRIDGE, H, RAMPS, W, WALLS, ZONES, ZONE_R } from './sim';
export const TEAM = ['#c8552e', '#2f7396'] as const;
const down = Math.PI / 2;
const DYE: [RGB[], RGB[]] = [['#4a1f26', '#8e3428', '#cf5f33', '#eda05a', '#fbdba0'].map(hex), ['#1b2947', '#2a5072', '#4488a3', '#8bbfc0', '#dcecd6'].map(hex)];
const HIDE = ['#2c2430', '#5a4038', '#8e6847', '#c49c69', '#f0d9a6'].map(hex), STEEL = ['#2b3040', '#55616c', '#8d9a9b', '#c9cfc0', '#f8f3da'].map(hex), STRAW = ['#4b3a34', '#8a6b40', '#c39c55', '#e8cc85', '#fdf0c4'].map(hex);


type Tones = RGB[];
export const INKS = { dye: DYE, hide: HIDE, steel: STEEL, straw: STRAW, orc: ['#26382f', '#3f5f3d', '#648548', '#93aa5c', '#cfd58c'].map(hex) as Tones, elf: ['#7a4b45', '#b97f62', '#e2b088', '#f4d2a8', '#fdebcb'].map(hex) as Tones, goblin: ['#3f6640', '#6d9a4c', '#9cc25c', '#c5dd7c', '#ecf3b4'].map(hex) as Tones, auburn: ['#38211f', '#56332a', '#784936', '#9a6446', '#bf8a63'].map(hex) as Tones, chestnut: ['#4a2b22', '#744230', '#a0653f', '#c78c57', '#e6b981'].map(hex) as Tones, hair: ['#8a7048', '#c4a560', '#e6cd88', '#f6e6b2', '#fffae0'].map(hex) as Tones, wood: ['#75604f', '#ab9070', '#d3bb93', '#eddcb8', '#fbf3dc'].map(hex) as Tones, brass: ['#5a3a2a', '#96602f', '#cc8f3c', '#ecc065', '#fdeaae'].map(hex) as Tones, bark: ['#2f3440', '#5b4e4a', '#8f7a62', '#c9b083'].map(hex) as Tones };
/** A tile of brushed paint. `along` is the stroke direction; `hem` tears the lower edge like worn cloth. */
export function cloth(tones: Tones, sd: number, along = down, hem = false): HTMLCanvasElement {
  reseed(sd); const s = sheet(128, 128, 0, 0, 2), g = s.g, all = path([[-9, -9], [137, -9], [137, 137], [-9, 137]]); g.fillStyle = css(tones[1]!); g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 9; i++) wash(g, ellipse(rnd() * 128, rnd() * 128, 30, 26), tones[1 + i % (tones.length - 1)]!, 0.4, 7, 0.4);
  brush(s, all, [-6, -16, 140, 150], { n: 1500, len: 30, w: 4.6, a: 0.5, tones, flow: () => along, light: (x, y) => (hem ? 0.72 - y / 260 : 0.5) + Math.sin(x * 0.3) * 0.13, vary: 0.2 }); settle(s, 0.5);
  if (hem) { g.globalCompositeOperation = 'destination-out'; for (let x = 0; x < 132; x += 5) { const d = 5 + rnd() * 17; g.beginPath(); g.moveTo(x - 4, 130); g.lineTo(x, 128 - d); g.lineTo(x + 4, 130); g.fill(); } g.globalCompositeOperation = 'source-over'; } return s.c;
}
/** Courses of old stone, 256 world units wide by 160 high. */
export function masonry(top: boolean): HTMLCanvasElement {
  reseed(top ? 71 : 72); const s = sheet(256, 160, 0, 0, 2), g = s.g; g.fillStyle = '#5c5a66'; g.fillRect(0, 0, 256, 160); const rows = 5, rh = 32;
  for (let r = 0; r < rows; r++) { let x = -(r % 2) * 26; while (x < 256) { const w = 40 + (rnd() * 3 | 0) * 12, l = rnd(), p: Pt[] = [[x + 2, r * rh + 2], [x + w / 2, r * rh + 1], [x + w - 2, r * rh + 2], [x + w - 2, r * rh + rh - 2], [x + w / 2, r * rh + rh - 1], [x + 2, r * rh + rh - 2]], q = path(smooth(p, 4)), c = mix(hex('#8f8a86'), hex('#e6d9b8'), l); g.fillStyle = css(c); g.fill(q); g.save(); g.clip(q); wash(g, ellipse(x + w * 0.6, r * rh + rh * 0.9, w * 0.6, 9), hex('#54566f'), 0.6, 7); wash(g, ellipse(x + w * 0.35, r * rh + 7, w * 0.45, 6), hex('#fbf1d2'), 0.6, 6); if (rnd() < 0.3) wash(g, ellipse(x + w * rnd(), r * rh + rh * rnd(), 20, 11), hex('#7d9a56'), 0.65, 7, 0.4); for (let i = 0; i < 14; i++) stroke(g, x + rnd() * w, r * rh + rnd() * rh, 0.4 + gauss() * 0.5, 13, 2.4, css(mix(c, hex('#4e4d62'), rnd() * 0.6), 0.4)); g.restore(); x += w; } }
  const n = top ? 60 : 26; for (let i = 0; i < n; i++) { const x = rnd() * 256, y = top ? rnd() * 160 : i % 2 ? rnd() * 14 : 160 - rnd() * 16; wash(g, ellipse(x, y, 17, 9), hex(i % 3 ? '#6f9150' : '#b1bd66'), 0.62, 6, 0.45); }
  if (!top) for (let i = 0; i < 190; i++) stroke(g, rnd() * 256, 162, -down + gauss() * 0.3, 14 + rnd() * 18, 4, css(mix(hex('#3d6a4c'), hex('#b9c36c'), rnd()), 0.8)); settle(s, 0.5); return s.c;
}
/** A whole tree on transparent paper, 260 by 380 units. */
export function tree(kind: number): HTMLCanvasElement {
  reseed(500 + kind * 17); const s = sheet(260, 380, 130, 376, 1.7), g = s.g, t = ([['#1f4148', '#3d6e55', '#83a257', '#e0dc86'], ['#23504f', '#4d8161', '#a0b863', '#f0e59a'], ['#4c3a3f', '#96553c', '#d18d48', '#f6d588']][kind]!).map(hex), bark = INKS.bark, tr = smooth([[-24, 4], [-11, -60], [-9, -210], [9, -210], [13, -60], [28, 4]]), tp = path(tr); g.fillStyle = css(bark[1]!); g.fill(tp); brush(s, tp, [-34, -215, 70, 222], { n: 520, len: 34, w: 5, a: 0.5, tones: bark, flow: () => down, light: x => 0.55 - x / 40 });
  const lumps: [number, number, number][] = []; for (let i = 0; i < 15; i++) lumps.push([gauss() * 58, -235 + gauss() * 62, 40 + rnd() * 22]); lumps.sort((a, b) => a[1] - b[1]).reverse();
  for (const [x, y, r] of lumps) { const o = smooth(ellipse(x, y, r, r * 0.8, 10)); g.fillStyle = css(t[0]!, 0.97); g.fill(path(o)); for (let i = 0; i < r * 7; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.82, l = Math.max(0, Math.min(0.99, 0.5 - (py - y) / r * 0.42 - (px - x) / r * 0.24 + gauss() * 0.2)) * 3, k = l | 0; stroke(g, px, py, 0.9 + gauss(), 8 + rnd() * 9, 6.5, css(mix(t[k]!, t[k + 1]!, l - k), 0.72)); } } settle(s, 0.45); return s.c;
}
export function tuft(): HTMLCanvasElement { reseed(88); const s = sheet(48, 34, 24, 33, 3); for (let i = 0; i < 34; i++) stroke(s.g, gauss() * 9, 1, -down + gauss() * 0.5, 14 + rnd() * 17, 3.6, css(mix(hex('#4d7850'), hex('#dcd98a'), rnd()), 0.95), gauss() * 0.25); return s.c; }
/** Morning sky and far woods, wrapped around the arena. */
export function sky(): HTMLCanvasElement {
  reseed(333); const s = sheet(1024, 384, 0, 0, 2), g = s.g, q = g.createLinearGradient(0, 0, 0, 384); q.addColorStop(0, '#6aa9b8'); q.addColorStop(0.45, '#b5d6c6'); q.addColorStop(0.75, '#fbe9b9'); q.addColorStop(1, '#eccf97'); g.fillStyle = q; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 34; i++) { const x = rnd() * 1024, y = 40 + rnd() * 190; for (const d of [-1024, 0, 1024]) { reseed(1000 + i); wash(g, ellipse(x + d, y, 60 + (i % 5) * 22, 13 + (i % 4) * 7), hex(i % 4 ? '#fff6de' : '#e9b99a'), 0.5, 9, 0.4); } }
  for (const [y, c, h] of [[292, '#a9c6b6', 22], [318, '#7fae99', 28], [346, '#5b9080', 30]] as const) { const o: Pt[] = []; for (let x = 0; x <= 1024; x += 16) o.push([x, y - (0.5 + 0.5 * Math.sin(x / 1024 * 6.283 * 5 + y)) * h - (x % 1024 ? rnd() : 0.5) * 11]); o.push([1024, 390], [0, 390]); g.fillStyle = c; g.fill(path(o)); } settle(s, 0.35); return s.c;
}
/** The ground of the ruin, painted once. */
export const M = 200;
export function paintGround(): Sheet {
  reseed(909); const under = sheet(W + M * 2, H + M * 2, M, M, 1.45), g = under.g, T = ['#4f7a55', '#7f9d59', '#b9bf72', '#e6d99a'].map(hex);
  g.fillStyle = '#a9b56d'; g.fillRect(-M, -M, W + M * 2, H + M * 2);
  for (let i = 0; i < 165; i++) wash(g, ellipse(rnd() * W, rnd() * H, 90 + rnd() * 190, 60 + rnd() * 120), [hex('#d9d38c'), hex('#7fa264'), hex('#c6c77c'), hex('#6b9672'), hex('#e3c98b')][i % 5]!, 0.36, 8, 0.4);
  // Worn paths tie spawns and zones together, so the ground itself shows the routes.
  const walk = (pts: Pt[], w: number) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i]!, pts[i + 1]!], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60); for (let k = 0; k <= n; k++) wash(g, ellipse(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, w, w * 0.8), hex('#e8cf9d'), 0.42, 6, 0.4); } };
  const both = (pts: Pt[], w: number) => { walk(pts, w); walk(pts.map(([x, y]) => [W - x, H - y] as Pt), w); }; both([[200, 1600], [380, 1440], [800, 1380], [1200, 1480], [1400, 1450], [1750, 1500], [2300, 1420], [2560, 1050], [2420, 900]], 62); both([[90, 1400], [230, 1100], [420, 900]], 66); both([[800, 1380], [1000, 1120], [1200, 900]], 60);
  // Old paving lies in the shade under the bridge and at the foot of each ramp.
  for (const [x, y, w, h] of [[BRIDGE.x - 10, BRIDGE.y - 26, BRIDGE.w + 20, BRIDGE.h + 52], ...RAMPS.map(r => r.axis === 'x' ? [r.up > 0 ? r.x - 90 : r.x + r.w, r.y, 90, r.h] : [r.x, r.up > 0 ? r.y - 80 : r.y + r.h, r.w, 80])] as [number, number, number, number][]) for (let py = y; py < y + h - 8; py += 34) for (let px = x - (py / 34 & 1) * 20; px < x + w - 8; px += 46) { const a = Math.max(x, px) + 2, b = Math.min(x + w, px + 44), q = path(smooth([[a, py + 2 + rnd() * 3], [b, py + 1 + rnd() * 3], [b - rnd() * 3, py + 31], [a + rnd() * 3, py + 32]], 3)); if (b - a < 10 || rnd() < 0.1) continue; g.fillStyle = css(mix(hex('#97917f'), hex('#dccfab'), rnd()), 0.78); g.fill(q); }
  for (const z of ZONES) { wash(g, ellipse(z.x, z.y, ZONE_R + 14, ZONE_R + 14, 16), hex('#efe0b8'), 0.75, 12, 0.14); for (let r = 26; r < ZONE_R; r += 30) { const n = Math.round(r / 5.4); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r, c = path(smooth([-0.4, 0.4].flatMap((d, k) => [[Math.cos(a + d * 0.82 / n * 6.283) * (r + (k ? 12 : -12)) + z.x + gauss(), Math.sin(a + d * 0.82 / n * 6.283) * (r + (k ? 12 : -12)) + z.y + gauss()], [Math.cos(a + d * 0.82 / n * 6.283) * (r + (k ? -12 : 12)) + z.x + gauss(), Math.sin(a + d * 0.82 / n * 6.283) * (r + (k ? -12 : 12)) + z.y + gauss()]] as Pt[]), 3)); g.fillStyle = css(mix(hex('#a9a28c'), hex('#e3d6b2'), rnd()), 0.72); g.fill(c); } } }
  for (let i = 0; i < 21000; i++) { const x = rnd() * W, y = rnd() * H; if (ZONES.some(z => Math.hypot(x - z.x, y - z.y) < ZONE_R)) continue; stroke(g, x, y, -down + gauss() * 0.7, 8 + rnd() * 10, 2.6, css(mix(T[rnd() * 3 | 0]!, T[3]!, rnd() * 0.5), 0.42), gauss() * 0.3); }
  for (let i = 0; i < 340; i++) { const x = rnd() * W, y = rnd() * H, c = [hex('#fff5dc'), hex('#efa389'), hex('#f3cd62'), hex('#b7a9d4')][i % 4]!; for (let j = 0; j < 5; j++) stroke(g, x, y, j * 1.26, 6, 5, css(c, 0.85)); }
  for (const w of WALLS.slice(0, -4)) wash(g, [[w.x - 12, w.y - 12], [w.x + w.w + 14, w.y - 10], [w.x + w.w + 16, w.y + w.h + 18], [w.x - 10, w.y + w.h + 16]], hex('#4c6650'), 0.55, 9, 0.08);
  settle(under, 0.42); return under;
}

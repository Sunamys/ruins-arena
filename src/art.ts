import { brush, css, ellipse, gauss, hex, mix, path, reseed, rnd, settle, sheet, smooth, stroke, wash, type Pt, type RGB, type Sheet } from './paint';
import { H, RIM, STONES, W, ZONES, ZONE_R } from './sim';
export const TEAM = ['#c8552e', '#2f7396'] as const;
const down = Math.PI / 2;
const DYE: [RGB[], RGB[]] = [['#4a1f26', '#8e3428', '#cf5f33', '#eda05a', '#fbdba0'].map(hex), ['#1b2947', '#2a5072', '#4488a3', '#8bbfc0', '#dcecd6'].map(hex)];
const HIDE = ['#2c2430', '#5a4038', '#8e6847', '#c49c69', '#f0d9a6'].map(hex), STEEL = ['#2b3040', '#55616c', '#8d9a9b', '#c9cfc0', '#f8f3da'].map(hex), STRAW = ['#4b3a34', '#8a6b40', '#c39c55', '#e8cc85', '#fdf0c4'].map(hex);


type Tones = RGB[];
export const INKS = { dye: DYE, hide: HIDE, steel: STEEL, straw: STRAW, orc: ['#26382f', '#3f5f3d', '#648548', '#93aa5c', '#cfd58c'].map(hex) as Tones, elf: ['#d0a084', '#dfb294', '#ebc4a5', '#f3d3b6', '#f9e1ca'].map(hex) as Tones, human: ['#c59a80', '#d9b397', '#e8c8ae', '#f2d9c3', '#fae8d8'].map(hex) as Tones, /** The Orc's plate, its edges, and old bone. */ night: ['#050408', '#100e14', '#1d1a23', '#322e3b', '#5f596b'].map(hex) as Tones, gold: ['#6b4210', '#a8711c', '#dba530', '#f5cf5c', '#fff3b8'].map(hex) as Tones, bone: ['#5c4a3c', '#94806a', '#c9b795', '#e8dcbc', '#fbf5e0'].map(hex) as Tones, /** Quiet cloths, with hardly any stroke in them. */ linen: ['#bdb4a6', '#cbc3b5', '#d8d1c4', '#e1dbcf', '#e8e3d9'].map(hex) as Tones, wool: ['#453a3d', '#4e4246', '#584b4f', '#625459', '#6c5e63'].map(hex) as Tones, /** Black cloth, and a bleached skull. */ jet: ['#121016', '#1e1b23', '#2a2730', '#393541', '#4d4856'].map(hex) as Tones, skull: ['#a39f98', '#d6d2ca', '#efece6', '#faf8f4', '#ffffff'].map(hex) as Tones, /** Sackcloth, and the darker rags over it. */ sack: ['#5a4a3b', '#7c6a55', '#9a866b', '#b39f82', '#cdbb9d'].map(hex) as Tones, rag: ['#39322d', '#524840', '#6b5f53', '#85786a', '#a19484'].map(hex) as Tones, silk: ['#a19cab', '#d3cdd6', '#efeae8', '#fcf8f0', '#ffffff'].map(hex) as Tones, beard: ['#151418', '#232227', '#36353b', '#54525a', '#7f7c84'].map(hex) as Tones, raven: ['#0b0a0c', '#151216', '#211d22', '#352e34', '#574c52'].map(hex) as Tones, ash: ['#e6dcc6', '#eee6d3', '#f4eede', '#f9f4e8', '#fdfaf2'].map(hex) as Tones, copper: ['#4a2a28', '#8a4a36', '#bf6f49', '#e0a072', '#f6d6ad'].map(hex) as Tones, hair: ['#8a7048', '#c4a560', '#e6cd88', '#f6e6b2', '#fffae0'].map(hex) as Tones, wood: ['#75604f', '#ab9070', '#d3bb93', '#eddcb8', '#fbf3dc'].map(hex) as Tones, /* The demons' own colors. */ boss: ['#2a0d16', '#5f1a20', '#9c2f29', '#cf5f3c', '#f2ab74'].map(hex) as Tones, brute: ['#33202a', '#63383c', '#955048', '#c07a5c', '#e6b48a'].map(hex) as Tones, warlock: ['#3d3546', '#6d5c70', '#a08a94', '#cdb8b4', '#efdfd0'].map(hex) as Tones, priest: ['#2f2238', '#58406a', '#8764a0', '#b592c4', '#e0c8de'].map(hex) as Tones, imp: ['#4a1616', '#90301f', '#cf5a2c', '#ec9348', '#fbd18a'].map(hex) as Tones, soot: ['#17121c', '#2c212c', '#4b323a', '#7a4a45', '#b98262'].map(hex) as Tones, brass: ['#5a3a2a', '#96602f', '#cc8f3c', '#ecc065', '#fdeaae'].map(hex) as Tones, bark: ['#2f3440', '#5b4e4a', '#8f7a62', '#c9b083'].map(hex) as Tones };
/** A tile of brushed paint. `along` is the stroke direction; `hem` tears the lower edge like worn cloth. */
export function cloth(tones: Tones, sd: number, along = down, hem: boolean | 'rags' = false): HTMLCanvasElement {
  reseed(sd); const s = sheet(128, 128, 0, 0, 2), g = s.g, all = path([[-9, -9], [137, -9], [137, 137], [-9, 137]]); g.fillStyle = css(tones[1]!); g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 9; i++) wash(g, ellipse(rnd() * 128, rnd() * 128, 30, 26), tones[1 + i % (tones.length - 1)]!, 0.4, 7, 0.4);
  brush(s, all, [-6, -16, 140, 150], { n: 1500, len: 30, w: 4.6, a: 0.5, tones, flow: () => along, light: (x, y) => (hem ? 0.72 - y / 260 : 0.5) + Math.sin(x * 0.3) * 0.13, vary: 0.2 }); settle(s, 0.5);
  if (hem) { g.globalCompositeOperation = 'destination-out'; const rags = hem === 'rags'; if (rags) for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(12 + i * 32 + rnd() * 10, 62 + rnd() * 34, 1.6 + rnd() * 2, 4 + rnd() * 6, gauss() * 0.4, 0, 7); g.fill(); } for (let x = 0; x < 132; x += 5) { const d = rags ? 6 + rnd() ** 2 * 46 : 5 + rnd() * 17; g.beginPath(); g.moveTo(x - 4, 130); g.lineTo(x, 128 - d); g.lineTo(x + 4, 130); g.fill(); } g.globalCompositeOperation = 'source-over'; } return s.c;
}
/** Weathered stone, 256 world units square: washes, long upright strokes, pits, cracks and lichen. */
export function rock(): HTMLCanvasElement {
  reseed(72); const s = sheet(256, 256, 0, 0, 2), g = s.g, all = path([[-9, -9], [265, -9], [265, 265], [-9, 265]]), tones = ['#6a6a78', '#989694', '#c0bbae', '#e0d8c2', '#f8f0da'].map(hex); g.fillStyle = css(tones[2]!); g.fillRect(0, 0, 256, 256);
  const around = (x: number, y: number, f: (x: number, y: number) => void) => { for (const a of [-256, 0, 256]) for (const b of [-256, 0, 256]) if (x + a > -70 && x + a < 326 && y + b > -70 && y + b < 326) f(x + a, y + b); };
  for (let i = 0; i < 34; i++) { const c = tones[[1, 3, 2, 4, 1][i % 5]!]!, r = 26 + rnd() * 34; around(rnd() * 256, rnd() * 256, (x, y) => wash(g, ellipse(x, y, r * 0.75, r), c, 0.4, 7, 0.42)); }
  brush(s, all, [-10, -10, 276, 286], { n: 2600, len: 30, w: 6, a: 0.42, tones, flow: x => down + Math.sin(x * 0.06) * 0.3, light: (x, y) => 0.55 + Math.sin(x * 0.0736) * 0.16 + Math.sin(y * 0.049 + x * 0.0245) * 0.12, vary: 0.24 });
  for (let i = 0; i < 9; i++) { let x = rnd() * 256, y = rnd() * 200, a = down + gauss() * 0.4; for (let k = 0; k < 6; k++) { stroke(g, x, y, a, 17, 3.4, css(tones[0]!, 0.5)); x += Math.cos(a) * 14; y += Math.sin(a) * 14; a += gauss() * 0.4; } }
  for (let i = 0; i < 60; i++) wash(g, ellipse(rnd() * 256, rnd() * 256, 1 + rnd() ** 3 * 3.5, 1.4 + rnd() ** 3 * 5), tones[rnd() * 2 | 0]!, 0.3, 3, 0.45);
  for (let i = 0; i < 46; i++) { const c = hex(['#c9b45c', '#8fa468', '#e9dfb4', '#7e9561'][i % 4]!), r = 4 + rnd() * 11; around(rnd() * 256, rnd() * 256, (x, y) => wash(g, ellipse(x, y, r, r * 0.8), c, 0.5, 5, 0.5)); } settle(s, 0.5); return s.c;
}
/** Close-cropped downland turf for the bank and the barrows, 256 units square. */
export function turf(): HTMLCanvasElement {
  reseed(74); const s = sheet(256, 256, 0, 0, 2), g = s.g, t = ['#4f7a55', '#7f9d59', '#b9bf72', '#e6d99a'].map(hex); g.fillStyle = '#9fb067'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 24; i++) wash(g, ellipse(rnd() * 256, rnd() * 256, 40, 30), t[i % 4]!, 0.3, 6, 0.4); for (let i = 0; i < 1500; i++) stroke(g, rnd() * 256, rnd() * 262, -down + gauss() * 0.6, 9 + rnd() * 11, 3, css(mix(t[rnd() * 3 | 0]!, t[3]!, rnd() * 0.5), 0.5), gauss() * 0.3); settle(s, 0.45); return s.c;
}
/** A whole tree on transparent paper, 260 by 380 units. */
export function tree(kind: number): HTMLCanvasElement {
  reseed(500 + kind * 17); const s = sheet(260, 380, 130, 376, 1.7), g = s.g, t = ([['#1f4148', '#3d6e55', '#83a257', '#e0dc86'], ['#23504f', '#4d8161', '#a0b863', '#f0e59a'], ['#4c3a3f', '#96553c', '#d18d48', '#f6d588']][kind]!).map(hex), bark = INKS.bark, tr = smooth([[-24, 4], [-11, -60], [-9, -210], [9, -210], [13, -60], [28, 4]]), tp = path(tr); g.fillStyle = css(bark[1]!); g.fill(tp); brush(s, tp, [-34, -215, 70, 222], { n: 520, len: 34, w: 5, a: 0.5, tones: bark, flow: () => down, light: x => 0.55 - x / 40 });
  const lumps: [number, number, number][] = []; for (let i = 0; i < 15; i++) lumps.push([gauss() * 58, -235 + gauss() * 62, 40 + rnd() * 22]); lumps.sort((a, b) => a[1] - b[1]).reverse();
  for (const [x, y, r] of lumps) { const o = smooth(ellipse(x, y, r, r * 0.8, 10)); g.fillStyle = css(t[0]!, 0.97); g.fill(path(o)); for (let i = 0; i < r * 7; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.82, l = Math.max(0, Math.min(0.99, 0.5 - (py - y) / r * 0.42 - (px - x) / r * 0.24 + gauss() * 0.2)) * 3, k = l | 0; stroke(g, px, py, 0.9 + gauss(), 8 + rnd() * 9, 6.5, css(mix(t[k]!, t[k + 1]!, l - k), 0.72)); } } settle(s, 0.45); return s.c;
}
export function tuft(): HTMLCanvasElement { reseed(88); const s = sheet(48, 34, 24, 33, 3); for (let i = 0; i < 34; i++) stroke(s.g, gauss() * 9, 1, -down + gauss() * 0.5, 14 + rnd() * 17, 3.6, css(mix(hex('#4d7850'), hex('#dcd98a'), rnd()), 0.95), gauss() * 0.25); return s.c; }
/** The sky straight overhead: a disc that meets the top of `sky` in the same blue. */
export function zenith(): HTMLCanvasElement {
  reseed(334); const s = sheet(1024, 1024, 512, 512, 1), g = s.g; g.fillStyle = '#6aa9b8'; g.fillRect(-512, -512, 1024, 1024);
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 360; wash(g, ellipse(Math.cos(a) * r, Math.sin(a) * r, 40 + rnd() * 70, 14 + rnd() * 24), hex(['#5b9db1', '#7fb8c0', '#fff6de', '#5b9db1', '#93c4c6'][i % 5]!), i % 5 === 2 ? 0.34 : 0.4, 8, 0.42); } settle(s, 0.35); return s.c;
}
/** Morning sky and far woods, wrapped around the arena. */
export function sky(): HTMLCanvasElement {
  reseed(333); const s = sheet(1024, 384, 0, 0, 2), g = s.g, q = g.createLinearGradient(0, 0, 0, 384); q.addColorStop(0, '#6aa9b8'); q.addColorStop(0.45, '#b5d6c6'); q.addColorStop(0.75, '#fbe9b9'); q.addColorStop(1, '#eccf97'); g.fillStyle = q; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 34; i++) { const x = rnd() * 1024, y = 40 + rnd() * 190; for (const d of [-1024, 0, 1024]) { reseed(1000 + i); wash(g, ellipse(x + d, y, 60 + (i % 5) * 22, 13 + (i % 4) * 7), hex(i % 4 ? '#fff6de' : '#e9b99a'), 0.5, 9, 0.4); } }
  for (const [y, c, h] of [[292, '#a9c6b6', 22], [318, '#7fae99', 28], [346, '#5b9080', 30]] as const) { const o: Pt[] = []; for (let x = 0; x <= 1024; x += 16) o.push([x, y - (0.5 + 0.5 * Math.sin(x / 1024 * 6.283 * 5 + y)) * h - (x % 1024 ? rnd() : 0.5) * 11]); o.push([1024, 390], [0, 390]); g.fillStyle = c; g.fill(path(o)); } settle(s, 0.35); return s.c;
}
/** The downland inside the bank, painted once. */
export const M = 200;
export function paintGround(): Sheet {
  reseed(909); const under = sheet(W + M * 2, H + M * 2, M, M, 1.35), g = under.g, T = ['#4f7a55', '#7f9d59', '#b9bf72', '#e6d99a'].map(hex);
  g.fillStyle = '#a9b56d'; g.fillRect(-M, -M, W + M * 2, H + M * 2);
  for (let i = 0; i < 165; i++) wash(g, ellipse(rnd() * W, rnd() * H, 90 + rnd() * 190, 60 + rnd() * 120), [hex('#d9d38c'), hex('#7fa264'), hex('#c6c77c'), hex('#6b9672'), hex('#e3c98b')][i % 5]!, 0.36, 8, 0.4);
  const X = W / 2, Y = H / 2, chalk = hex('#efe6c8'), at = (deg: number, r: number): Pt => [X + Math.sin(deg * Math.PI / 180) * r, Y - Math.cos(deg * Math.PI / 180) * r];
  // The Avenue comes in from the Heel Stone between two low banks.
  for (const d of [-1, 1]) for (let r = 850; r < 1400; r += 34) { wash(g, ellipse(X + d * 172, Y - r, 20, 30), hex('#5f8558'), 0.4, 6, 0.35); wash(g, ellipse(X + d * 148, Y - r, 14, 28), hex('#dcd592'), 0.42, 6, 0.35); }
  // Worn paths show the routes: around the circle, up the Avenue, and from each start to the zones.
  const walk = (pts: Pt[], w: number) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i]!, pts[i + 1]!], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60); for (let k = 0; k <= n; k++) wash(g, ellipse(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, w, w * 0.8), hex('#e8cf9d'), 0.38, 6, 0.4); } };
  walk(Array.from({ length: 31 }, (_, i) => at(i * 12, 930)), 46); walk([at(0, 1300), at(0, 780), at(0, 200)], 58); for (const d of [-1, 1]) { walk([at(d * 63, 1080), at(d * 60, 930), at(d * 60, 700), at(d * 40, 360), at(0, 60)], 54); walk([at(d * 139, 980), at(d * 156, 760), at(d * 160, 520)], 48); }
  // The Aubrey Holes: a ring of 56 chalk marks just inside the bank.
  for (let i = 0; i < 56; i++) { const [x, y] = at((i + 0.5) * 360 / 56, 1165); wash(g, ellipse(x, y, 17, 17), chalk, 0.85, 8, 0.16); wash(g, ellipse(x + 3, y + 3, 9, 9), hex('#c9c3a4'), 0.4, 5, 0.3); }
  // Each zone is a patch worn down to the chalk.
  for (const z of ZONES) { wash(g, ellipse(z.x, z.y, ZONE_R + 12, ZONE_R + 12, 16), hex('#eadcae'), 0.72, 12, 0.14); for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * ZONE_R * 0.85; wash(g, ellipse(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, 14 + rnd() * 20, 10 + rnd() * 14), i % 3 ? chalk : hex('#c9bd8a'), 0.45, 6, 0.4); } }
  for (let i = 0; i < 21000; i++) { const x = rnd() * W, y = rnd() * H; if (ZONES.some(z => Math.hypot(x - z.x, y - z.y) < ZONE_R)) continue; stroke(g, x, y, -down + gauss() * 0.7, 8 + rnd() * 10, 2.6, css(mix(T[rnd() * 3 | 0]!, T[3]!, rnd() * 0.5), 0.42), gauss() * 0.3); }
  for (let i = 0; i < 340; i++) { const x = rnd() * W, y = rnd() * H, c = [hex('#fff5dc'), hex('#efa389'), hex('#f3cd62'), hex('#b7a9d4')][i % 4]!; for (let j = 0; j < 5; j++) stroke(g, x, y, j * 1.26, 6, 5, css(c, 0.85)); }
  // Bare trodden earth and shade at the foot of every stone.
  for (const q of STONES) { if (q.lo) continue; const c = Math.cos(q.a), n = Math.sin(q.a), foot = (m: number, dx: number, dy: number): Pt[] => [[-1, -1], [0, -1.12], [1, -1], [1.08, 0], [1, 1], [0, 1.12], [-1, 1], [-1.08, 0]].map(([a, b]) => { const u = a! * (q.w / 2 + m), v = b! * (q.d / 2 + m); return [q.x + u * c - v * n + dx, q.y + u * n + v * c + dy]; }); wash(g, foot(26, 0, 0), hex('#cdb98a'), 0.5, 8, 0.16); wash(g, foot(12, 6, 6), hex('#4c6650'), 0.55, 9, 0.1); }
  settle(under, 0.42); return under;
}

import { brush, css, ellipse, gauss, hex, mix, path, reseed, rnd, settle, sheet, smooth, stroke, wash, type Pt, type RGB, type Sheet } from './paint';
import { H, W, WALLS, ZONES, ZONE_R, type Cls } from './sim';
export const TEAM = ['#c8552e', '#2f7396'] as const;
const down = Math.PI / 2;
const DYE: [RGB[], RGB[]] = [['#4a1f26', '#8e3428', '#cf5f33', '#eda05a', '#fbdba0'].map(hex), ['#1b2947', '#2a5072', '#4488a3', '#8bbfc0', '#dcecd6'].map(hex)];
const HIDE = ['#2c2430', '#5a4038', '#8e6847', '#c49c69', '#f0d9a6'].map(hex), STEEL = ['#2b3040', '#55616c', '#8d9a9b', '#c9cfc0', '#f8f3da'].map(hex), STRAW = ['#4b3a34', '#8a6b40', '#c39c55', '#e8cc85', '#fdf0c4'].map(hex);

export interface Look { body: Sheet; head: Sheet; gun: Sheet; hand: Sheet }
/** Seen from above, facing right. */
export function paintUnit(cls: Cls, team: 0 | 1): Look {
  reseed(31 + team * 7 + cls.length * 13); const dye = DYE[team], body = sheet(150, 150, 82, 75, 3), g = body.g, wide = cls === 'warden' ? 1.18 : cls === 'weaver' ? 1.02 : 0.94;
  const o = smooth([[16, -14 * wide], [8, -30 * wide], [-10, -33 * wide], [-30, -25 * wide], [cls === 'stalker' ? -54 : -44, -9], [cls === 'stalker' ? -50 : -47, 8], [-31, 25 * wide], [-10, 33 * wide], [8, 30 * wide], [16, 14 * wide]]), p = path(o);
  g.fillStyle = css(dye[1]!); g.fill(p); g.save(); g.clip(p); wash(g, ellipse(-26, 20, 34, 22), hex('#33284c'), 0.6, 10); wash(g, ellipse(-14, -22, 28, 12), dye[3]!, 0.6, 10); g.restore();
  const flow = (x: number, y: number) => Math.atan2(y * 0.55, x - 24), light = (x: number, y: number) => 0.52 - y / 90 + Math.sin(Math.atan2(y, x - 20) * 15) * 0.17;
  for (const [x, y] of o) if (x < -4) stroke(g, x * 0.92, y * 0.92, flow(x, y), 9 + rnd() * 9, 6, css(dye[y > 0 ? 0 : 2]!, 0.8), 0.1);
  brush(body, p, [-56, -42, 76, 84], { n: 900, len: 24, w: 4.4, a: 0.5, tones: dye, flow, light }); brush(body, p, [-56, -42, 76, 84], { n: 260, len: 17, w: 1.8, a: 0.7, tones: dye.slice(1), flow, light, vary: 0.25 });
  const pad = (y: number, r: number, tones: RGB[]) => { const q = smooth(ellipse(-2, y, r * 1.05, r * 0.8, 9)), z = path(q); g.fillStyle = css(tones[1]!); g.fill(z); brush(body, z, [-24, y - 20, 44, 40], { n: 260, len: 9, w: 3.6, a: 0.6, tones, flow: () => 0.3, light: (x, v) => 0.55 - (v - y) / 26 - x / 60 }); };
  if (cls === 'warden') { pad(-31, 18, STEEL); pad(31, 18, STEEL); for (const y of [-31, 31]) stroke(g, -14, y, 0, 27, 4, css(STRAW[3]!, 0.8)); }
  else if (cls === 'stalker') { pad(-24, 10, HIDE); for (let i = 0; i < 6; i++) stroke(g, -14 - i * 2, 20 - i, 2.6 + i * 0.09, 30, 5, css(mix(HIDE[1]!, HIDE[4]!, rnd()), 0.9), 0.1); }
  else { for (let i = 0; i < 40; i++) stroke(g, -24 + gauss() * 5, gauss() * 18, Math.PI + gauss() * 0.3, 18, 3, css(STRAW[3]!, 0.45)); }
  settle(body, 0.5);
  const head = sheet(90, 90, 45, 45, 3), h = head.g, blob = (pts: Pt[], tones: RGB[], n: number, len: number, fl: (x: number, y: number) => number, li: (x: number, y: number) => number) => { const s = smooth(pts), z = path(s); h.fillStyle = css(tones[1]!); h.fill(z); brush(head, z, [-40, -40, 80, 80], { n, len, w: 3.2, a: 0.6, tones, flow: fl, light: li }); };
  if (cls === 'warden') { // horned helm
    for (const d of [-1, 1]) for (let i = 0; i < 26; i++) { const t = i / 26, a = d * (1.7 - t * 1.05), r = 13 + t * 21; h.fillStyle = css(mix(STRAW[1]!, STRAW[4]!, 0.25 + t * 0.6 - (d > 0 ? 0.15 : 0)), 0.95); h.beginPath(); h.arc(Math.cos(a) * r * 0.95 + t * 5, Math.sin(a) * r, 5.4 * (1 - t) + 1, 0, 7); h.fill(); }
    blob(ellipse(1, 0, 15, 14, 9), STEEL, 520, 9, (x, y) => Math.atan2(y, x - 14), (x, y) => 0.56 - y / 30 - x / 70); stroke(h, -13, 0, 0, 28, 6, css(STRAW[2]!, 0.9)); stroke(h, 12, -7, down, 14, 4, css(hex('#1d1a28'), 0.95)); }
  else if (cls === 'stalker') { // fox-eared hood
    for (const d of [-1, 1]) { h.fillStyle = css(dye[1]!); h.fill(path([[-9, 6 * d], [-15, 20 * d], [3, 13 * d]])); stroke(h, -5, 9 * d, Math.PI - 0.7 * -d, 12, 6, css(HIDE[4]!, 0.8)); }
    blob([[18, 0], [10, -11], [-4, -14], [-17, -8], [-25, 0], [-17, 8], [-4, 14], [10, 11]], dye, 560, 11, (x, y) => Math.PI + Math.atan2(-y, 40), (x, y) => 0.5 - y / 30); wash(h, ellipse(12, 0, 5, 8), hex('#1c1826'), 0.9, 8, 0.15); for (const d of [-1, 1]) { h.fillStyle = '#ffe39a'; h.beginPath(); h.arc(13.5, d * 3.4, 1.3, 0, 7); h.fill(); } }
  else { // broad straw hat with a ribbon and a sprig
    blob(ellipse(0, 0, 26, 25, 12), STRAW, 1100, 11, (x, y) => Math.atan2(y, x), (x, y) => 0.6 - y / 60 - x / 90); h.save(); h.lineWidth = 5; h.strokeStyle = css(dye[2]!, 0.95); h.beginPath(); h.arc(0, 0, 12, 0, 7); h.stroke(); h.restore(); blob(ellipse(0, 0, 10, 10, 8), STRAW, 200, 7, (x, y) => Math.atan2(y, x) + 1.2, (x, y) => 0.72 - y / 22); for (let i = 0; i < 9; i++) stroke(h, -8, 9, 2.2 + gauss() * 0.7, 15, 4, css(mix(hex('#4f7a43'), hex('#c3d072'), rnd()), 0.95)); }
  settle(head, 0.45);
  const gun = sheet(90, 34, 20, 17, 3), q = gun.g, bar = (x: number, y: number, w: number, t: number, tones: RGB[]) => { const z = path(smooth([[x, y - t], [x + w / 2, y - t * 0.92], [x + w, y - t], [x + w, y + t], [x + w / 2, y + t * 0.92], [x, y + t]], 4)); q.fillStyle = css(tones[1]!); q.fill(z); brush(gun, z, [x - 2, y - t, w + 4, t * 2], { n: w * 6, len: 12, w: 2.2, a: 0.6, tones, flow: () => 0, light: (_x, v) => 0.6 - (v - y) / (t * 2.4) }); };
  if (cls === 'warden') { bar(-14, 0, 24, 5, HIDE); bar(8, 0, 30, 5.6, STEEL); bar(34, 0, 9, 8, STRAW); } else if (cls === 'stalker') { bar(-15, 0, 25, 4, HIDE); bar(8, 0, 52, 2.6, STEEL); bar(4, -5, 17, 2.4, STRAW); } else { bar(-12, 0, 40, 3, HIDE); const z = path(smooth(ellipse(34, 0, 9, 8, 8))); q.fillStyle = css(dye[2]!); q.fill(z); wash(q, ellipse(32, -2, 6, 4), hex('#fff6d8'), 0.85, 7); stroke(q, 24, -4, -0.6, 16, 4, css(STRAW[2]!)); stroke(q, 24, 4, 0.6, 16, 4, css(STRAW[2]!)); }
  settle(gun, 0.4);
  const hand = sheet(24, 24, 12, 12, 3); { const z = path(smooth(ellipse(0, 0, 7.5, 6.8, 7))), t = cls === 'warden' ? STEEL : HIDE; hand.g.fillStyle = css(t[1]!); hand.g.fill(z); brush(hand, z, [-8, -8, 16, 16], { n: 70, len: 6, w: 2.6, a: 0.6, tones: t, flow: () => 0.4, light: (_x, y) => 0.6 - y / 14 }); }
  return { body, head, gun, hand };
}

/** The whole ruin, painted once: `under` below the fighters, `over` for tree crowns above them. */
export function paintMap(): { under: Sheet; over: Sheet } {
  reseed(909); const M = 200, under = sheet(W + M * 2, H + M * 2, M, M, 1.15), g = under.g, T = ['#4f7a55', '#7f9d59', '#b9bf72', '#e6d99a'].map(hex);
  g.fillStyle = '#a9b56d'; g.fillRect(-M, -M, W + M * 2, H + M * 2);
  for (let i = 0; i < 120; i++) wash(g, ellipse(rnd() * W, rnd() * H, 90 + rnd() * 190, 60 + rnd() * 120), [hex('#d9d38c'), hex('#7fa264'), hex('#c6c77c'), hex('#6b9672'), hex('#e3c98b')][i % 5]!, 0.36, 8, 0.4);
  // Worn paths tie spawns and zones together, so the ground itself shows the routes.
  const walk = (pts: Pt[], w: number) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i]!, pts[i + 1]!], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60); for (let k = 0; k <= n; k++) wash(g, ellipse(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, w, w * 0.8), hex('#e8cf9d'), 0.42, 6, 0.4); } };
  walk([[150, 750], [300, 1020], [740, 1100], [1200, 1110], [1600, 1180], [2050, 1050], [2250, 750]], 62); walk([[150, 750], [350, 450], [800, 380], [1200, 390], [1660, 400], [2100, 480], [2250, 750]], 62); walk([[480, 740], [900, 780], [1200, 750], [1500, 720], [1920, 760]], 66);
  for (const z of ZONES) { wash(g, ellipse(z.x, z.y, ZONE_R + 14, ZONE_R + 14, 16), hex('#efe0b8'), 0.75, 12, 0.14); for (let r = 26; r < ZONE_R; r += 30) { const n = Math.round(r / 5.4); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r, c = path(smooth([-0.4, 0.4].flatMap((d, k) => [[Math.cos(a + d * 0.82 / n * 6.283) * (r + (k ? 12 : -12)) + z.x + gauss(), Math.sin(a + d * 0.82 / n * 6.283) * (r + (k ? 12 : -12)) + z.y + gauss()], [Math.cos(a + d * 0.82 / n * 6.283) * (r + (k ? -12 : 12)) + z.x + gauss(), Math.sin(a + d * 0.82 / n * 6.283) * (r + (k ? -12 : 12)) + z.y + gauss()]] as Pt[]), 3)); g.fillStyle = css(mix(hex('#a9a28c'), hex('#e3d6b2'), rnd()), 0.72); g.fill(c); } } }
  for (let i = 0; i < 15000; i++) { const x = rnd() * W, y = rnd() * H; if (ZONES.some(z => Math.hypot(x - z.x, y - z.y) < ZONE_R)) continue; stroke(g, x, y, -down + gauss() * 0.7, 8 + rnd() * 10, 2.6, css(mix(T[rnd() * 3 | 0]!, T[3]!, rnd() * 0.5), 0.42), gauss() * 0.3); }
  for (let i = 0; i < 260; i++) { const x = rnd() * W, y = rnd() * H, c = [hex('#fff5dc'), hex('#efa389'), hex('#f3cd62'), hex('#b7a9d4')][i % 4]!; for (let j = 0; j < 5; j++) stroke(g, x, y, j * 1.26, 6, 5, css(c, 0.85)); }
  // Ruined walls: cast shadow, a lit top and a dark front face.
  const inner = WALLS.slice(0, -4);
  for (const w of inner) wash(g, [[w.x + 6, w.y + 10], [w.x + w.w + 26, w.y + 16], [w.x + w.w + 36, w.y + w.h + 38], [w.x + 24, w.y + w.h + 40]], hex('#2e4a52'), 0.5, 9, 0.05);
  for (const w of inner) { const o: Pt[] = [[w.x, w.y], [w.x + w.w / 2, w.y - 2], [w.x + w.w, w.y], [w.x + w.w + 1, w.y + w.h / 2], [w.x + w.w, w.y + w.h], [w.x + w.w / 2, w.y + w.h + 2], [w.x, w.y + w.h], [w.x - 1, w.y + w.h / 2]], p = path(o); g.fillStyle = '#6d6a6c'; g.fill(p); g.save(); g.clip(p); const face = Math.min(20, w.h * 0.36), topH = w.h - face;
    const cw = 44, ch = 28; for (let y = 0, r = 0; y < topH; y += ch, r++) for (let x = -(r % 2) * cw / 2; x < w.w; x += cw) { const l = 0.45 + rnd() * 0.5; g.fillStyle = css(mix(hex('#a39a8b'), hex('#efe4c4'), l)); g.fill(path(smooth([[w.x + x + 1.5, w.y + y + 1.5], [w.x + x + cw - 1.5, w.y + y + 1.5], [w.x + x + cw - 1.5, w.y + Math.min(topH, y + ch) - 1.5], [w.x + x + 1.5, w.y + Math.min(topH, y + ch) - 1.5]], 3))); }
    wash(g, ellipse(w.x + w.w * rnd(), w.y + topH * rnd(), w.w * 0.4 + 14, topH * 0.4 + 10), hex('#86a05c'), 0.6, 8, 0.4); g.fillStyle = 'rgba(58,58,82,.78)'; g.fillRect(w.x, w.y + topH, w.w, face); for (let x = 0; x < w.w; x += 5) stroke(g, w.x + x, w.y + topH + rnd() * 4, down, 14, 5, css(mix(hex('#4a4a62'), hex('#a3947f'), rnd()), 0.4)); g.restore(); for (let i = 0; i < (w.w + w.h) / 7; i++) stroke(g, w.x + rnd() * w.w, w.y + w.h + 5, -down + gauss() * 0.4, 13, 3.4, css(mix(T[0]!, T[2]!, rnd()), 0.85)); }
  // Thick woods around the edge.
  const crown = (s: Sheet, x: number, y: number, r: number, warm: boolean) => { const c = s.g, t = (warm ? ['#4c3a3f', '#96553c', '#d18d48', '#f3cf7d'] : ['#1f4148', '#3d6e55', '#83a257', '#dcd77f']).map(hex), o = smooth(ellipse(x, y, r, r * 0.94, 11)); c.fillStyle = css(t[0]!, 0.96); c.fill(path(o)); wash(c, o, t[1]!, 0.6, 6, 0.3); for (let i = 0; i < r * 5; i++) { const a = rnd() * 6.283, d = r * Math.sqrt(rnd()) * 1.04, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, l = Math.max(0, Math.min(0.99, 0.46 - (py - y) / r * 0.34 - (px - x) / r * 0.24 + gauss() * 0.22)) * 3, k = l | 0; stroke(c, px, py, a + gauss() * 0.7, 9 + rnd() * 9, 7, css(mix(t[k]!, t[k + 1]!, l - k), 0.68)); } };
  const over = sheet(W + M * 2, H + M * 2, M, M, 0.9), edge: [number, number, number][] = []; for (let x = -160; x < W + 170; x += 66) for (const y of [-14, H + 14]) { edge.push([x + gauss() * 14, y, 50 + rnd() * 14], [x + 30, y + (y < 0 ? -80 : 80), 66], [x, y + (y < 0 ? -160 : 160), 70]); } for (let y = 40; y < H; y += 66) for (const x of [-14, W + 14]) { edge.push([x, y + gauss() * 14, 50 + rnd() * 14], [x + (x < 0 ? -80 : 80), y + 30, 66], [x + (x < 0 ? -160 : 160), y, 70]); }
  for (const [x, y, r] of edge.sort((a, b) => a[1] - b[1])) wash(g, ellipse(x + 16, y + 20, r, r), hex('#2c4a50'), 0.45, 4, 0.2); for (const [x, y, r] of edge) crown(over, x, y, r, rnd() < 0.16);
  settle(under, 0.42); settle(over, 0.42); return { under, over };
}
export { down };

// The raid's map: a burnt pit under a red sky, in the same washes and brush strokes as the downland above.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M } from './art';
import { brush, css, ellipse, gauss, hex, mix, path, reseed, rnd, settle, sheet, stroke, wash, type Pt, type Sheet } from './paint';
import { H, RIM, STONES, W } from './sim';
import { hew, tex, toon, type World } from './world';
const down = Math.PI / 2, CHAR = ['#2a1c24', '#4d2f33', '#7a4540', '#b0705a', '#dda983'].map(hex);

/** Black basalt with a rusty bloom, 256 units square. */
function basalt(broken = 0): HTMLCanvasElement {
  reseed(81); const s = sheet(256, 256, 0, 0, 2), g = s.g, all = path([[-9, -9], [265, -9], [265, 265], [-9, 265]]), t = ['#241c28', '#443742', '#6d5a60', '#9a807c', '#cdb0a0'].map(hex); g.fillStyle = css(t[1]!); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) wash(g, ellipse(rnd() * 256, rnd() * 256, 34, 48), [t[0]!, t[2]!, hex('#7a3f3a'), t[2]!][i % 4]!, 0.4, 7, 0.42);
  brush(s, all, [-10, -10, 276, 286], { n: 2300, len: 44, w: 6, a: 0.42, tones: t, flow: () => down, light: x => 0.45 + Math.sin(x * 0.147) * 0.24, vary: 0.22 });
  for (let x = 0; x < 256; x += 42) for (let y = 0; y < 256; y += 30) stroke(g, x + gauss() * 4, y, down + gauss() * 0.08, 34, 3.6, css(t[0]!, 0.6)); // Worn by blows: cracks run through it and the fire below shows in them.
  for (let i = 0; i < broken * 5; i++) { let x = rnd() * 256, y = rnd() * 256, a = rnd() * 6.283; const pts: Pt[] = [[x, y]]; for (let k = 0; k < 6; k++) { a += gauss() * 0.7; x += Math.cos(a) * 24; y += Math.sin(a) * 24; pts.push([x, y]); } g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [['#1c1219', 9], ['#a32a1c', 4.2], ['#ff9a3c', 1.8]] as const) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], n) => n ? g.lineTo(px + ox, py + oy) : g.moveTo(px + ox, py + oy)); g.stroke(); } }
  settle(s, 0.5); return s.c;
}
/** Smoke and fire-glow over broken mountains, wrapped around the pit. */
function murk(): HTMLCanvasElement {
  reseed(433); const s = sheet(1024, 384, 0, 0, 2), g = s.g, q = g.createLinearGradient(0, 0, 0, 384); q.addColorStop(0, '#5b2a3a'); q.addColorStop(0.4, '#a4463c'); q.addColorStop(0.72, '#ea8f4f'); q.addColorStop(1, '#f6c877'); g.fillStyle = q; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 40; i++) { const x = rnd() * 1024, y = 20 + rnd() * 210; for (const d of [-1024, 0, 1024]) { reseed(2000 + i); wash(g, ellipse(x + d, y, 70 + (i % 5) * 24, 15 + (i % 4) * 8), hex(['#46202f', '#7a3338', '#f3a968', '#5b2a3a'][i % 4]!), 0.5, 9, 0.42); } }
  for (const [y, c, h, n] of [[300, '#8c4541', 74, 9], [330, '#5f2f39', 66, 13], [360, '#38202c', 44, 17]] as const) { const o: Pt[] = []; for (let x = 0; x <= 1024; x += 16) { const k = x / 1024 * n, f = Math.abs(k % 1 - 0.5) * 2; o.push([x, y - (1 - f) ** 1.3 * h * (0.55 + 0.45 * Math.sin(Math.floor(k) * 2.4 + y)) - (x % 1024 ? rnd() : 0.5) * 9]); } o.push([1024, 390], [0, 390]); g.fillStyle = c; g.fill(path(o)); }
  settle(s, 0.4); return s.c;
}
function smoke(): HTMLCanvasElement {
  reseed(434); const s = sheet(1024, 1024, 512, 512, 1), g = s.g; g.fillStyle = '#5b2a3a'; g.fillRect(-512, -512, 1024, 1024);
  for (let i = 0; i < 44; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 380; wash(g, ellipse(Math.cos(a) * r, Math.sin(a) * r, 50 + rnd() * 90, 20 + rnd() * 40), hex(['#46202f', '#7a3338', '#3a1a28', '#a4463c'][i % 4]!), 0.42, 8, 0.42); } settle(s, 0.4); return s.c;
}
/** Ash and cinders, cracks with the fire showing through, and the summoning circle in the middle. */
function paintPit(): Sheet {
  reseed(911); const u = sheet(W + M * 2, H + M * 2, M, M, 1.35), g = u.g, X = W / 2, Y = H / 2; g.fillStyle = '#7d5049'; g.fillRect(-M, -M, W + M * 2, H + M * 2);
  for (let i = 0; i < 190; i++) wash(g, ellipse(rnd() * W, rnd() * H, 90 + rnd() * 190, 60 + rnd() * 120), hex(['#95625a', '#5d3a40', '#ab7663', '#4d2f3a', '#8a4b40', '#b98a74'][i % 6]!), 0.38, 8, 0.4);
  // The way in from the bottom is trodden pale.
  for (let k = 0; k < 26; k++) wash(g, ellipse(X + gauss() * 20, Y + 1230 - k * 40, 76, 48), hex('#c9a088'), 0.32, 6, 0.4);
  for (let i = 0; i < 17000; i++) stroke(g, rnd() * W, rnd() * H, gauss() * 0.7 + (rnd() < 0.5 ? 0 : 3.1), 9 + rnd() * 14, 2.8, css(mix(CHAR[rnd() * 3 | 0]!, CHAR[4]!, rnd() * 0.5), 0.36), gauss() * 0.3);
  const crack = (x: number, y: number, a: number, w: number, n: number) => { const pts: [number, number, number][] = [[x, y, w]]; for (let i = 0; i < n; i++) { a += gauss() * 0.42; const l = 24 + rnd() * 26; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y, w * (1 - (i + 1) / n)]); if (n > 6 && rnd() < 0.24) crack(x, y, a + (rnd() < 0.5 ? -0.9 : 0.9), w * 0.6, n - i - 3); }
    g.lineCap = 'round'; for (const [c, more, al] of [['#3a1c26', 15, 0.5], ['#c2431f', 5, 0.85], ['#ffb44a', -1.5, 1]] as const) { g.strokeStyle = c; g.globalAlpha = al; for (let i = 1; i < pts.length; i++) { const q = pts[i]![2] + more; if (q < 0.6) continue; g.lineWidth = q; g.beginPath(); g.moveTo(pts[i - 1]![0], pts[i - 1]![1]); g.lineTo(pts[i]![0], pts[i]![1]); g.stroke(); } } g.globalAlpha = 1; };
  for (let i = 0; i < 22; i++) { const a = (i + 0.3 * rnd()) * 0.2856, r = 430 + (i % 3) * 230 + rnd() * 80; crack(X + Math.cos(a) * r, Y + Math.sin(a) * r, a + gauss() * 0.8, 7 + rnd() * 5, 10); }
  // The circle: two rings, a seven-pointed star and a mark at each point, in old blood with embers along the lines.
  wash(g, ellipse(X, Y, 330, 330, 20), hex('#4a2630'), 0.5, 10, 0.1); const line = (p: Pt[], shut: boolean) => { for (const [c, w, al] of [['#2b131c', 17, 0.55], ['#a32a1c', 9, 0.95], ['#f08a3c', 2.6, 0.9]] as const) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = al; g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (shut) g.closePath(); g.stroke(); } g.globalAlpha = 1; }, ring = (r: number) => Array.from({ length: 90 }, (_, i): Pt => [X + Math.cos(i * 0.0698) * (r + gauss() * 1.4), Y + Math.sin(i * 0.0698) * (r + gauss() * 1.4)]);
  line(ring(300), true); line(ring(242), true); line(Array.from({ length: 7 }, (_, i): Pt => { const a = -down + i * 3 * 6.2832 / 7; return [X + Math.cos(a) * 240, Y + Math.sin(a) * 240]; }), true);
  for (let i = 0; i < 7; i++) { const a = -down + (i + 0.5) * 6.2832 / 7, x = X + Math.cos(a) * 271, y = Y + Math.sin(a) * 271; for (let k = 0; k < 4; k++) { const b = a + k * 1.7 + i, r = 14; line([[x + Math.cos(b) * r, y + Math.sin(b) * r], [x + Math.cos(b + 2.2) * r, y + Math.sin(b + 2.2) * r]], false); } }
  for (const q of STONES) { const r = Math.hypot(q.w, q.d) / 2; wash(g, ellipse(q.x, q.y, r + 34, r + 28), hex('#3a2029'), 0.6, 9, 0.16); }
  settle(u, 0.42); return u;
}
/** The black sun's crown: loose strokes of fire flung outward from an empty middle. */
function crown(): HTMLCanvasElement {
  reseed(77); const s = sheet(512, 512, 256, 256, 1), g = s.g; for (let i = 0; i < 16; i++) { const a = rnd() * 6.283; wash(g, ellipse(Math.cos(a) * 122, Math.sin(a) * 122, 34, 34), hex(['#c2431f', '#7a2418', '#e8702c'][i % 3]!), 0.3, 6, 0.4); }
  for (let i = 0; i < 520; i++) { const a = rnd() * 6.283, r = 112 + rnd() * 16, long = rnd() < 0.12, l = long ? 60 + rnd() * 60 : 14 + rnd() * 34; stroke(g, Math.cos(a) * (r + l / 2), Math.sin(a) * (r + l / 2), a + gauss() * 0.35 + 0.3, l, long ? 5 : 7, css(hex(['#ffcf6a', '#ff9a3c', '#e2561f', '#a32a1c'][Math.min(3, rnd() * 4 | 0)]!), 0.55), gauss() * 0.25); }
  return s.c;
}
export function buildPit(scene: T.Object3D): World {
  const sod = tex(basalt()), stone = toon(sod, { vertexColors: true }), plain = toon(tex(basalt())), bone = toon(null, { color: '#e2c9a4' }), old = toon(null, { color: '#b8937a' }), coal = new T.MeshBasicMaterial({ color: '#ff8a34' }), pitch = toon(null, { color: '#2a141d' });
  const ground = paintPit(), gm = new T.Mesh(new T.PlaneGeometry(W + M * 2, H + M * 2), new T.MeshLambertMaterial({ map: tex(ground.c, false) })); gm.rotation.x = -Math.PI / 2; gm.position.set(W / 2, 0, H / 2); gm.receiveShadow = true; scene.add(gm);
  const outer = new T.Mesh(new T.CircleGeometry(5200, 40), new T.MeshLambertMaterial({ color: '#6e4340' })); outer.rotation.x = -Math.PI / 2; outer.position.set(W / 2, -3, H / 2); scene.add(outer);
  const dome = new T.Mesh(new T.CylinderGeometry(4200, 4200, 2700, 48, 1, true), new T.MeshBasicMaterial({ map: tex(murk()), side: T.BackSide, fog: false })); dome.position.set(W / 2, 1010, H / 2); scene.add(dome);
  const lid = new T.Mesh(new T.CircleGeometry(4205, 48), new T.MeshBasicMaterial({ map: tex(smoke(), false), fog: false })); lid.rotation.x = Math.PI / 2; lid.position.set(W / 2, 2355, H / 2); scene.add(lid);
  const worn = [stone, ...[1, 2].map(n => toon(tex(basalt(n)), { vertexColors: true }))], fangs = STONES.map((s, k) => { const g = hew(s, k); g.translate(-s.x, 0, -s.y); const m = new T.Mesh(g, stone); m.position.set(s.x, 0, s.y); m.castShadow = m.receiveShadow = true; scene.add(m);
    // What is left when it has come down: low broken pieces, flat enough to walk over.
    const bits = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4 + k, r = (0.18 + 0.1 * i) * 0.62 * Math.hypot(s.w, s.d), h = 11 + (i * 7 % 5) * 3, b = hew({ kind: 'basalt', x: 0, y: 0, w: 24 + (i * 13 % 7) * 4, d: 20 + (i * 5 % 6) * 4, a: i * 1.9, lo: 0, top: h, capped: false }, k + i); b.translate(Math.cos(a) * r, -3, Math.sin(a) * r); return b; }), heap = new T.Mesh(mergeGeometries(bits)!, stone); heap.position.set(s.x, 0, s.y); heap.castShadow = heap.receiveShadow = true; heap.visible = false; scene.add(heap); return { m, heap, s, jolt: 0, fall: 0, a: k * 2.1 }; });
  const piers = { hit: (k: number) => { if (fangs[k]) fangs[k]!.jolt = 1; }, set: (left: number[], dt: number) => fangs.forEach((f, k) => { const n = left[k] ?? 1; f.jolt *= Math.exp(-9 * dt); f.fall = n > 0 ? 0 : Math.min(1, f.fall + dt / 0.55); f.m.material = worn[n > 0.7 ? 0 : n > 0.35 ? 1 : 2]!; const w = f.fall * f.fall, q = f.jolt * 1.6 * Math.sin(f.jolt * 40); f.m.visible = f.fall < 1; f.heap.visible = n <= 0; f.m.position.set(f.s.x + Math.cos(f.a) * q, -f.s.top * w, f.s.y + Math.sin(f.a) * q); f.m.rotation.set(Math.sin(f.a) * 0.4 * w, 0, -Math.cos(f.a) * 0.4 * w); }) };
  // The rim is broken rock, with great ribs curving in over it.
  let sd = 9; const roll = () => (sd = (sd * 16807) % 2147483647) / 2147483647, shards: T.BufferGeometry[] = [], ribs: T.BufferGeometry[] = [];
  { const ring = [[0, 0], [8, 40], [26, 66], [60, 78], [120, 60], [230, 0]].map(([r, y]) => new T.Vector2(RIM - 6 + r!, y! - 1)), g = new T.LatheGeometry(ring, 120), p = g.attributes.position!, uv = g.attributes.uv!; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) * (1 + 0.22 * Math.sin(a * 31) + 0.14 * Math.sin(a * 53 + 1))); uv.setXY(i, uv.getX(i) * 34, uv.getY(i)); } g.computeVertexNormals(); const m = new T.Mesh(g, plain.clone()); (m.material as T.Material).side = T.DoubleSide; m.position.set(W / 2, 0, H / 2); m.receiveShadow = true; scene.add(m); }
  for (let i = 0; i < 90; i++) { const a = i * 0.0698 + roll() * 0.05, r = RIM + 40 + roll() * 130, h = 60 + roll() ** 2 * 230, g = new T.ConeGeometry(24 + roll() * 34, h, 5, 3); g.rotateZ((roll() - 0.5) * 0.5); g.rotateY(roll() * 6); g.translate(W / 2 + Math.cos(a) * r, h * 0.42, H / 2 + Math.sin(a) * r); shards.push(g); }
  for (let i = 0; i < 28; i++) { const a = (i + 0.5) * 0.2244, r = 1650 + roll() * 900, h = 260 + roll() * 420, g = new T.ConeGeometry(110 + roll() * 120, h, 6, 3); g.rotateY(roll() * 6); g.translate(W / 2 + Math.cos(a) * r, h * 0.45, H / 2 + Math.sin(a) * r); shards.push(g); }
  { const m = new T.Mesh(mergeGeometries(shards)!, plain); m.castShadow = true; scene.add(m); }
  /** A curved horn or rib: rings of shrinking size along a bend. */
  const horn = (pts: number[][], r0: number, r1: number) => { const c = new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z))), g = new T.TubeGeometry(c, 18, 1, 9), p = g.attributes.position!, q = new T.Vector3(); for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 10) / 18, o = c.getPoint(t), r = r0 + (r1 - r0) * t; q.fromBufferAttribute(p, i).sub(o).multiplyScalar(r * (1 + 0.07 * Math.sin(t * 60))).add(o); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; };
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) * 0.3927; if (Math.abs(Math.sin(a) + 1) < 0.09) continue; const at = (r: number, y: number) => [W / 2 + Math.cos(a) * r, y, H / 2 + Math.sin(a) * r]; ribs.push(horn([at(RIM + 70, 0), at(RIM + 110, 170), at(RIM + 60, 330), at(RIM - 60, 420 + (i % 3) * 30)], 26, 3)); }
  { const m = new T.Mesh(mergeGeometries(ribs)!, bone); m.castShadow = true; scene.add(m); }
  // At the far end, the skull of something bigger looks down on the circle.
  { const g = new T.Group(), add = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, s: [number, number, number] = [1, 1, 1], rx = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(...s); o.rotation.x = rx; g.add(o); }, ball = new T.SphereGeometry(1, 24, 18);
    add(ball, bone, 0, 330, 0, [190, 170, 180]); add(ball, bone, 0, 250, 90, [150, 105, 130]); add(ball, bone, 0, 180, 150, [104, 84, 96]); add(ball, pitch, 0, 215, 232, [26, 34, 24]);
    for (const d of [-1, 1]) { add(ball, bone, d * 78, 345, 128, [72, 30, 54]); add(ball, pitch, d * 78, 292, 148, [50, 42, 44]); add(ball, coal, d * 78, 288, 184, [17, 15, 12]); add(ball, old, d * 128, 220, 90, [42, 58, 62]); g.add(new T.Mesh(horn([[d * 110, 400, -10], [d * 220, 418, -30], [d * 320, 465, -34], [d * 390, 545, -24], [d * 420, 640, 0], [d * 405, 740, 40], [d * 345, 840, 90]], 66, 5), old)); for (let i = 0; i < 4; i++) add(new T.ConeGeometry(15 - i * 1.6, 74 - i * 9, 7), bone, d * (18 + i * 25), 100, 222 - i * i * 7, [1, 1, 1], Math.PI); }
    g.scale.setScalar(1.15); g.position.set(W / 2, 40, H / 2 - RIM - 280); scene.add(g); }
  // Once he is enraged a black sun hangs between the horns, and the day goes dark.
  const sun = new T.Group(), flare = new T.Mesh(new T.PlaneGeometry(1240, 1240), new T.MeshBasicMaterial({ map: tex(crown(), false), transparent: true, depthWrite: false, fog: false })), disc = new T.Mesh(new T.CircleGeometry(292, 56), new T.MeshBasicMaterial({ color: '#150a10', transparent: true, fog: false })); disc.position.z = 6; sun.add(flare, disc); sun.position.set(W / 2, 1330, H / 2 - 2900); sun.rotation.x = 0.36; sun.visible = false; scene.add(sun);
  const day = new T.Color('#ffffff'), night = new T.Color('#6d4650'), omen = (out: number, burn: number, t: number) => { sun.visible = out > 0.01; for (const o of [dome, lid]) o.material.color.copy(day).lerp(night, out * (0.6 + 0.4 * burn)); disc.material.opacity = Math.min(1, out * 1.5); flare.material.opacity = out * (0.65 + 0.35 * burn); flare.rotation.z = t * 0.05; flare.scale.setScalar(0.94 + 0.16 * burn + 0.02 * Math.sin(t * 2.3)); };
  return { stone, omen, piers, face: () => {}, wind: { aura: { value: Array.from({ length: 12 }, () => new T.Vector3()) }, time: { value: 0 } }, ground: ground.c };
}

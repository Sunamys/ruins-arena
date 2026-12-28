// The dragon that drifts over the downland: old, kindly, pearl and jade, on feathered wings. It is only for looking at: nothing in the rules knows about it. The raid's pit has none, as the owner asked. They tried a red western one here and went back to this.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cloth } from './art';
import { tex, toon } from './world';
import { H, W } from './sim';
export interface Dragon { g: T.Group; fly: (t: number) => void }
const RINGS = 58, SEG = 14, hex = (c: string) => new T.Color(c), V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const LONG = 1950, FAT = 52, SPEED = 230, WAVE = 46, SIZE = 1.75, ROUND = 3050, HIDE = ['#1d5a5c', '#3d8f86', '#7cc0a6', '#c6e6c8', '#f6f7e0'], BELLY = ['#a99a72', '#d8c998', '#f1e6c2', '#fbf6e2', '#ffffff'], WING = ['#7fae9f', '#bcd8c4', '#e8efdb', '#fbf8ea', '#ffffff'], MANE = ['#c9b27a', '#eadcae', '#fbf4d8', '#ffffff', '#ffffff'];
/** Where it is after flying `a` round the circle. The circle is wide enough that even a wingtip never comes over the arena or near anyone's camera: `tools/dragon.cjs` measures it. */
const course = (a: number) => { const r = ROUND + 90 * Math.sin(a * 0.71 + 1) + 50 * Math.sin(a * 2.3); return V(W / 2 + Math.cos(a) * r, 1330 + 110 * Math.sin(a * 1.37) + 50 * Math.sin(a * 3.1 + 2), H / 2 + Math.sin(a) * r); };
/** A curved, tapering horn, claw or whisker. */
const spike = (pts: number[][], r0: number, r1: number, n = 14) => { const c = new T.CatmullRomCurve3(pts.map(p => V(p[0]!, p[1]!, p[2]!))), g = new T.TubeGeometry(c, n, 1, 7), p = g.attributes.position!, q = V(0, 0, 0); for (let i = 0; i < p.count; i++) { const t = (i / 8 | 0) / n, o = c.getPointAt(t); q.fromBufferAttribute(p, i).sub(o).multiplyScalar(r0 + (r1 - r0) * t).add(o); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; };
/** Collects shapes and hands back one mesh per material. */
class Bag {
  private all = new Map<T.Material, T.BufferGeometry[]>();
  add(m: T.Material, g: T.BufferGeometry, x = 0, y = 0, z = 0, s: [number, number, number] = [1, 1, 1], r: [number, number, number] = [0, 0, 0]) { const o = g.index ? g.toNonIndexed() : g; o.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), V(...s))); (this.all.get(m) ?? this.all.set(m, []).get(m)!).push(o); return this; }
  into(to: T.Object3D) { for (const [m, list] of this.all) { const o = new T.Mesh(mergeGeometries(list)!, m); o.frustumCulled = false; to.add(o); } return to; }
}
/** A flat shape through points, for wing skin and feathers, with paint laid along it. */
const flat = (tri: number[][], k = 150) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tri.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(tri.flatMap(p => [p[0]! / k, p[2]! / k]), 2)); g.computeVertexNormals(); return g; };

export function buildDragon(): Dragon {
  const g = new T.Group(), paint = (t: string[], n: number, turns = 0) => { const m = tex(cloth(t.map(c => { const q = hex(c).getHex(T.SRGBColorSpace); return [q >> 16, q >> 8 & 255, q & 255]; }) as never, n)); if (turns) m.rotation = turns; return m; };
  const hide = toon(paint(HIDE, 301, Math.PI / 2), { side: T.DoubleSide }), belly = toon(paint(BELLY, 302)), skin = toon(paint(WING, 303), { side: T.DoubleSide }), horn = toon(null, { color: '#d9a93f' }), eye = new T.MeshBasicMaterial({ color: '#ffe08a' }), dark = toon(null, { color: '#1a1016' }), mane = toon(paint(MANE, 304), { side: T.DoubleSide });
  // The haze never swallows it: the owner wants to see it however far off it flies.
  for (const m of [hide, belly, skin, horn, eye, dark, mane]) m.fog = false;
  // Body: rings that follow the path, thick at the shoulders and drawn out to a long tail.
  const girth = (q: number) => FAT * (q < 0.05 ? 0.5 + q * 2 : q < 0.3 ? 0.6 + 0.4 * Math.sin((q - 0.05) / 0.25 * Math.PI / 2) : Math.pow(Math.max(0, 1 - (q - 0.3) / 0.7), 0.8)) + 1.2;
  const pos = new Float32Array(RINGS * (SEG + 1) * 3), nor = new Float32Array(pos.length), uv: number[] = [], top: number[] = [], low: number[] = []; for (let i = 0; i < RINGS; i++) for (let j = 0; j <= SEG; j++) { uv.push(i * 0.4, j / SEG * 2); if (i < RINGS - 1 && j < SEG) { const a = i * (SEG + 1) + j, b = a + SEG + 1; (j >= SEG / 2 - 2 && j < SEG / 2 + 2 ? low : top).push(a, b, a + 1, b, b + 1, a + 1); } }
  const body = new T.BufferGeometry(); body.setAttribute('position', new T.BufferAttribute(pos, 3)); body.setAttribute('normal', new T.BufferAttribute(nor, 3)); body.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); body.setIndex([...top, ...low]); body.addGroup(0, top.length, 0); body.addGroup(top.length, low.length, 1); { const o = new T.Mesh(body, [hide, belly]); o.frustumCulled = false; g.add(o); }
  // Along the back: a flowing mane of white tufts.
  const fins: { o: T.Object3D; i: number }[] = []; for (let i = 2; i < RINGS - 3; i++) { const r = girth(i / (RINGS - 1)), o = new T.Group(), b = new Bag(), l = r * (i < 16 ? 1.7 : 0.95) + 5; for (const d of [-1, 0, 1]) b.add(mane, flat([[8, r * 0.8, d * r * 0.3], [-l * 0.5, r + l * 0.62, d * r * 0.55], [-l * 1.5, r + l * 0.34, d * r * 0.7], [8, r * 0.8, d * r * 0.3], [-l * 1.5, r + l * 0.34, d * r * 0.7], [-l * 0.5, r * 0.8, d * r * 0.4]], 60)); b.into(o); g.add(o); fins.push({ o, i }); }
  // Tail: a fan of feathers.
  const tail = new T.Group(), tb = new Bag(); for (let k = -3; k <= 3; k++) { const a = k * 0.2, l = 190 - Math.abs(k) * 22, x = -Math.cos(a) * l, z = Math.sin(a) * l; tb.add(k % 2 ? hide : mane, flat([[6, 0, 0], [x * 0.6, 3, z * 0.6 - 13], [x, 0, z], [6, 0, 0], [x, 0, z], [x * 0.6, 3, z * 0.6 + 13]])); } tb.into(tail); g.add(tail);
  // Head, looking along +X.
  const head = new T.Group(), jaw = new T.Group(), hb = new Bag(), ball = new T.SphereGeometry(1, 18, 14), f = FAT / 31, b = (m: T.Material, x: number, y: number, z: number, s: [number, number, number], r: [number, number, number] = [0, 0, 0]) => hb.add(m, ball.clone(), x * f, y * f, z * f, [s[0] * f, s[1] * f, s[2] * f], r), sp = (m: T.Material, pts: number[][], r0: number, r1: number) => hb.add(m, spike(pts.map(p => p.map(v => v * f)), r0 * f, r1 * f));
  b(hide, 4, 2, 0, [30, 22, 22]); b(hide, 34, -1, 0, [32, 12, 14]); b(hide, 58, 0, 0, [12, 10, 12]); for (const d of [-1, 1]) { b(hide, 18, 14, d * 13, [16, 6, 7], [0, 0, -0.25]); b(eye, 23, 9, d * 16.5, [5.4, 3.6, 3]); b(dark, 25, 9, d * 18.6, [1.6, 3.4, 1.6]); b(dark, 66, 4, d * 6, [2.6, 1.8, 1.8]);
    sp(horn, [[-4, 18, 10 * d], [-34, 38, 18 * d], [-74, 46, 24 * d], [-108, 66, 20 * d]], 5, 0.8); sp(horn, [[-46, 42, 20 * d], [-58, 62, 32 * d], [-76, 74, 36 * d]], 3, 0.6); sp(mane, [[62, -3, 9 * d], [70, -14, 34 * d], [34, -26, 58 * d], [-26, -20, 66 * d], [-84, -34, 58 * d]], 2, 0.5); for (let k = 0; k < 5; k++) hb.add(mane, flat([[4, 14 - k * 7, 17 * d], [-34, 26 - k * 12, 32 * d], [-82, 16 - k * 12, 30 * d], [4, 14 - k * 7, 17 * d], [-82, 16 - k * 12, 30 * d], [-22, 4 - k * 8, 18 * d]].map(p => p.map(v => v * f)), 60)); }
  hb.into(head); const jb = new Bag(); jb.add(hide, ball.clone(), 26 * f, -4 * f, 0, [31 * f, 6 * f, 11 * f]); jb.add(belly, ball.clone(), 24 * f, 0, 0, [27 * f, 3.4 * f, 8 * f]); jb.add(mane, flat([[44, -8, 0], [22, -48, 0], [4, -8, 0], [30, -8, 5], [2, -40, 0], [-4, -6, 0]].map(p => p.map(v => v * f)), 60)); jb.into(jaw); jaw.position.set(8 * f, -10 * f, 0); head.add(jaw); g.add(head);
  // Wings: an arm and a hand on each side, so a beat rolls outward from the shoulder.
  const S = 1.05 * SIZE, wings = [-1, 1].map(d => { const arm = new T.Group(), hand = new T.Group(), a = new Bag(), h = new Bag(), at = (x: number, z: number, y = 0): number[] => [x * S, y * S, d * z * S];
    a.add(hide, spike([at(0, 0), at(34, 74, 10), at(14, 168)], 11 * S, 7 * S)); h.add(hide, spike([at(0, 0), at(10, 90, 4), at(-54, 262)], 7 * S, 1.2 * S)); h.add(horn, spike([at(2, 0, 2), at(26, 8, 6), at(40, -4, 4)], 4 * S, 0.6 * S));
    { // Three rows of feathers, long ones at the back.
      const plume = (b2: Bag, m: T.Material, x: number, z: number, dx: number, dz: number, w: number, y: number) => b2.add(m, flat([at(x, z, y), at(x + dx * 0.62, z + dz * 0.62 - w, y - 2), at(x + dx, z + dz, y - 5), at(x, z, y), at(x + dx, z + dz, y - 5), at(x + dx * 0.62, z + dz * 0.62 + w, y - 2)]));
      for (let k = 0; k < 9; k++) { const q = k / 8, z = q * 166, x = 26 * Math.sin(q * 2.6); plume(a, skin, x, z, -150 - 34 * q, 6 + 12 * q, 21, -2); plume(a, hide, x + 2, z, -86, 8, 17, 2); plume(a, mane, x + 4, z, -42, 6, 11, 5); }
      for (let k = 0; k < 12; k++) { const q = k / 11, z = q * 250, x = 9 * Math.sin(q * 2.4) - 52 * q * q, fan = q * 1.15; plume(h, skin, x, z, -(182 - 30 * q) * Math.cos(fan), 40 + 160 * Math.sin(fan), 21, -2); plume(h, hide, x + 2, z, -94 * Math.cos(fan), 22 + 78 * Math.sin(fan), 16, 2); if (k < 9) plume(h, mane, x + 4, z, -44, 16, 10, 5); }
    }
    a.into(arm); h.into(hand); hand.position.set(14 * S, 0, d * 168 * S); arm.add(hand); const o = new T.Group(); o.add(arm); g.add(o); return { o, arm, hand, d }; });
  // Legs, tucked up against the belly.
  const legs = [0.27, 0.56].flatMap(q => [-1, 1].map(d => { const o = new T.Group(), b2 = new Bag(), k = girth(q) / 26; b2.add(hide, spike([[4, -4, d * 17], [-26, -26, d * 28], [-60, -24, d * 24]].map(p => p.map(v => v * k)), 11 * k, 6 * k)); b2.add(hide, spike([[-60, -24, d * 24], [-84, -36, d * 24], [-110, -34, d * 24]].map(p => p.map(v => v * k)), 6 * k, 5 * k)); for (const e of [-1, 0, 1]) b2.add(horn, spike([[-108, -34, d * 24 + e * 4], [-124, -34, d * 24 + e * 8], [-134, -44, d * 24 + e * 9]].map(p => p.map(v => v * k)), 2.8 * k, 0.5)); b2.into(o); g.add(o); return { o, i: Math.round(q * (RINGS - 1)) }; }));

  const C = Array.from({ length: RINGS }, () => V(0, 0, 0)), M = Array.from({ length: RINGS }, () => new T.Matrix4()), fw = V(0, 0, 0), up = V(0, 0, 0), side = V(0, 0, 0), n = V(0, 0, 0), step = LONG / (RINGS - 1);
  const fly = (t: number) => {
    const a0 = t * SPEED / ROUND + 0.6, lazy = clamp(0.5 + 0.75 * Math.sin(t * 0.37) + 0.35 * Math.sin(t * 0.91 + 1), 0.12, 1), beat = t * 2.1, roll = 0.3 + 0.12 * Math.sin(t * 0.5);
    for (let i = 0; i < RINGS; i++) { const q = i / (RINGS - 1), s = i * step, a = a0 - s / ROUND, wavy = WAVE * (0.25 + 0.95 * q) * Math.min(1, q * 6 + 0.25), c = C[i]!.copy(course(a)), w = s * 0.0052 - t * 1.5; c.y += Math.sin(w) * wavy + Math.sin(beat + 2.4) * 9 * lazy * (1 - q); const r = Math.cos(w * 0.8 + 1) * wavy * 0.9; c.x += Math.cos(a) * r; c.z += Math.sin(a) * r; if (i < 9) c.y += (9 - i) ** 2 * 0.5; }
    for (let i = 0; i < RINGS; i++) { const q = i / (RINGS - 1), c = C[i]!; fw.copy(C[Math.max(0, i - 1)]!).sub(C[Math.min(RINGS - 1, i + 1)]!).normalize(); up.set(W / 2 - c.x, 0, H / 2 - c.z).normalize().multiplyScalar(roll).add(n.set(0, 1, 0)); side.crossVectors(fw, up).normalize(); up.crossVectors(side, fw); M[i]!.makeBasis(fw, up, side).setPosition(c);
      const r = girth(q); for (let j = 0; j <= SEG; j++) { const h = j / SEG * Math.PI * 2, k = (i * (SEG + 1) + j) * 3; n.copy(up).multiplyScalar(Math.cos(h)).addScaledVector(side, Math.sin(h)); nor[k] = n.x; nor[k + 1] = n.y; nor[k + 2] = n.z; const w = r * (1 + 0.12 * Math.cos(h)); pos[k] = c.x + n.x * w; pos[k + 1] = c.y + n.y * w; pos[k + 2] = c.z + n.z * w; } }
    body.attributes.position!.needsUpdate = body.attributes.normal!.needsUpdate = true; const put = (o: T.Object3D, i: number) => { M[i]!.decompose(o.position, o.quaternion, o.scale); };
    for (const { o, i } of fins) { put(o, i); o.rotateZ(0.12 * Math.sin(t * 3 - i * 0.5)); } for (const { o, i } of legs) put(o, i); put(tail, RINGS - 1); tail.scale.multiplyScalar(SIZE); tail.rotateZ(0.25 * Math.sin(t * 1.5 - 7)); put(head, 0); head.rotateZ(-0.1 + 0.1 * Math.sin(t * 0.8)); head.rotateY(0.22 * Math.sin(t * 0.43)); head.translateX(12 * f);
    for (const { o, arm, hand, d } of wings) { put(o, Math.round(0.24 * (RINGS - 1))); o.translateY(FAT * 0.55); o.translateZ(d * FAT * 0.6); const k = -d; arm.rotation.x = k * (0.16 + 0.52 * lazy * Math.sin(beat)); hand.rotation.x = k * (-0.1 + 0.58 * lazy * Math.sin(beat - 1.05)); arm.rotation.z = 0.1 * lazy * Math.cos(beat); hand.rotation.y = d * (0.12 + 0.16 * lazy * Math.max(0, Math.cos(beat - 0.6))); }
    jaw.rotation.z = -0.1 - 0.06 * Math.sin(t * 1.1);
  };
  fly(0); return { g, fly };
}

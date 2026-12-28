// The raid's music: a slow, heavy waltz of our own for the pit lord, in A minor like the rest of the game's sounds. It is written twice over the same bars, and both play at once in step:
// `calm` is low strings, a bell and a far-off choir; `fury` is the whole choir, brass and drums. When he is enraged the game fades from one to the other without missing a beat.
import { RATE } from './music.ts';
/** Seconds in a bar of three beats, and bars in the loop. */
export const BAR = 1.56, LENGTH = 32, DIRGE = Math.round(BAR * LENGTH * RATE);
const TAU = Math.PI * 2, LETTER: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 'A3', 'G#4' or 'Bb2' as a frequency. */
const hz = (n: string) => 440 * 2 ** ((LETTER[n[0]!]! + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12 * (+n.at(-1)! - 4) - 9) / 12);
/** Chords, bass note first, one a bar: two halves of eight bars. The flat second and the raised seventh are what make it a demon king's. */
const CHORDS = 'A2,E3,A3,C4 A2,E3,A3,C4 F2,F3,A3,C4 F2,F3,A3,C4 D2,F3,A3,D4 A2,E3,A3,C4 Bb2,F3,Bb3,D4 E2,E3,G#3,B3 F2,F3,A3,C4 G2,G3,B3,D4 A2,E3,A3,C4 A2,E3,A3,C4 D2,F3,A3,D4 Bb2,F3,Bb3,D4 E2,E3,A3,B3 E2,E3,G#3,B3'.split(' ').map(c => c.split(','));
/** The tune: note and length in half beats, six to a bar. */
const TUNE = 'A3:4 C4:2 E4:6 F4:4 E4:2 C4:6 D4:4 F4:2 E4:4 C4:2 Bb3:4 D4:2 B3:3 G#3:3 A4:4 G4:2 B4:4 A4:2 C5:6 A4:4 E4:2 F4:3 E4:1 D4:2 D4:3 F4:1 Bb4:2 A4:4 B4:2 G#4:6'.split(' ').map(n => { const [k, l] = n.split(':'); return [k!, +l!] as const; });
let sd = 5; const hiss = () => (sd = sd * 16807 % 2147483647) / 1073741823 - 1;
const make = (len: number, f: (t: number, i: number) => number) => Float32Array.from({ length: Math.round(len * RATE) }, (_, i) => f(i / RATE, i));
/** One turn of a wave made of harmonics, as an old console would keep it. */
const N = 1024, table = (f: number, weight: (h: number, hz: number) => number) => { const t = new Float32Array(N + 1); for (let h = 1; h * f < 8500 && h < 40; h++) { const w = weight(h, h * f); if (w > 0.002) for (let i = 0; i <= N; i++) t[i]! += w * Math.sin(TAU * h * i / N + h * h * 0.7); } let top = 0; for (const v of t) top = Math.max(top, Math.abs(v)); return t.map(v => v / top); };
const read = (t: Float32Array, p: number) => { const x = (p - Math.floor(p)) * N, i = x | 0; return t[i]! + (t[i + 1]! - t[i]!) * (x - i); };
const swell = (t: number, len: number, up: number, down: number) => Math.min(1, t / up) * Math.min(1, Math.max(0, len - t) / down), hump = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
/** Several players on one note, each a hair out of tune with the others, with a slow waver. */
const many = (tab: Float32Array, f: number, len: number, up: number, down: number, spread: number, waver: number, shape: (t: number) => number = () => 1) => { const k = [1 - spread, 1, 1 + spread * 1.13], ph = [0.1, 0.43, 0.77]; return make(len, t => { let v = 0; for (let n = 0; n < 3; n++) { ph[n]! += f * k[n]! * (1 + waver * Math.sin(TAU * (4.7 + n * 0.4) * t + n * 2) * Math.min(1, t * 2)) / RATE; v += read(tab, ph[n]!); } return v / 2.4 * swell(t, len, up, down) * shape(t); }); };
const strings = (f: number, len: number) => many(table(f, (h, x) => 1 / h * (x > 3200 ? 0.3 : 1) * (1 + hump(x, 500, 300))), f, len, 0.11, 0.16, 0.004, 0.003);
/** Bows dug in and let go. */
const chop = (f: number) => many(table(f, (h, x) => 1 / h ** 0.85 * (x > 4200 ? 0.3 : 1)), f, 0.17, 0.008, 0.05, 0.003, 0, t => Math.exp(-t * 11));
/** People singing "ah": the wave is loudest where a throat and mouth would make it so. */
const choir = (f: number, len: number) => many(table(f, (h, x) => 1 / h ** 0.6 * (hump(x, 650, 190) + 0.65 * hump(x, 1080, 200) + 0.2 * hump(x, 2600, 420) + 0.12 * hump(x, f, f * 0.4))), f, len, 0.16, 0.22, 0.0065, 0.006);
const brass = (f: number, len: number) => { const dark = table(f, h => 1 / h ** 1.8), hard = table(f, (h, x) => 1 / h ** 0.7 * (x > 3000 ? 0.4 : 1)); let p = 0; return make(len, t => { p += f * (1 + 0.012 * Math.exp(-t * 30)) / RATE; const b = Math.min(1, t * 9) * (0.45 + 0.55 * Math.exp(-t * 2.2)); return (read(dark, p) * (1 - b) + read(hard, p) * b) * swell(t, len, 0.04, 0.12); }); };
/** A church bell: its overtones are not in tune with it, and the low ones outlast the rest. */
const bell = (f: number) => make(4.6, t => { let v = 0; for (const [k, a, d] of [[0.5, 0.5, 0.7], [1, 1, 0.9], [1.19, 0.55, 1.3], [1.5, 0.3, 1.8], [2, 0.5, 2], [2.52, 0.25, 3], [3.01, 0.16, 4.4], [4.1, 0.12, 7]] as const) v += a * Math.sin(TAU * f * k * t) * Math.exp(-t * d); return v * 0.4 * Math.min(1, t * 500) * Math.min(1, (4.6 - t) * 4); });
const kettle = (f: number, len: number, hard: number) => { let low = 0; return make(len, t => { low += (hiss() - low) * 0.16; return (Math.sin(TAU * (f * t + f * 0.035 * (1 - Math.exp(-t * 34)))) + 0.35 * Math.sin(TAU * f * 1.5 * t) * Math.exp(-t * 7) + low * hard * Math.exp(-t * 45)) * Math.exp(-t * 4.2 / len) * Math.min(1, t * 350) * Math.min(1, (len - t) * 20); }); };
/** A sheet of beaten metal, swelling or struck. */
const cymbal = (len: number, rise: boolean) => { let a = 0; return make(len, t => { const n = hiss(), v = n - a; a += v * 0.55; return v * (rise ? (t / len) ** 2.4 * Math.min(1, (len - t) * 30) : Math.exp(-t * 3.4) * Math.min(1, t * 300)); }); };

type Side = readonly [Float32Array, Float32Array];
/** Both versions, left and right, ready to loop together. `rest` is called often, so the game can draw in between. */
export async function dirge(rest: () => Promise<unknown> | void = () => {}): Promise<{ calm: Side; fury: Side }> {
  sd = 5; const kept = new Map<string, Float32Array>(), get = (k: string, f: () => Float32Array) => kept.get(k) ?? kept.set(k, f()).get(k)!, half = BAR / 6;
  const mix = () => { const l = new Float32Array(DIRGE), r = new Float32Array(DIRGE), far = new Float32Array(DIRGE); return { l, r, far, put(s: Float32Array, at: number, vol: number, pan: number, wet: number) { let k = Math.round(at * RATE) % DIRGE; const a = vol * (1 - pan) / 2, b = vol * (1 + pan) / 2, w = vol * wet; for (let i = 0; i < s.length; i++) { const v = s[i]!; l[k]! += v * a; r[k]! += v * b; far[k]! += v * w; if (++k === DIRGE) k = 0; } } }; };
  const c = mix(), f = mix(), long = (kind: string, make: (f: number, len: number) => Float32Array, n: string, up: number, len: number) => get(`${kind}${n}${up}/${len.toFixed(2)}`, () => make(hz(n) * up, len));
  for (let bar = 0; bar < LENGTH; bar++) {
    const at = bar * BAR, ch = CHORDS[bar % 16]!, low = ch[0]!, late = bar >= 16, turn = bar % 8 === 7, all = BAR + 0.16;
    // The quiet version: strings underneath, a bell every four bars, a heartbeat on the drum. The choir comes in the second time round.
    c.put(long('s', strings, low, 1, all), at, 0.3, -0.1, 0.3); c.put(long('s', strings, low, 2, all), at, 0.13, 0.25, 0.3); if (bar % 4 === 0) c.put(get('bell', () => bell(220)), at, 0.24, 0.2, 0.8);
    { const drum = get('soft' + low, () => kettle(hz(low) / (hz(low) > 90 ? 2 : 1), 0.9, 0.2)); c.put(drum, at, 0.34, 0, 0.35); c.put(drum, at + half * 5, 0.17, 0, 0.35); }
    for (const [k, n] of ch.slice(1).entries()) { if (late) c.put(long('c', choir, n, 1, all), at, 0.13, (k - 1) * 0.5, 0.7); await rest(); for (const b of [k * 2, k * 2 + 1]) c.put(get('p' + n, () => chop(hz(n))), at + b * half, bar < 8 ? 0.07 : 0.12, 0.4 - k * 0.3, 0.45); }
    await rest();
    // The furious one: bows sawing twice as fast, brass on the chord, every voice in the choir, and drums that never let up.
    for (let b = 0; b < 12; b++) { const n = ch[[1, 2, 3, 2, 1, 2, 3, 2, 3, 2, 1, 2][b]!]!; f.put(get('p' + n, () => chop(hz(n))), at + b * half / 2, b % 4 ? 0.17 : 0.28, -0.4, 0.2); if (late) f.put(get('P' + n, () => chop(hz(n) * 2)), at + b * half / 2, b % 4 ? 0.07 : 0.12, 0.45, 0.25); }
    f.put(long('s', strings, low, 1, all), at, 0.26, 0, 0.15); f.put(long('b', brass, low, 1, half * 3.6), at, 0.26, 0.2, 0.3); f.put(long('b', brass, low, 1, half * 1.6), at + half * 4, 0.2, 0.2, 0.3); if (late) for (const [k, n] of ch.slice(1).entries()) f.put(long('b', brass, n, 1, all), at, 0.075, 0.5 - k * 0.3, 0.4);
    for (const [k, n] of ch.slice(1).entries()) { f.put(long('c', choir, n, 1, all), at, 0.16, (k - 1) * 0.6, 0.6); f.put(long('c', choir, n, 2, all), at, late ? 0.1 : 0.06, (1 - k) * 0.6, 0.7); await rest(); }
    for (const [b, v] of (turn ? [[0, 1], [1, 0.4], [2, 0.6], [3, 0.8], [3.5, 0.5], [4, 0.9], [4.5, 0.7], [5, 1], [5.5, 0.9]] : bar % 2 ? [[0, 1], [1.5, 0.45], [2, 0.75], [4, 0.85], [5, 0.5], [5.5, 0.4]] : [[0, 1], [2, 0.6], [3, 0.4], [4, 0.85], [5, 0.5]]) as [number, number][]) f.put(b === 0 ? get('boom', () => kettle(55, 0.8, 1.1)) : get('tom', () => kettle(82.4, 0.45, 1)), at + b * half, 0.42 * v, b % 2 ? 0.15 : -0.1, 0.25);
    if (bar % 2 === 0) f.put(get('bell', () => bell(220)), at, 0.17, 0.25, 0.6); if (bar % 8 === 0) f.put(get('crash', () => cymbal(1.6, false)), at, 0.16, -0.25, 0.4); if (turn) f.put(get('rise', () => cymbal(BAR, true)), at, 0.12, 0.2, 0.3); await rest();
  }
  // The tune over both: a cello alone at first, then the choir with it. In the fury the choir and the brass have it an octave up.
  for (let round = 0; round < 2; round++) { let at = round * 16 * BAR; for (const [n, l] of TUNE) { const len = l * half + 0.1; c.put(long('s', strings, n, 1, len), at, 0.3, -0.25, 0.5); if (round) c.put(long('c', choir, n, 1, len), at, 0.16, 0.2, 0.8); f.put(long('c', choir, n, 2, len), at, 0.24, 0.05, 0.6); f.put(long('b', brass, n, 1, len), at, round ? 0.22 : 0.16, -0.2, 0.4); if (round) f.put(long('s', strings, n, 2, len), at, 0.14, 0.35, 0.4); at += l * half; await rest(); } }
  // A stone hall: four echoes of different lengths, duller each time round, gone round the loop twice so they have settled by the join.
  const hall = async (m: ReturnType<typeof mix>, vol: number, loud: number): Promise<Side> => {
    for (const [n, lag] of [0.0971, 0.1313, 0.1737, 0.2239].entries()) { const d = Math.round(lag * RATE), ring = new Float32Array(d); let dull = 0; const keep = 10 ** (-3 * lag / 2.6), out = n % 2 ? m.r : m.l, other = n % 2 ? m.l : m.r; for (let i = 0; i < DIRGE * 2; i++) { const k = i % DIRGE, j = i % d, v = ring[j]!; dull += (v - dull) * 0.45; ring[j] = m.far[k]! + dull * keep; if (i >= DIRGE) { out[k]! += v * vol; other[k]! += v * vol * 0.35; } if (i % 60000 === 0) await rest(); } }
    let top = 0; for (let i = 0; i < DIRGE; i++) top = Math.max(top, Math.abs(m.l[i]!), Math.abs(m.r[i]!)); await rest(); /* Peaks are rounded off, so the drums do not hold everything else down. */ const g = loud / top, bend = (v: number) => Math.tanh(v * g) * 0.9; for (let i = 0; i < DIRGE; i++) { m.l[i] = bend(m.l[i]!); m.r[i] = bend(m.r[i]!); if (i % 60000 === 0) await rest(); } return [m.l, m.r];
  };
  return { calm: await hall(c, 0.2, 0.75), fury: await hall(f, 0.16, 1.15) };
}

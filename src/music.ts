// The match music: a march for a king and his Grail, our own tune. It is made the way a 64-bit console would play it: a small orchestra of short samples (horns, trumpets, strings, a choir, a harp, a flute, bells and field drums) mixed at 32 kHz in a big stone hall. No browser needed, so tests can run it.
/** What the raid's music is mixed at. */ export const RATE = 22050; /** And this one. */ export const WIDE = 32000;
/** Seconds in an eighth note (126 to the minute). */ export const STEP = 60 / 126 / 2, BARS = 48, SONG = Math.round(STEP * 8 * BARS * WIDE);
type Note = [f: number, len: number]; const TAU = Math.PI * 2, LETTER: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n: string) => 440 * 2 ** ((LETTER[n[0]!]! + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12 * (+n.at(-1)! - 4) - 9) / 12);
/** 'G5:3' is a note and its length in eighths, 'r:1' a rest. One string is one bar. */
const read = (s: string): Note[] => s.split(' ').map(n => { const [k, l] = n.split(':'); return [k === 'r' ? 0 : hz(k!), +l!]; });
/** The old church mode on D, which has only the white keys and so agrees with the combat sounds in C. */
const CALL = ['D4:4 A4:4', 'C5:3 B4:1 G4:4', 'A4:3 G4:1 F4:4', 'E4:4 A4:2 C#5:2'],
  KING = ['D4:3 A4:3 G4:1 A4:1', 'C5:3 B4:1 A4:2 G4:2', 'A4:3 F4:1 G4:2 A4:2', 'E4:6 C4:1 E4:1', 'F4:3 C5:3 B4:1 C5:1', 'D5:3 C5:1 B4:2 G4:2', 'A4:2 C5:2 E5:2 D5:1 C5:1', 'D5:6 r:2'],
  RISE = ['D5:3 A5:3 G5:1 F5:1', 'E5:3 C5:1 G5:4', 'F5:3 E5:1 D5:2 C5:2', 'A4:3 C5:1 E5:4', 'F5:2 E5:1 F5:1 A5:2 G5:2', 'G5:3 F5:1 D5:2 B4:2', 'C5:2 D5:1 E5:1 F5:2 E5:2', 'D5:6 r:1 A4:1'],
  GRAIL = ['A4:2 C5:2 E5:3 D5:1', 'D5:2 B4:2 G4:4', 'E5:2 G5:2 C6:3 B5:1', 'A5:6 G5:1 E5:1', 'F5:2 A5:2 C6:2 B5:1 A5:1', 'G5:3 E5:1 D5:4', 'F5:2 E5:2 D5:2 C5:2', 'E5:4 C#5:2 E5:2'],
  VOW = ['r:4 D5:1 E5:1 F5:2', 'E5:2 D5:2 A4:4', 'r:4 D5:1 F5:1 A5:2', 'G5:2 E5:2 C5:4', 'r:4 F5:1 E5:1 D5:2', 'C5:2 A4:2 F5:4', 'G5:2 A5:2 B5:4', 'A5:4 E5:2 C#5:2'];
const up = (b: string[]) => b.map(s => s.replace(/(\d):/g, (_, o) => `${+o + 1}:`));
const TUNE = [...CALL, ...KING, ...RISE, ...GRAIL, ...VOW, ...up(KING), ...RISE.slice(4)].map(read);
/** A second voice that walks against the tune, for the horns the last time round. */
const ANSWER = ['D4:4 F4:4', 'E4:4 C4:4', 'F4:3 E4:1 C4:4', 'C4:4 G4:4', 'A4:4 F4:4', 'G4:4 B4:4', 'E4:4 A4:4', 'F#4:2 A4:2 D4:4', 'C4:4 F4:4', 'B3:4 G4:4', 'F4:4 G4:4', 'F#4:4 A4:4'].map(read);
/** Chords, bass note first; a bar holds one or two. */
const KINGS = 'D2,D4,F4,A4|C2,C4,E4,G4|F2,C4,F4,A4|A1,C4,E4,A4|F2,C4,F4,A4|G2,B3,D4,G4|A1,C4,E4,A4|D2,D4,F#4,A4|', END = 'F2,C4,F4,A4|G1,B3,D4,G4|Bb1,D4,F4,Bb4/C2,C4,E4,G4|D2,D4,F#4,A4';
const CHORDS = ('D2,D4,F4,A4|C2,C4,E4,G4|F2,C4,F4,A4|A1,A3,E4,A4/A1,C#4,E4,A4|' + KINGS + 'D2,D4,F4,A4|C2,C4,E4,G4|Bb1,D4,F4,Bb4|A1,C4,E4,A4|' + END + '|' +
  'F2,C4,E4,A4|G2,B3,D4,G4|E2,B3,E4,G4|A2,C4,E4,A4|F2,C4,F4,A4|C2,C4,E4,G4/G1,B3,D4,G4|Bb1,D4,F4,A4|A1,D4,E4,A4/A1,C#4,E4,A4|' + 'D2,D4,F4,A4|D2,D4,F4,A4|Bb1,D4,F4,Bb4|C2,C4,E4,G4|D2,D4,F4,A4|F2,C4,F4,A4|G2,B3,D4,G4|A1,C#4,E4,A4|' + KINGS + END).split('|').map(b => b.split('/').map(c => c.split(',').map(hz)));

let sd = 9; const hiss = () => (sd = sd * 16807 % 2147483647) / 1073741823 - 1;
const make = (len: number, f: (t: number, i: number) => number) => Float32Array.from({ length: Math.round(len * WIDE) }, (_, i) => f(i / WIDE, i)), clip = (t: number, len: number, up: number, down: number) => Math.min(1, t / up) * Math.min(1, Math.max(0, len - t) / down);
/** One turn of a wave made of harmonics, as a console would keep it. */
const N = 512, wave = (f: number, weight: (h: number, hz: number) => number) => { const t = new Float32Array(N + 1); for (let h = 1; h * f < 12000 && h < 36; h++) { const w = weight(h, h * f), a = h * h * 1.7; for (let i = 0; i <= N; i++) t[i]! += w * Math.sin(TAU * h * i / N + a); } let top = 0; for (const v of t) top = Math.max(top, Math.abs(v)); return t.map(v => v / top); };
const at = (t: Float32Array, p: number) => { const x = (p - Math.floor(p)) * N, i = x | 0; return t[i]! + (t[i + 1]! - t[i]!) * (x - i); }, waver = (t: number, from: number, deep: number, speed = 5.3) => 1 + deep * Math.sin(TAU * speed * t) * Math.min(1, Math.max(0, t - from) * 4);
/** Brass opens up as it is blown harder: a dark wave gives way to a bright one, then settles between them. */
const brass = (f: number, len: number, bite: number, rise: number) => { const dark = wave(f, h => 1 / h ** 2), full = wave(f, (h, z) => 1 / h ** 0.85 / (1 + (z / 3200) ** 2)); let p = 0, q = 0; return make(len, t => { const v = waver(t, 0.3, 0.004) * (1 - 0.025 * Math.exp(-t * 45)); p += f * v / WIDE; q += f * 1.004 * v / WIDE; const b = bite * (0.45 + 0.55 * Math.exp(-t * 5)) * Math.min(1, t / rise); return ((at(dark, p) + at(dark, q)) * (1 - b) + (at(full, p) + at(full, q)) * b) * 0.5 * clip(t, len, rise, 0.07) * (0.8 + 0.2 * Math.exp(-t * 5)); }); };
const horn = (f: number, len: number) => brass(f, len, 0.42, 0.045), trumpet = (f: number, len: number) => brass(f, len, 0.95, 0.016);
/** A section, not one player: three bows a little apart. */
const strings = (f: number, len: number, swell = 0.11) => { const w = wave(f, (h, z) => (h % 5 ? 1 : 0.6) / h ** 1.05 / (1 + (z / 4200) ** 2)); let a = 0, b = 0.37, c = 0.71; return make(len, t => { a += f * 1.0045 * waver(t, 0.1, 0.003, 5.1) / WIDE; b += f * 0.9958 * waver(t, 0.15, 0.003, 5.9) / WIDE; c += f / WIDE; return (at(w, a) + at(w, b) + at(w, c)) / 3 * clip(t, len, swell, 0.16); }); };
/** Low strings struck short with the bow, for the march under everything. */
const bow = (f: number, len: number) => { const w = wave(f, (h, z) => 1 / h ** 0.9 / (1 + (z / 1900) ** 2)); let a = 0, b = 0.4; return make(len, t => { a += f * 1.003 / WIDE; b += f * 0.997 / WIDE; return ((at(w, a) + at(w, b)) * 0.5 + hiss() * 0.12 * Math.exp(-t * 70)) * clip(t, len, 0.008, 0.05) * (0.4 + 0.6 * Math.exp(-t * 9)); }); };
/** Voices singing "ah": the same throat, whatever the note. */
const throat = (z: number) => Math.exp(-(((z - 720) / 260) ** 2)) + 0.7 * Math.exp(-(((z - 1180) / 240) ** 2)) + 0.28 * Math.exp(-(((z - 2700) / 420) ** 2)) + 0.12 * Math.exp(-(((z - 3500) / 500) ** 2)) + 0.05;
const choir = (f: number, len: number) => { const w = wave(f, (h, z) => throat(z) / h ** 0.25 + (h === 1 ? 0.4 : 0)); let a = 0, b = 0.3, c = 0.6, air = 0; return make(len, t => { a += f * 1.006 * waver(t, 0.1, 0.006, 4.7) / WIDE; b += f * 0.994 * waver(t, 0.2, 0.007, 5.5) / WIDE; c += f * waver(t, 0, 0.005, 6.1) / WIDE; air += (hiss() - air) * 0.2; return ((at(w, a) + at(w, b) + at(w, c)) / 3 + air * 0.05) * clip(t, len, 0.16, 0.2); }); };
const flute = (f: number, len: number) => { let p = 0, air = 0; return make(len, t => { p += f * (1 - 0.02 * Math.exp(-t * 40)) * waver(t, 0.2, 0.007, 5.2) / WIDE; air += (hiss() - air) * 0.4; return (Math.sin(TAU * p) + 0.34 * Math.sin(TAU * 2 * p) + 0.12 * Math.sin(TAU * 3 * p) + 0.04 * Math.sin(TAU * 4 * p) + air * (0.06 + 0.3 * Math.exp(-t * 40))) * 0.75 * clip(t, len, 0.04, 0.08); }); };
const harp = (f: number) => { const w = Array.from({ length: 9 }, (_, i) => Math.sin(Math.PI * (i + 1) * 0.29) / (i + 1) ** 1.1); return make(1.5, t => { let v = 0; for (let h = 0; h < 9 && (h + 1) * f < 9000; h++) v += w[h]! * Math.sin(TAU * f * (h + 1) * t) * Math.exp(-t * (2.2 + h * 1.7)); return v * clip(t, 1.5, 0.003, 0.2); }); };
/** A church bell: its low hum, and the minor third that makes it one. */
const bell = (f: number) => make(3, t => { let v = 0; for (const [k, a, d] of [[0.5, 0.5, 0.9], [1, 1, 1.4], [1.19, 0.6, 2], [1.5, 0.35, 2.6], [2, 0.6, 3], [2.67, 0.25, 5], [4.1, 0.15, 8]] as const) v += a * Math.sin(TAU * f * k * t) * Math.exp(-t * d); return v * 0.4 * clip(t, 3, 0.002, 0.4); });
const kettle = (f: number) => { let low = 0; return make(1.1, t => { low += (hiss() - low) * 0.12; const p = f * t + 0.5 * (1 - Math.exp(-t * 26)); return (Math.sin(TAU * p) + 0.5 * Math.sin(TAU * 1.5 * p) * Math.exp(-t * 4) + 0.3 * Math.sin(TAU * 1.99 * p) * Math.exp(-t * 6) + low * 2.2 * Math.exp(-t * 40)) * Math.exp(-t * 3.6) * clip(t, 1.1, 0.002, 0.2) * 0.7; }); };
/** A deep war drum. */
const taiko = () => { let low = 0; return make(0.6, t => { low += (hiss() - low) * 0.2; return (Math.sin(TAU * (62 * t + 1.5 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 7) + low * 1.4 * Math.exp(-t * 45)) * clip(t, 0.6, 0.001, 0.08); }); };
/** A field drum with loose snares. */
const snare = () => { let low = 0, a = 0; return make(0.26, t => { const n = hiss(); low += (n - low) * 0.7; const v = low - a; a += v * 0.12; return (v * (0.7 * Math.exp(-t * 17) + 0.3 * Math.exp(-t * 60)) + 0.5 * Math.sin(TAU * (178 * t + 0.6 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 26)) * clip(t, 0.26, 0.001, 0.05); }); };
const cymbal = (len: number) => { let a = 0; return make(len, t => { const n = hiss(), v = n - a; a += v * 0.62; return v * (Math.exp(-t * 3.2 / len) * 0.8 + 0.2 * Math.exp(-t * 30)) * clip(t, len, 0.002, len * 0.3); }); };

/** The whole tune, left and right, ready to loop: whatever rings past the end is carried round to the start. `rest` is called several times a bar so the game can draw in between. */
export async function anthem(rest: () => Promise<unknown> | void = () => {}) {
  sd = 9; const l = new Float32Array(SONG), r = new Float32Array(SONG), send = new Float32Array(SONG), kept = new Map<string, Float32Array>(), get = (k: string, f: () => Float32Array) => kept.get(k) ?? kept.set(k, f()).get(k)!;
  let loud = 1; const put = (s: Float32Array, when: number, vol: number, pan: number, wet: number) => { let k = Math.round(when * WIDE) % SONG; vol *= loud; const a = vol * (1 - pan) / 2, b = vol * (1 + pan) / 2, w = vol * wet; for (let i = 0; i < s.length; i++) { const v = s[i]!; l[k]! += v * a; r[k]! += v * b; send[k]! += v * w; if (++k === SONG) k = 0; } };
  const held = (kind: string, f: (f: number, len: number) => Float32Array, n: number, eighths: number, gate = 0.96) => get(`${kind}${n.toFixed(1)}/${eighths}`, () => f(n, eighths * STEP * gate));
  for (let bar = 0; bar < BARS; bar++) {
    const part = bar < 4 ? 'call' : bar < 12 ? 'king' : bar < 20 ? 'rise' : bar < 28 ? 'grail' : bar < 36 ? 'vow' : 'last', start = bar * 8 * STEP, when = (e: number) => start + e * STEP, chords = CHORDS[bar]!, chord = (e: number) => chords[chords.length > 1 && e >= 4 ? 1 : 0]!, hush = part === 'call' || part === 'grail', big = part === 'last' || part === 'rise'; loud = part === 'call' ? 0.95 : hush ? 0.9 : part === 'king' ? 1.35 : part === 'last' ? 1.62 : 1.5;
    let e = 0; for (const [f, len] of TUNE[bar]!) { if (f) {
      if (part === 'call' || part === 'king') { put(held('h', horn, f, len), when(e), 0.34, -0.12, 0.6); if (part === 'king') put(held('s', strings, f, len, 1), when(e), 0.12, 0.3, 0.4); }
      else if (part === 'rise') { put(held('s', strings, f, len, 1), when(e), 0.26, -0.2, 0.45); put(held('s', strings, f / 2, len, 1), when(e), 0.14, 0.2, 0.4); put(held('h', horn, f / 2, len), when(e), 0.24, 0.1, 0.5); }
      else if (part === 'grail') { put(held('f', flute, f, len, 1), when(e), 0.3, 0.12, 0.8); if (bar > 23) put(held('s', strings, f / 2, len, 1), when(e), 0.13, -0.25, 0.5); }
      else { put(held('t', trumpet, f, len), when(e), part === 'vow' ? 0.19 : 0.2, 0.14, 0.6); put(held('h', horn, f / 2, len), when(e), 0.22, -0.2, 0.5); if (part === 'last') put(held('s', strings, f, len, 1), when(e), 0.13, -0.3, 0.45); } } e += len; await rest(); }
    if (part === 'last') { let q = 0; for (const [f, len] of ANSWER[bar - 36]!) { put(held('h', horn, f, len), when(q), 0.17, 0.35, 0.5); q += len; } }
    // The choir holds the chords where the tune is at its proudest or its most holy, and the strings everywhere else.
    for (let h = 0; h < chords.length; h++) for (const [i, f] of chords[h]!.slice(1).entries()) { const len = 8 / chords.length; if (part !== 'king') put(held('v', choir, big ? f * (i ? 1 : 2) : f, len, 1.04), when(h * 4), part === 'grail' ? 0.1 : big ? 0.13 : 0.15, -0.45 + i * 0.45, 0.7); if (part !== 'call') put(held('p', strings, f, len, 1.02), when(h * 4), 0.065, 0.4 - i * 0.35, 0.4); await rest(); }
    // A harp runs up and down the quiet parts, and only glitters over the loud ones.
    if (hush) for (let q = 0; q < 8; q++) { const c = chord(q), f = [c[1]! / 2, c[2]! / 2, c[3]! / 2, c[1]!, c[2]!, c[3]!, c[1]! * 2, c[3]!][q % (chords.length > 1 ? 4 : 8)]!; put(get('a' + f.toFixed(1), () => harp(f)), when(q), 0.25, -0.35 + q * 0.09, 0.6); }
    else if (big) for (let q = 0; q < 8; q++) { const c = chord(q), f = c[1 + [0, 1, 2, 1][q % 4]!]! * 2; put(get('a' + f.toFixed(1), () => harp(f)), when(q), 0.11, 0.45, 0.6); }
    await rest();
    // Low strings: long under the quiet parts, and a gallop under the rest.
    if (hush) for (let h = 0; h < chords.length; h++) { const f = chords[h]![0]!, len = 8 / chords.length; put(held('p', strings, f, len, 1.02), when(h * 4), 0.22, 0, 0.25); put(held('p', strings, f * 2, len, 1.02), when(h * 4), 0.12, 0.1, 0.25); }
    else for (const [q, len, k] of part === 'vow' ? [[0, 1, 1], [1, 1, 1], [2, 1, 1.5], [3, 1, 1], [4, 1, 2], [5, 1, 1], [6, 1, 1.5], [7, 1, 2]] as const : [[0, 1, 1], [1, 0.5, 1], [1.5, 0.5, 1], [2, 1, 1.5], [3, 1, 1], [4, 1, 1], [5, 0.5, 1], [5.5, 0.5, 1], [6, 1, 2], [7, 1, 1.5]] as const) { const f = chord(q)[0]! * k; put(held('b', bow, f, len, 0.9), when(q), 0.33, -0.08, 0.2); put(held('b', bow, f * 2, len, 0.9), when(q), 0.15, 0.25, 0.25); }
    await rest();
    // Drums: a field drum's march, kettledrums on the chords, and war drums for the vow.
    const drum = (k: string, f: () => Float32Array, q: number, vol: number, pan = 0, wet = 0.35) => put(get(k, f), when(q), vol, pan, wet), low = chords[0]![0]! < 70 ? chords[0]![0]! * 2 : chords[0]![0]!, tight = (q: number, v: number) => drum('snare', snare, q, v, 0.12, 0.28);
    if (!hush) { for (const q of part === 'vow' ? [0, 1.5, 3, 4, 5.5, 6] : [0, 4]) drum('taiko', taiko, q, q % 4 ? 0.26 : 0.42, -0.1, 0.25); drum('k' + low.toFixed(0), () => kettle(low), 0, 0.26, -0.3);
      for (const [q, v] of part === 'vow' ? [[2, 0.15], [6, 0.17], [7.5, 0.08]] as const : [[1, 0.06], [2, 0.2], [2.5, 0.07], [3, 0.1], [3.5, 0.07], [5, 0.06], [6, 0.21], [7, 0.1], [7.5, 0.08]] as const) tight(q, v); if (big) for (const q of [0, 2, 4, 6]) drum('tick', () => cymbal(0.1), q, 0.05, 0.4, 0.1); }
    if ([3, 11, 19, 27, 35, 47].includes(bar)) { const soft = bar === 47 || bar === 19; for (let i = 0; i < 8; i++) { const q = 6 + i * 0.25; if (soft) continue; tight(q, 0.05 + i * 0.022); drum('k' + low.toFixed(0), () => kettle(low), q, 0.05 + i * 0.022, -0.3); } }
    if ([4, 12, 28, 36, 44].includes(bar)) { drum('crash', () => cymbal(2.4), 0, 0.14, 0.2, 0.4); } if ([0, 2, 20, 24].includes(bar) || part === 'vow' && bar % 2 === 0) { const f = chords[0]![1]!; drum('B' + f.toFixed(0), () => bell(f), 0, 0.17, 0.3, 0.6); }
    await rest();
  }
  // The hall: early echoes off the near stones, then four long ones that never line up, run twice about the loop so it has settled by the join.
  const S1 = 44100 / WIDE, combs = [1687, 1931, 2251, 2473].map(n => new Float32Array(Math.round(n / S1 * 1.15))), dull = [0, 0, 0, 0], spot = [0, 0, 0, 0], pre = Math.round(0.022 * WIDE), wl = new Float32Array(SONG), wr = new Float32Array(SONG);
  for (let i = 0; i < SONG * 2; i++) { const k = i % SONG, x = send[(k - pre + SONG) % SONG]!; let a = 0, b = 0; for (let c = 0; c < 4; c++) { const m = combs[c]!, p = spot[c]!, v = m[p]!; dull[c]! += (v - dull[c]!) * 0.42; m[p] = x + dull[c]! * 0.83; spot[c] = p + 1 === m.length ? 0 : p + 1; if (c & 1) { a += v; b -= v * 0.45; } else { b += v; a += v * 0.45; } } wl[k] = a; wr[k] = b; if (i % 60000 === 0) await rest(); }
  const near = Math.round(0.031 * WIDE), wide = Math.round(0.043 * WIDE); for (let i = 0; i < SONG; i++) { l[i] = 0.9 * (l[i]! + wl[i]! * 0.15 + send[(i - near + SONG) % SONG]! * 0.14); r[i] = 0.9 * (r[i]! + wr[i]! * 0.15 + send[(i - wide + SONG) % SONG]! * 0.14); if (i % 200000 === 0) await rest(); } return [l, r] as const;
}

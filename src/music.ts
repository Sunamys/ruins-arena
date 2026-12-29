// The match music: an enchanted waltz for the old stones, our own tune. It is made the way a 32-bit console would play it: a small box of short samples (ocarina, celesta, harp, plucked strings, clarinet, a choir, and the bluestones themselves, which ring like bells when they are struck) mixed at 22 kHz with one soft echo. No browser needed, so tests can run it.
/** What all the music is mixed at. */ export const RATE = 22050;
/** Seconds in an eighth note (three beats to a bar, 138 to the minute), the eighths in a bar, and the bars. */ export const STEP = 60 / 138 / 2, METER = 6, BARS = 64, SONG = Math.round(STEP * METER * BARS * RATE);
type Note = [f: number, len: number]; const TAU = Math.PI * 2, LETTER: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n: string) => 440 * 2 ** ((LETTER[n[0]!]! + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12 * (+n.at(-1)! - 4) - 9) / 12);
/** 'G5:3' is a note and its length in eighths, 'r:1' a rest. Bars are parted by a line. */
const read = (s: string) => s.split('|').map(b => b.split(' ').map((n): Note => { const [k, l] = n.split(':'); return [k === 'r' ? 0 : hz(k!), +l!]; }));
/** C with a raised fourth, which is what makes it shimmer. It agrees with the combat sounds, which are in C. */
const OPEN = 'E5:1 G5:1 B5:2 A5:1 G5:1|F#5:2 A5:1 D6:3|E5:1 G5:1 C6:2 B5:1 G5:1|A5:4 r:1 F#5:1|',
  ASK = OPEN + 'G5:2 E5:1 B4:2 E5:1|F5:1 A5:1 C6:2 A5:1 F5:1|E5:2 C5:1 D5:1 E5:1 G5:1|D5:4 r:2|', REPLY = OPEN + 'C6:2 B5:1 A5:2 E5:1|Ab5:1 C6:1 Eb6:2 C6:1 Ab5:1|G5:2 E5:1 D5:2 B4:1|C5:5 r:1|',
  GLADE = 'A4:3 C5:2 E5:1|G5:4 E5:2|F5:3 A5:2 C6:1|B5:2 G5:1 E5:3|D5:2 F5:1 A5:3|Ab5:3 C6:3|G5:2 C6:1 E6:3|D6:4 B5:1 G5:1|',
  MIST = 'D4:3 A4:3|C5:2 B4:1 A4:3|F4:3 G4:2 A4:1|E4:5 r:1|D4:3 A4:3|C5:2 D5:1 E5:3|F5:2 E5:1 C5:2 A4:1|B4:4 r:2|',
  DAWN = 'C6:4 B5:1 A5:1|B5:3 D6:3|G5:4 A5:1 B5:1|C6:3 A5:3|A5:2 C6:1 F6:3|E6:2 D6:1 B5:3|C6:3 Eb6:3|D6:4 C6:1 D6:1|';
const TUNE = read('r:6|r:6|E5:1 G5:1 B5:4|F#5:1 A5:1 D6:4|' + ASK + REPLY + GLADE + REPLY + MIST + DAWN + REPLY + 'E5:1 G5:1 B5:4|F#5:1 A5:1 D6:4|E6:6|r:6');
/** What the clarinet says under the tune the second time, stepping where the tune holds still. */
const REED = read('C4:2 E4:1 G4:3|D4:1 F#4:1 A4:1 F#4:3|C4:2 E4:1 G4:3|F#4:1 E4:1 D4:1 F#4:1 A4:1 C5:1|A4:3 E4:3|Eb4:3 Ab4:3|G4:3 F4:3|E4:1 G4:1 E4:1 C4:3');
/** Chords by name, bass first. */
const KEYS: Record<string, string> = { C: 'C3,E4,G4,C5', 'D/C': 'C3,F#4,A4,D5', Em: 'E3,E4,G4,B4', F: 'F2,F4,A4,C5', 'C/G': 'G2,E4,G4,C5', G: 'G2,D4,G4,B4', Am: 'A2,E4,A4,C5', Ab: 'G#2,Eb4,Ab4,C5', Dm: 'D3,F4,A4,D5', Fm: 'F2,F4,Ab4,C5', 'C/E': 'E3,E4,G4,C5', Bb: 'Bb2,F4,Bb4,D5' };
const HOME = 'C D/C C D/C ', FIRST = HOME + 'Em F C/G G ', THEN = HOME + 'Am Ab C/G,G C ', CHORDS = (HOME + FIRST + THEN + 'Am Em F C Dm Fm C/E G ' + THEN + 'Dm Am F Em Dm C F G ' + 'F G Em Am F G Ab Bb ' + THEN + 'C D/C C C').split(' ').map(b => b.split(',').map(c => KEYS[c]!.split(',').map(hz)));

let sd = 9; const hiss = () => (sd = sd * 16807 % 2147483647) / 1073741823 - 1;
const make = (len: number, f: (t: number, i: number) => number) => Float32Array.from({ length: Math.round(len * RATE) }, (_, i) => f(i / RATE, i)), clip = (t: number, len: number, up: number, down: number) => Math.min(1, t / up) * Math.min(1, Math.max(0, len - t) / down);
/** One turn of a wave made of harmonics, as a console would keep it. */
const N = 512, wave = (f: number, weight: (h: number, hz: number) => number) => { const t = new Float32Array(N + 1); for (let h = 1; h * f < 10000 && h < 36; h++) { const w = weight(h, h * f), a = h * h * 1.7; for (let i = 0; i <= N; i++) t[i]! += w * Math.sin(TAU * h * i / N + a); } let top = 0; for (const v of t) top = Math.max(top, Math.abs(v)); return t.map(v => v / top); };
const at = (t: Float32Array, p: number) => { const x = (p - Math.floor(p)) * N, i = x | 0; return t[i]! + (t[i + 1]! - t[i]!) * (x - i); }, waver = (t: number, from: number, deep: number, speed = 5.3) => 1 + deep * Math.sin(TAU * speed * t) * Math.min(1, Math.max(0, t - from) * 4);
/** A section, not one player: three bows a little apart. */
const strings = (f: number, len: number, swell = 0.11) => { const w = wave(f, (h, z) => (h % 5 ? 1 : 0.6) / h ** 1.05 / (1 + (z / 4200) ** 2)); let a = 0, b = 0.37, c = 0.71; return make(len, t => { a += f * 1.0045 * waver(t, 0.1, 0.003, 5.1) / RATE; b += f * 0.9958 * waver(t, 0.15, 0.003, 5.9) / RATE; c += f / RATE; return (at(w, a) + at(w, b) + at(w, c)) / 3 * clip(t, len, swell, 0.16); }); };
/** Voices singing "ah": the same throat, whatever the note. */
const throat = (z: number) => Math.exp(-(((z - 720) / 260) ** 2)) + 0.7 * Math.exp(-(((z - 1180) / 240) ** 2)) + 0.28 * Math.exp(-(((z - 2700) / 420) ** 2)) + 0.12 * Math.exp(-(((z - 3500) / 500) ** 2)) + 0.05;
const choir = (f: number, len: number) => { const w = wave(f, (h, z) => throat(z) / h ** 0.25 + (h === 1 ? 0.4 : 0)); let a = 0, b = 0.3, c = 0.6, air = 0; return make(len, t => { a += f * 1.006 * waver(t, 0.1, 0.006, 4.7) / RATE; b += f * 0.994 * waver(t, 0.2, 0.007, 5.5) / RATE; c += f * waver(t, 0, 0.005, 6.1) / RATE; air += (hiss() - air) * 0.2; return ((at(w, a) + at(w, b) + at(w, c)) / 3 + air * 0.05) * clip(t, len, 0.16, 0.2); }); };
const harp = (f: number) => { const w = Array.from({ length: 9 }, (_, i) => Math.sin(Math.PI * (i + 1) * 0.29) / (i + 1) ** 1.1); return make(1.5, t => { let v = 0; for (let h = 0; h < 9 && (h + 1) * f < 9000; h++) v += w[h]! * Math.sin(TAU * f * (h + 1) * t) * Math.exp(-t * (2.2 + h * 1.7)); return v * clip(t, 1.5, 0.003, 0.2); }); };
/** An ocarina: nearly a pure note, with breath at its lips. */
const ocarina = (f: number, len: number) => { let p = 0, air = 0; return make(len, t => { p += f * (1 - 0.03 * Math.exp(-t * 55)) * waver(t, 0.16, 0.008, 5.6) / RATE; air += (hiss() - air) * 0.45; return (Math.sin(TAU * p) + 0.16 * Math.sin(TAU * 2 * p) + 0.09 * Math.sin(TAU * 3 * p) + air * (0.04 + 0.28 * Math.exp(-t * 45))) * 0.85 * clip(t, len, 0.022, 0.07); }); };
/** Little steel plates under felt hammers. */
const celesta = (f: number) => make(1.5, t => (Math.sin(TAU * f * t) * Math.exp(-t * 3.2) + 0.35 * Math.sin(TAU * f * 2.0 * t) * Math.exp(-t * 5) + (f * 4 < 9500 ? 0.3 * Math.sin(TAU * f * 4.01 * t) * Math.exp(-t * 11) : 0)) * 0.7 * clip(t, 1.5, 0.002, 0.3));
/** A bluestone, struck: it rings, but the knock of the rock is in it. */
const stone = (f: number) => { let low = 0; return make(1.9, t => { low += (hiss() - low) * 0.3; return (Math.sin(TAU * f * t) * Math.exp(-t * 2.6) + 0.5 * Math.sin(TAU * f * 1.006 * t) * Math.exp(-t * 3) + 0.42 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 7) + 0.2 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 16) + low * 1.3 * Math.exp(-t * 110)) * 0.6 * clip(t, 1.9, 0.0015, 0.4); }); };
/** Strings plucked with a finger. */
const pizz = (f: number) => { const w = wave(f, (h, z) => 1 / h ** 1.15 / (1 + (z / 2400) ** 2)); return make(0.5, t => { const b = Math.exp(-t * 13); return (at(w, f * t) * b + Math.sin(TAU * f * t) * Math.exp(-t * 7) * 0.55) * clip(t, 0.5, 0.003, 0.1); }); };
/** A clarinet, down where it is hollow and a little sly. */
const reed = (f: number, len: number) => { const w = wave(f, (h, z) => (h % 2 ? 1 : 0.12) / h ** 1.1 / (1 + (z / 2600) ** 2)); let p = 0; return make(len, t => { p += f * waver(t, 0.25, 0.004, 5) / RATE; return at(w, p) * 0.8 * clip(t, len, 0.03, 0.06); }); };
/** A soft skin drum, a shaker of seeds and a triangle. */
const skin = () => make(0.4, t => Math.sin(TAU * (74 * t + 0.9 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 9) * clip(t, 0.4, 0.002, 0.08));
const seeds = () => { let a = 0; return make(0.1, t => { const n = hiss(), v = n - a; a += v * 0.6; return v * Math.sin(Math.PI * Math.min(1, t / 0.07)) ** 2 * 0.6; }); };
const triangle = () => make(1.1, t => (Math.sin(TAU * 4186 * t) + 0.7 * Math.sin(TAU * 6271 * t) + 0.5 * Math.sin(TAU * 8390 * t)) * 0.4 * Math.exp(-t * 4.5) * clip(t, 1.1, 0.001, 0.3));

/** The whole tune, left and right, ready to loop: whatever rings past the end is carried round to the start. `rest` is called several times a bar so the game can draw in between. */
export async function anthem(rest: () => Promise<unknown> | void = () => {}) {
  sd = 9; const l = new Float32Array(SONG), r = new Float32Array(SONG), send = new Float32Array(SONG), kept = new Map<string, Float32Array>(), get = (k: string, f: () => Float32Array) => kept.get(k) ?? kept.set(k, f()).get(k)!;
  let loud = 1; const put = (s: Float32Array, when: number, vol: number, pan: number, wet: number) => { let k = Math.round(when * RATE) % SONG; vol *= loud; const a = vol * (1 - pan) / 2, b = vol * (1 + pan) / 2, w = vol * wet; for (let i = 0; i < s.length; i++) { const v = s[i]!; l[k]! += v * a; r[k]! += v * b; send[k]! += v * w; if (++k === SONG) k = 0; } };
  const held = (kind: string, f: (f: number, len: number) => Float32Array, n: number, eighths: number, gate = 0.95) => get(`${kind}${n.toFixed(1)}/${eighths}`, () => f(n, eighths * STEP * gate)), hit = (kind: string, f: (f: number) => Float32Array, n: number) => get(kind + n.toFixed(1), () => f(n));
  for (let bar = 0; bar < BARS; bar++) {
    const part = bar < 4 ? 'wake' : bar < 12 ? 'ask' : bar < 20 ? 'reply' : bar < 28 ? 'glade' : bar < 36 ? 'dance' : bar < 44 ? 'mist' : bar < 52 ? 'dawn' : bar < 60 ? 'last' : 'sleep', when = (e: number) => (bar * METER + e) * STEP, chords = CHORDS[bar]!, chord = (e: number) => chords[chords.length > 1 && e >= 3 ? 1 : 0]!, still = part === 'wake' || part === 'sleep', full = part === 'dawn' || part === 'last'; loud = LOUD[part];
    // The tune: an ocarina with a celesta over it, strings in the glade, a clarinet among the stones in the mist.
    let e = 0; for (const [f, len] of TUNE[bar]!) { if (f) {
      if (still) put(hit('c', celesta, f * (len > 1 ? 1 : 2)), when(e), 0.42, 0.25, 0.7);
      else if (part === 'mist') { put(held('r', reed, f, len), when(e), 0.42, -0.1, 0.5); put(hit('s', stone, f * 2), when(e), 0.17, 0.35, 0.7); }
      else if (part === 'glade') { put(held('v', strings, f, len, 1), when(e), 0.4, -0.15, 0.45); put(held('o', ocarina, f, len), when(e), 0.16, 0.2, 0.5); }
      else { put(held('o', ocarina, f, len), when(e), full ? 0.4 : 0.44, 0.06, 0.5); if (part !== 'ask') put(hit('c', celesta, f * 2), when(e), 0.2, 0.35, 0.6); if (full) put(held('v', strings, f, len, 1), when(e), 0.24, -0.3, 0.45); if (part === 'dawn') put(held('v', strings, f / 2, len, 1), when(e), 0.18, 0.3, 0.4); } } e += len; await rest(); }
    if (part === 'dance' || part === 'last') { let q = 0; for (const [f, len] of REED[bar - (part === 'dance' ? 28 : 52)]!) { put(held('r', reed, f, len, 0.8), when(q), 0.2, -0.35, 0.35); q += len; } }
    // Plucked strings keep the waltz: one low, two high.
    if (!still && part !== 'mist') for (const [q, v] of [[0, 0.5], [2, 0.2], [4, 0.17]] as const) { const c = chord(q); if (!q) put(hit('p', pizz, c[0]!), when(q), v, -0.1, 0.25); else for (const [i, f] of c.slice(1).entries()) put(hit('p', pizz, f), when(q), v, -0.3 + i * 0.25, 0.3); if (full && !q) put(held('v', strings, c[0]!, 6, 1), when(0), 0.2, 0, 0.2); }
    await rest();
    // The harp: rising and falling over the quiet bars, and a sparkle over the rest.
    if (still || part === 'mist' || part === 'glade' || part === 'dawn') for (let q = 0; q < METER; q++) { const c = chord(q), f = [c[0]! * 2, c[1]!, c[2]!, c[3]!, c[2]!, c[1]!][q]! * (part === 'dawn' && q % 2 ? 2 : 1); put(hit('h', harp, f), when(q), still ? 0.34 : 0.2, -0.4 + q * 0.1, 0.55); }
    if (still || part === 'mist') put(held('v', strings, chord(0)[0]!, 6, 1.03), when(0), part === 'mist' ? 0.26 : 0.15, 0, 0.3);
    await rest();
    if (part !== 'ask' && part !== 'reply' && part !== 'dance') for (let h = 0; h < chords.length; h++) for (const [i, f] of chords[h]!.slice(1).entries()) { put(held('a', choir, f, 6 / chords.length, 1.05), when(h * 3), part === 'glade' ? 0.07 : still ? 0.1 : 0.13, -0.5 + i * 0.5, 0.7); await rest(); }
    // The stones answer each other across the circle.
    const c = chord(0); if (still || part === 'mist') for (const [q, k, pan] of bar % 2 ? [[1, 3, 0.6], [4, 1, -0.6]] as const : [[0, 1, -0.6], [3, 2, 0.6]] as const) put(hit('s', stone, c[k]! * (part === 'mist' ? 1 : 2)), when(q), 0.26, pan, 0.8); else if (bar % 2 === 1 && part !== 'ask') put(hit('s', stone, c[2]!), when(5), 0.2, 0.5, 0.6);
    if (!still) { put(get('skin', skin), when(0), part === 'mist' ? 0.4 : 0.34, 0, 0.3); if (part !== 'mist' && part !== 'glade') { for (const q of [2, 4, 5]) put(get('seeds', seeds), when(q), q === 5 ? 0.06 : 0.1, 0.4, 0.1); if (bar % 2 === 0) put(get('ting', triangle), when(0), 0.06, -0.5, 0.4); } else if (part === 'mist' && bar % 2) put(get('skin', skin), when(4), 0.22, 0, 0.3); }
    // Fairy dust runs up into each new part.
    if ([3, 11, 19, 27, 35, 43, 51, 59].includes(bar)) for (let i = 0; i < 10; i++) put(hit('c', celesta, [1046.5, 1174.7, 1318.5, 1480, 1568, 1760, 1975.5, 2093, 2349.3, 2637][i]!), when(3.5 + i * 0.25), 0.07 + i * 0.006, -0.5 + i * 0.1, 0.7);
    await rest();
  }
  // One soft echo, as those consoles had: four loops that never line up, run twice about the song so it has settled by the join.
  const combs = [0.0497, 0.0613, 0.0719, 0.0851].map(n => new Float32Array(Math.round(n * RATE))), dull = [0, 0, 0, 0], spot = [0, 0, 0, 0], pre = Math.round(0.03 * RATE), wl = new Float32Array(SONG), wr = new Float32Array(SONG);
  for (let i = 0; i < SONG * 2; i++) { const k = i % SONG, x = send[(k - pre + SONG) % SONG]!; let a = 0, b = 0; for (let c = 0; c < 4; c++) { const m = combs[c]!, p = spot[c]!, v = m[p]!; dull[c]! += (v - dull[c]!) * 0.5; m[p] = x + dull[c]! * 0.8; spot[c] = p + 1 === m.length ? 0 : p + 1; if (c & 1) { a += v; b -= v * 0.4; } else { b += v; a += v * 0.4; } } wl[k] = a; wr[k] = b; if (i % 60000 === 0) await rest(); }
  for (let i = 0; i < SONG; i++) { l[i] = GAIN * (l[i]! + wl[i]! * 0.14); r[i] = GAIN * (r[i]! + wr[i]! * 0.14); if (i % 200000 === 0) await rest(); } return [l, r] as const;
}
const GAIN = 1, LOUD = { wake: 1, ask: 1, reply: 1, glade: 1, dance: 1, mist: 1, dawn: 1, last: 1, sleep: 1 };

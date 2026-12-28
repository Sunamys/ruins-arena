// The match music: a bright, bouncing adventure tune of our own, the kind a big console game would open its arena with. It is made the way a 32-bit console would play it, from short samples mixed at 22 kHz. No browser needed, so tests can run it.
export const RATE = 22050, /** Seconds in an eighth note (138 to the minute). */ STEP = 60 / 138 / 2, BARS = 44, SONG = Math.round(STEP * 8 * BARS * RATE);
type Note = [f: number, len: number]; const TAU = Math.PI * 2, LETTER: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n: string) => 440 * 2 ** ((LETTER[n[0]!]! + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12 * (+n.at(-1)! - 4) - 9) / 12);
/** 'G5:3' is a note and its length in eighths, 'r:1' a rest. One string is one bar. */
const read = (s: string): Note[] => s.split(' ').map(n => { const [k, l] = n.split(':'); return [k === 'r' ? 0 : hz(k!), +l!]; });
/** The tune is in C major like the combat sounds, with the borrowed A flat and B flat chords that lift the end of a phrase home. */
const CALL = ['G5:1.5 G5:0.5 G5:1 C6:3 r:2', 'F5:1.5 F5:0.5 F5:1 Bb5:3 r:2', 'A5:1.5 A5:0.5 A5:1 C6:3 r:2', 'B5:1 C6:1 D6:1 B5:1 G5:3 r:1'],
  ONE = ['G4:1 C5:1 E5:1 G5:2 E5:1 F5:1 G5:1', 'A5:1.5 G5:1.5 E5:1 D5:3 r:1', 'F5:1 E5:1 F5:1 A5:2 C6:1 A5:2', 'G5:3 E5:1 G5:3 r:1'],
  ASK = ['E5:1 A5:1 B5:1 C6:2 B5:1 A5:2', 'G5:1.5 E5:1.5 B4:1 E5:3 r:1', 'D5:1 F5:1 A5:1 C6:2 A5:1 F5:2', 'B5:1.5 A5:1.5 G5:1 D5:2 G4:2'],
  HOME = ['A5:1 C6:1 A5:1 F5:2 G5:1 A5:2', 'G#5:1.5 B5:1.5 E5:1 G#5:1 B5:1 D6:2', 'C6:1.5 Eb6:1.5 C6:1 D6:1.5 Bb5:1.5 D6:1', 'C6:4 r:1 G5:1 E5:1 G5:1'],
  SONGBIRD = ['A5:3 G5:1 F5:2 C5:2', 'B5:3 A5:1 G5:2 D5:2', 'G5:3 E5:1 B4:2 E5:2', 'C6:3 B5:1 A5:4', 'F5:2 A5:2 D6:3 C6:1', 'C6:2 Ab5:2 F5:2 Ab5:2', 'G5:3 E5:1 C5:2 E5:2', 'D5:2 E5:1 F5:1 G5:4'],
  SKIP = ['A5:1 r:1 E5:1 A5:1 r:1 C6:1 B5:1 A5:1', 'A5:1 r:1 F5:1 A5:1 r:1 C6:1 A5:1 F5:1', 'G5:1 r:1 E5:1 G5:1 r:1 C6:1 G5:1 E5:1', 'D5:1 E5:1 G5:1 B5:1 D6:2 B5:2', 'C6:1 r:1 B5:1 C6:1 r:1 E6:1 D6:1 C6:1', 'C6:1 r:1 A5:1 C6:1 r:1 F6:1 E6:1 C6:1', 'Eb6:3 C6:1 Ab5:4', 'D6:3 Bb5:1 G5:1 A5:1 B5:1 D6:1'];
const TUNE = [...CALL, ...ONE, ...ASK, ...ONE, ...HOME, ...SONGBIRD, ...SKIP, ...ONE, ...HOME].map(read);
/** A horn that answers the tune the last time round. */
const ANSWER = ['E4:4 G4:4', 'B4:4 G4:4', 'A4:3 C5:5', 'B4:4 C5:4', 'C5:4 A4:4', 'B4:4 D5:4', 'Ab4:4 Bb4:4', 'E5:6 r:2'].map(read);
/** Chords, bass note first; a bar holds one or two. */
const CHORDS = ('C2,E4,G4,C5|Bb1,D4,F4,Bb4|A1,C4,F4,A4|G1,D4,G4,B4|' + 'C2,E4,G4,C5|B1,D4,G4,B4|F2,C4,F4,A4|C2,E4,G4,C5/G1,D4,G4,B4|A1,C4,E4,A4|E2,B3,E4,G4|D2,D4,F4,C5|G1,D4,F4,B4|' + 'C2,E4,G4,C5|B1,D4,G4,B4|F2,C4,F4,A4|C2,E4,G4,C5|F2,C4,F4,A4|E2,D4,G#4,B4|Ab1,C4,Eb4,Ab4/Bb1,D4,F4,Bb4|C2,E4,G4,C5|' +
  'F2,A3,C4,E4|G2,B3,D4,F4|E2,B3,D4,G4|A2,C4,E4,G4|D2,C4,F4,A4|F2,C4,F4,Ab4|G2,C4,E4,G4|G1,B3,D4,F4|' + 'A1,C4,E4,A4|F1,C4,F4,A4|C2,C4,E4,G4|G1,B3,D4,G4|A1,C4,E4,A4|F1,C4,F4,A4|Ab1,C4,Eb4,Ab4|Bb1,D4,F4,Bb4/G1,D4,F4,B4|' + 'C2,E4,G4,C5|B1,D4,G4,B4|F2,C4,F4,A4|C2,E4,G4,C5|F2,C4,F4,A4|E2,D4,G#4,B4|Ab1,C4,Eb4,Ab4/Bb1,D4,F4,Bb4|C2,E4,G4,C5').split('|').map(b => b.split('/').map(c => c.split(',').map(hz)));

let sd = 9; const hiss = () => (sd = sd * 16807 % 2147483647) / 1073741823 - 1;
const make = (len: number, f: (t: number, i: number) => number) => Float32Array.from({ length: Math.round(len * RATE) }, (_, i) => f(i / RATE, i)), clip = (t: number, len: number, up: number, down: number) => Math.min(1, t / up) * Math.min(1, Math.max(0, len - t) / down);
/** One turn of a wave made of harmonics, as an old console would keep it. */
const N = 512, wave = (f: number, weight: (h: number) => number) => { const t = new Float32Array(N + 1); for (let h = 1; h * f < 9000 && h < 24; h++) { const w = weight(h); for (let i = 0; i <= N; i++) t[i]! += w * Math.sin(TAU * h * i / N); } let top = 0; for (const v of t) top = Math.max(top, Math.abs(v)); return t.map(v => v / top); };
const at = (t: Float32Array, p: number) => { const x = (p - Math.floor(p)) * N, i = x | 0; return t[i]! + (t[i + 1]! - t[i]!) * (x - i); }, waver = (t: number, from: number, deep: number) => 1 + deep * Math.sin(TAU * 5.6 * t) * Math.min(1, Math.max(0, t - from) * 5);
/** A cheerful trumpet: it opens with a bite, mellows and starts to sing when a note is held. */
const trumpet = (f: number, len: number) => { const soft = wave(f, h => 1 / h ** 1.7), hard = wave(f, h => (h < 7 ? 1 : 0.4) / h ** 0.65); let p = 0; return make(len, t => { p += f * (1 - 0.02 * Math.exp(-t * 55)) * waver(t, 0.22, 0.006) / RATE; const b = 0.3 + 0.7 * Math.exp(-t * 7); return (at(soft, p) * (1 - b) + at(hard, p) * b) * clip(t, len, 0.012, 0.045) * (0.72 + 0.28 * Math.exp(-t * 6)); }); };
/** A clay flute, almost a plain wave, with a puff of breath at the front. */
const ocarina = (f: number, len: number) => { let p = 0, air = 0; return make(len, t => { p += f * (1 - 0.03 * Math.exp(-t * 40)) * waver(t, 0.18, 0.008) / RATE; air += (hiss() - air) * 0.35; return (Math.sin(TAU * p) + 0.16 * Math.sin(TAU * 2 * p) + 0.07 * Math.sin(TAU * 3 * p) + air * (0.05 + 0.3 * Math.exp(-t * 45))) * clip(t, len, 0.03, 0.06); }); };
const strings = (f: number, len: number) => { const w = wave(f, h => 1 / h ** 1.15); let a = 0, b = 0.4; return make(len, t => { a += f * 1.003 / RATE; b += f * 0.997 * waver(t, 0.1, 0.003) / RATE; return (at(w, a) + at(w, b)) * 0.5 * clip(t, len, 0.09, 0.12); }); };
const horn = (f: number, len: number) => { const w = wave(f, h => 1 / h ** 1.9 * (h % 2 ? 1 : 0.8)); let p = 0; return make(len, t => { p += f * waver(t, 0.3, 0.004) / RATE; return at(w, p) * clip(t, len, 0.05, 0.08); }); };
/** Wooden bars struck with a soft stick. */
const marimba = (f: number) => make(0.5, t => (Math.sin(TAU * f * t) * Math.exp(-t * 9) + 0.32 * Math.sin(TAU * f * 3.93 * t) * Math.exp(-t * 26) + 0.1 * Math.sin(TAU * f * 9.2 * t) * Math.exp(-t * 60)) * clip(t, 0.5, 0.002, 0.05));
const chime = (f: number) => make(1.1, t => (Math.sin(TAU * f * t) * Math.exp(-t * 4.5) + 0.4 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 9)) * clip(t, 1.1, 0.002, 0.1));
/** A nylon guitar, damped by the hand. */
const strum = (f: number, len: number) => make(len, t => { let v = 0; for (let h = 1; h < 8; h++) v += Math.sin(TAU * f * h * t) / h * Math.exp(-t * (6 + h * 4)); return v * clip(t, len, 0.003, 0.03); });
/** A round, slightly slapped bass. */
const bass = (f: number, len: number) => make(len, t => { let v = 0; for (let h = 1; h < 12; h++) v += Math.sin(TAU * f * h * t) / h ** 1.1 * Math.exp(-t * (1.6 + h * 2.4)); return v * clip(t, len, 0.004, 0.03); });
const kick = () => make(0.22, t => Math.sin(TAU * (52 * t + 3.1 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 13) * clip(t, 0.22, 0.001, 0.03));
const snare = () => { let low = 0; return make(0.2, t => { const n = hiss(); low += (n - low) * 0.6; return (low * Math.exp(-t * 21) + 0.55 * Math.sin(TAU * (196 * t + 0.6 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 28)) * clip(t, 0.2, 0.001, 0.03); }); };
const hat = (len: number) => { let a = 0; return make(len, t => { const n = hiss(), v = n - a; a += v * 0.7; return v * Math.exp(-t * 4.5 / len) * clip(t, len, 0.001, 0.01); }); };
const kettle = (f: number) => make(0.7, t => (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 1.5 * t) * Math.exp(-t * 8)) * Math.exp(-t * 6) * clip(t, 0.7, 0.003, 0.1));

/** The whole tune, left and right, ready to loop: whatever rings past the end is carried round to the start. `rest` is called after every bar so the game can draw in between. */
export async function anthem(rest: () => Promise<unknown> | void = () => {}) {
  sd = 9; const l = new Float32Array(SONG), r = new Float32Array(SONG), echo = new Float32Array(SONG), kept = new Map<string, Float32Array>(), get = (k: string, f: () => Float32Array) => kept.get(k) ?? kept.set(k, f()).get(k)!;
  const put = (s: Float32Array, when: number, vol: number, pan: number, wet: number) => { let k = Math.round(when * RATE) % SONG; const a = vol * (1 - pan) / 2, b = vol * (1 + pan) / 2, w = vol * wet; for (let i = 0; i < s.length; i++) { const v = s[i]!; l[k]! += v * a; r[k]! += v * b; echo[k]! += v * w; if (++k === SONG) k = 0; } };
  const held = (kind: string, f: (f: number, len: number) => Float32Array, n: number, eighths: number, gate = 0.94) => get(`${kind}${n.toFixed(1)}/${eighths}`, () => f(n, eighths * STEP * gate));
  for (let bar = 0; bar < BARS; bar++) {
    const part = bar < 4 ? 'call' : bar < 12 ? 'one' : bar < 20 ? 'two' : bar < 28 ? 'bird' : bar < 36 ? 'skip' : 'last', start = bar * 8 * STEP, when = (e: number) => start + e * STEP, chords = CHORDS[bar]!, chord = (e: number) => chords[chords.length > 1 && e >= 4 ? 1 : 0]!, turn = bar % 8 === 3 && bar !== 3, sung = part === 'bird';
    let e = 0; for (const [f, len] of TUNE[bar]!) { if (f) {
      if (sung) { put(held('o', ocarina, f, len, 1), when(e), 0.3, 0.08, 0.6); put(held('s', strings, f / 2, len, 1), when(e), 0.09, -0.25, 0.4); }
      else if (part === 'skip') { put(get('m' + f.toFixed(1), () => marimba(f)), when(e), 0.34, 0.14, 0.4); put(get('m' + (f / 2).toFixed(1), () => marimba(f / 2)), when(e), 0.2, -0.14, 0.3); if (len > 1) put(held('t', trumpet, f, len), when(e), 0.13, 0.05, 0.4); }
      else { put(held('t', trumpet, f, len), when(e), 0.23, 0.06, 0.42); if (part !== 'one') put(get('m' + f.toFixed(1), () => marimba(f)), when(e), 0.15, 0.3, 0.3); if (part === 'call') put(held('t', trumpet, f * 0.75, len), when(e), 0.09, -0.3, 0.4); if (part === 'last') put(get('c' + f, () => chime(f * 2)), when(e), 0.06, 0.4, 0.7); } } e += len; }
    if (part === 'last') { let q = 0; for (const [f, len] of ANSWER[bar - 36]!) { if (f) put(held('h', horn, f, len, 1), when(q), 0.17, -0.35, 0.5); q += len; } }
    // Under it: a bass that bounces between the root and its octave, guitar on the off beats, and strings to hold it together.
    const line: [number, number, number][] = sung ? [[0, 3, 1], [3, 1, 1.5], [4, 3, 1], [7, 1, 1.5]] : part === 'skip' ? [[0, 1, 1], [1.5, 0.5, 2], [3, 1, 1], [4, 1, 1], [5.5, 0.5, 2], [6, 1, 1.5], [7, 1, 2]] : [[0, 1.5, 1], [1.5, 0.5, 1], [2, 1, 2], [3, 1, 1.5], [4, 1.5, 1], [5.5, 0.5, 1], [6, 1, 2], [7, 1, 1.5]];
    for (const [q, len, up] of line) put(held('b', bass, chord(q)[0]! * up, len, 0.88), when(q), 0.33, 0, 0.05);
    if (sung) for (let q = 0; q < 8; q++) { const c = chord(q), f = c[[1, 2, 3, 2][q % 4]!]! * 2; put(get('m' + f.toFixed(1), () => marimba(f)), when(q), q % 4 ? 0.075 : 0.1, 0.42, 0.45); }
    else for (const q of part === 'skip' ? [1, 3, 5, 6.5, 7] : [1, 3, 5, 7]) chord(q).slice(1).forEach((f, i) => put(held('g', strum, f, 0.75, 1), when(q) + i * 0.007, 0.082, 0.36, 0.2));
    if (part !== 'one' && part !== 'skip' || bar > 31) for (let h = 0; h < chords.length; h++) for (const [i, f] of chords[h]!.slice(1).entries()) put(held('s', strings, f, 8 / chords.length, 1), when(h * 4), 0.052, -0.4 + i * 0.3, 0.35);
    // Drums: light on their feet, with a brush of a roll into each new part.
    const drum = (k: string, f: () => Float32Array, q: number, vol: number, pan = 0, wet = 0.08) => put(get(k, f), when(q), vol, pan, wet);
    if (!sung) { for (const q of [0, 3, 4, ...(bar % 2 ? [5.5] : [])]) drum('kick', kick, q, 0.42); for (const q of [2, 6]) drum('snare', snare, q, 0.25, -0.05, 0.2); } else { drum('kick', kick, 0, 0.36); drum('kick', kick, 4, 0.3); for (const q of [2, 6]) drum('snare', snare, q, 0.1, -0.05, 0.3); }
    for (let q = 0; q < 8; q++) drum(q % 4 === 3 ? 'open' : 'hat', () => hat(q % 4 === 3 ? 0.14 : 0.05), q, q % 2 ? 0.075 : 0.05, 0.25, 0.05); if (bar === 3 || turn || bar === 43) { for (const [i, q] of [6, 6.5, 7, 7.25, 7.5, 7.75].entries()) drum('snare', snare, q, 0.1 + i * 0.025, -0.05, 0.2); drum('g', () => kettle(98), 6, 0.2, -0.2, 0.3); } if ([0, 4, 12, 20, 28, 36].includes(bar)) { drum('c', () => kettle(130.8), 0, 0.24, -0.2, 0.3); drum('crash', () => hat(0.9), 0, 0.1, 0.1, 0.3); }
    await rest();
  }
  // An echo three eighths behind, duller each time round, the way those consoles made a room. Twice about the loop, so it has settled by the join.
  const lag = Math.round(STEP * 1.5 * RATE), wet = new Float32Array(SONG); let dull = 0; for (let i = 0; i < SONG * 2; i++) { const k = i % SONG, b = (k - lag + SONG) % SONG; dull += (echo[b]! + wet[b]! * 0.36 - dull) * 0.45; wet[k] = dull; if (i % 200000 === 0) await rest(); }
  const far = Math.round(0.011 * RATE); for (let i = 0; i < SONG; i++) { l[i]! += wet[i]! * 0.27; r[i]! += wet[(i - far + SONG) % SONG]! * 0.27; } return [l, r] as const;
}

// The match music: a short jig of our own, made the way a 32-bit console would play it, from a handful of short samples mixed at 22 kHz. No browser needed, so tests can run it.
/** One letter is an eighth note, six to a bar; `-` holds the note before it. Capitals are the lower octave and `'` is the one above. It keeps to the combat sounds' scale (A minor pentatonic is the same notes as C major), with a B in passing. */
const TUNE = ['A-Bc-d eage-d B-dg-d BAGBd- A-Bc-d eage-d B-GBdB A--A--', "a-bage g-eg-- c'-bage d-edBG A-ce-a g-ec-e dBGGBd A--A--"], CHORDS = ['AAGGAAGA', 'ACFGACGA'];
const NOTE: Record<string, number> = { G: 392, A: 440, B: 493.9, c: 523.3, d: 587.3, e: 659.3, g: 784, a: 880, b: 987.8, "c'": 1046.5 }, ROOT: Record<string, number> = { A: 110, G: 98, C: 130.8, F: 87.3 };
export const RATE = 22050, STEP = 0.19, BARS = 64, SONG = Math.round(STEP * 6 * BARS * RATE);
const TAU = Math.PI * 2, tri = (p: number) => 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5);
let sd = 9; const hiss = () => (sd = sd * 16807 % 2147483647) / 1073741823 - 1;
const make = (len: number, f: (t: number, i: number) => number) => Float32Array.from({ length: Math.round(len * RATE) }, (_, i) => f(i / RATE, i));
/** A plucked wire: bright, then quickly mellow. */
const harp = (f: number) => make(1.1, t => { let v = 0; for (let k = 1; k < 9 && k * f < 9000; k++) v += Math.sin(TAU * f * k * t) / k * Math.exp(-t * (2.6 + k * 2.2)); return v * Math.min(1, t * 300) * Math.min(1, (1.1 - t) * 12); });
/** A tin whistle: a plain wave with breath in it, a flick from the note above, and a slow waver once it is held. */
const whistle = (f: number, len: number) => { let ph = 0, air = 0; return make(len, t => { ph += f * (t < 0.028 ? 1.122 : 1) * (1 + 0.007 * Math.sin(TAU * 5.4 * t) * Math.min(1, Math.max(0, t - 0.2) * 5)) / RATE; air += (hiss() - air) * 0.5; return (tri(ph) + air * 0.09) * Math.min(1, t / 0.03) * Math.min(1, (len - t) / 0.05); }); };
/** The pipes' held note and its fifth, soft and low. */
const drone = (f: number, len: number) => make(len, t => { let v = 0; for (const b of [f, f * 1.503]) for (let k = 1; k < 5; k++) v += Math.sin(TAU * b * k * t) / k / k; return v * Math.min(1, t / 0.12) * Math.min(1, (len - t) / 0.08); });
/** A frame drum struck with a stick. */
const skin = (f: number, len: number) => { let low = 0; return make(len, t => { low += (hiss() - low) * 0.2; return (Math.sin(TAU * (f * t + f * 0.03 * (1 - Math.exp(-t * 40)))) + low * 0.5 * Math.exp(-t * 60)) * Math.exp(-t * 5 / len) * Math.min(1, t * 400); }); };

/** The whole tune, left and right, ready to loop: whatever rings past the end is carried round to the start. `rest` is called after every bar so the game can draw in between. */
export async function jig(rest: () => Promise<unknown> | void = () => {}) {
  sd = 9; const l = new Float32Array(SONG), r = new Float32Array(SONG), echo = new Float32Array(SONG), kept = new Map<string, Float32Array>(), get = (k: string, f: () => Float32Array) => kept.get(k) ?? kept.set(k, f()).get(k)!;
  const put = (s: Float32Array, at: number, vol: number, pan: number, wet: number) => { const o = Math.round(at * RATE), a = vol * (1 - pan) / 2, b = vol * (1 + pan) / 2; for (let i = 0; i < s.length; i++) { const k = (o + i) % SONG, v = s[i]!; l[k]! += v * a; r[k]! += v * b; echo[k]! += v * vol * wet; } };
  // Two parts, each played twice, and all of it twice: the harp alone at first, then the whistle over it.
  for (let bar = 0; bar < BARS; bar++) {
    const part = bar >> 4 & 1, again = bar >> 3 & 1, n = bar & 7, at = bar * 6 * STEP, notes = TUNE[part]!.split(' ')[n]!.match(/c'|[A-Za-z-]/g)!, ch = CHORDS[part]![n]!, low = ROOT[ch]!, lead = bar >= 32 || again;
    const pick = (f: number, t: number, vol: number, pan: number) => put(get('h' + f.toFixed(1), () => harp(f)), t, vol, pan, 0.4);
    notes.forEach((k, i) => { if (k === '-') return; let len = 1; while (notes[i + len] === '-') len++; const f = NOTE[k]!, t = at + i * STEP; pick(lead ? f / 2 : f, t, (lead ? 0.22 : 0.42) * (i % 3 ? 0.8 : 1), -0.3); if (lead) put(get(`w${f}/${len}`, () => whistle(f, len * STEP * 0.96)), t, 0.26, 0.12, 0.45); });
    [1, 1.5, 2, ch === 'A' ? 2.4 : 2.5, 2, 1.5].forEach((k, i) => pick(low * k, at + i * STEP, i % 3 ? 0.17 : 0.3, 0.35)); put(get('d' + low, () => drone(low, 6 * STEP + 0.08)), at, 0.07, 0, 0.1);
    if (lead || part) [1, 0, 0.3, 0.7, 0, 0.35].forEach((v, i) => { if (v) put(v > 0.5 ? get('boom', () => skin(82, 0.3)) : get('tap', () => skin(165, 0.12)), at + i * STEP, v * 0.36, -0.08, 0.1); }); await rest();
  }
  // An echo two eighths behind, duller each time round. Twice about the loop, so it has settled by the join.
  const lag = Math.round(STEP * 2 * RATE), wet = new Float32Array(SONG); let dull = 0; for (let i = 0; i < SONG * 2; i++) { const k = i % SONG, b = (k - lag + SONG) % SONG; dull += (echo[b]! + wet[b]! * 0.34 - dull) * 0.5; wet[k] = dull; if (i % 200000 === 0) await rest(); }
  for (let i = 0; i < SONG; i++) { l[i]! += wet[i]! * 0.3; r[i]! += wet[i]! * 0.3; } return [l, r] as const;
}

let ctx: AudioContext | undefined, out: GainNode, bells: GainNode, noise: AudioBuffer, hall: ConvolverNode, muted = false;
export function unlock() { try { if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = muted ? 0 : 0.5; bells = ctx.createGain(); bells.gain.value = muted ? 0 : 0.5; bells.connect(ctx.destination); { const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = 0.004; c.release.value = 0.16; out.connect(c).connect(ctx.destination); } noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // A stone hall: three seconds of fading noise that darkens as it dies away.
  const ir = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate); for (let c = 0; c < 2; c++) { const h = ir.getChannelData(c); let low = 0; for (let i = 0; i < h.length; i++) { const q = i / h.length; low += (Math.random() * 2 - 1 - low) * (0.6 - 0.5 * q); h[i] = low * (1 - q) ** 3.2; } } hall = ctx.createConvolver(); hall.buffer = ir; hall.connect(out); } if (ctx.state === 'suspended') void ctx.resume().catch(() => {}); } catch { ctx = undefined; } }
export function setMuted(m: boolean) { muted = m; if (ctx) out.gain.value = bells.gain.value = m ? 0 : 0.5; }
function tone(a: number, b: number, len: number, vol: number, type: OscillatorType = 'sine', wait = 0) { if (!ctx || vol < 0.01) return; const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); }
function rush(f0: number, len: number, vol: number, rise = 0.004) { if (!ctx || vol < 0.01) return; const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(100, t + len); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.4, len); }
/** A gunshot built from the bottom up: sub drop, chest thump, crushed low blast, rolling tail. */
function boom(sub: number, len: number, bright: number, vol: number, tail: number) {
  if (!ctx || vol < 0.01) return; const t = ctx.currentTime, body = ctx.createGain(), drive = ctx.createWaveShaper(), lp = ctx.createBiquadFilter(), curve = new Float32Array(257); for (let i = 0; i < 257; i++) curve[i] = Math.tanh((i / 128 - 1) * 5); drive.curve = curve; lp.type = 'lowpass'; lp.frequency.value = bright; body.gain.value = vol; drive.connect(lp).connect(body).connect(out);
  const osc = (f: number, to: number, l: number, v: number) => { const o = ctx!.createOscillator(), g = ctx!.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + l * 0.7); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + l); o.connect(g).connect(drive); o.start(t); o.stop(t + l); };
  osc(sub * 2.6, sub, len, 1); osc(sub * 7, sub * 3, len * 0.45, 0.85);
  const air = (f0: number, f1: number, l: number, v: number, to: AudioNode) => { const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain(); s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + l); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + l); s.connect(f).connect(g).connect(to); s.start(t, Math.random() * 0.4, l); };
  air(bright * 2, 130, len * 0.6, 1.5, drive); if (tail) air(420, 60, tail, 0.5, body);
}
/** Steel caught on a shield: a hard crack, a hollow boom under it, and a bell-like ring that hangs in the hall. */
function clang(vol: number) {
  if (!ctx || vol < 0.01) return; const c = ctx, t = c.currentTime, dry = c.createGain(), wet = c.createGain(); dry.gain.value = vol; wet.gain.value = vol * 1.05; dry.connect(out); dry.connect(wet).connect(hall);
  const part = (f: number, to: number, len: number, v: number) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + Math.min(len, 0.25)); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + len); o.connect(g).connect(dry); o.start(t); o.stop(t + len); };
  part(170, 52, 1.1, 0.85); part(98, 86, 1.7, 0.36);
  // Uneven overtones make it metal rather than a musical note; near-pairs beat against each other. High ones die first.
  for (const [f, len, v] of [[294, 2.7, 0.36], [298, 2.6, 0.28], [501, 2.2, 0.28], [812, 1.8, 0.24], [818, 1.7, 0.17], [1290, 1.3, 0.27], [1940, 0.9, 0.32], [2900, 0.55, 0.3], [4400, 0.3, 0.26]] as const) part(f * 1.012, f, len, v);
  const s = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 1500; g.gain.setValueAtTime(2.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); s.connect(hp).connect(g).connect(dry); s.start(t, Math.random() * 0.4, 0.09);
}
/** Notes for bullet hits: C major pentatonic, so any run of them sounds in tune with each other and with the kill chime. */
const SCALE = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637]; let run = 0, slot = 0, ended = -9, spin = 0;
/** A tiny struck metal bar: a clean note, the uneven overtones of real metal dying off faster, and a click for the strike. It skips the main compressor so gunshots don't duck it. */
const METAL: Record<string, { oct: number; ring: number; click: number; parts: readonly (readonly [number, number, number])[] }> = {
  // Orc: thick iron. Elf: a thin silver bell. Goblin: a tin music box.
  warden: { oct: 0.5, ring: 0.8, click: 0.4, parts: [[1, 0.46, 1], [1.007, 0.26, 0.8], [2.41, 0.26, 0.5], [3.9, 0.17, 0.3], [6.1, 0.08, 0.14]] },
  stalker: { oct: 1, ring: 1.5, click: 0.14, parts: [[1, 0.5, 1], [1.003, 0.24, 1], [2.0, 0.14, 0.7], [3.01, 0.11, 0.5], [5.2, 0.05, 0.2]] },
  weaver: { oct: 1, ring: 1, click: 0.25, parts: [[1, 0.5, 1], [1.004, 0.22, 0.9], [2.756, 0.2, 0.42], [5.404, 0.08, 0.16]] },
};
function tink(f: number, vol: number, weight: number, at: number, gun = 'weaver') {
  if (!ctx || vol < 0.01) return; const c = ctx, g0 = c.createGain(), wet = c.createGain(); g0.gain.value = vol; wet.gain.value = 0.22; g0.connect(bells); g0.connect(wet).connect(hall);
  const kind = METAL[gun]!; f *= kind.oct; const cent = 1 + (Math.random() - 0.5) * 0.006, len = (0.2 + weight * 0.4) * kind.ring;
  for (const [k, v, l] of kind.parts) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = Math.min(15000, f * k * cent); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + 0.0015); g.gain.exponentialRampToValueAtTime(0.0004, at + len * l); o.connect(g).connect(g0); o.start(at); o.stop(at + len * l); }
  const s = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 5000; g.gain.setValueAtTime(kind.click, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.012); s.connect(hp).connect(g).connect(g0); s.start(at, Math.random() * 0.4, 0.012);
  if (weight > 0.6) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f / 2; q.gain.setValueAtTime(0.22 * weight, at); q.gain.exponentialRampToValueAtTime(0.0004, at + 0.3); o.connect(q).connect(g0); o.start(at); o.stop(at + 0.3); }
}
export const sfx = {
  /** A bullet hitting a fighter. Your own hits climb the scale while they keep coming, then play around its top; pellets that land together become a quick strum. */
  tink(who: 'mine' | 'me' | 'other', dmg: number, v: number, gun = 'weaver') {
    if (!ctx) return; const t = ctx.currentTime, w = Math.min(1, dmg / 40);
    if (who === 'me') { tink(SCALE[Math.floor(Math.random() * 3)]! / 2, 0.16, w, t, gun); return; } if (who === 'other') { tink(SCALE[Math.floor(Math.random() * 4)]!, 0.09 * v, w * 0.5, t, gun); return; }
    if (t - ended > 1.3) run = 0; ended = t; const top = SCALE.length, n = run < top ? run : top - 3 + [1, 0, 2, 1, 2, 0][(run - top) % 6]!; run++; slot = Math.max(t, slot + 0.032); if (slot - t > 0.25) { slot -= 0.032; return; } tink(SCALE[n]!, 0.3 + 0.16 * w, w, slot, gun);
  },
  /** Each gun keeps its deep boom, tuned to C or G, and adds the same metal its bullets ring with, in the same key as the hits. */
  shot(c: string, v: number) {
    if (!ctx || v < 0.02) return; const t = ctx.currentTime;
    if (c === 'warden') { boom(32.7, 0.5, 1500, 1.7 * v, 1.5); tink(523.3, 0.62 * v, 0.9, t + 0.012, c); tink(784, 0.34 * v, 0.6, t + 0.03, c); }
    else if (c === 'stalker') { boom(49, 0.4, 1900, 1.5 * v, 1.2); tone(784, 392, 0.09, 0.2 * v, 'triangle'); tink(523.3, 0.42 * v, 0.7, t + 0.01, c); tink(784, 0.24 * v, 0.7, t + 0.05, c); }
    else { boom(65.4, 0.14, 1300, 0.8 * v, 0); tink([523.3, 659.3, 784, 659.3][spin++ % 4]!, 0.24 * v, 0, t, c); }
  },
  deflect(v: number) { tone(980, 620, 0.12, 0.28 * v, 'triangle'); tone(190, 90, 0.1, 0.4 * v); },
  slide(v: number) { rush(620, 0.75, 0.5 * v, 0.06); },
  swing(h: boolean, v: number) { rush(h ? 800 : 1700, h ? 0.45 : 0.18, (h ? 0.5 : 0.3) * v, h ? 0.2 : 0.05); },
  hit(melee: boolean, v: number) { if (melee) { tone(130, 32, 0.22, 0.9 * v); rush(1300, 0.13, 0.7 * v); } else rush(1900, 0.05, 0.22 * v); },
  mark() { tone(1150, 900, 0.045, 0.13, 'triangle'); }, kill() { tone(520, 520, 0.09, 0.25, 'triangle'); tone(780, 780, 0.16, 0.25, 'triangle', 0.08); }, dead() { tone(300, 90, 0.6, 0.4, 'triangle'); },
  parry(v: number) { clang(v); }, cast(v: number) { tone(330, 700, 0.22, 0.25 * v, 'triangle'); }, big(v: number) { tone(80, 30, 0.6, 1 * v); rush(900, 0.5, 0.7 * v); },
  zone(us: boolean) { (us ? [392, 523, 659] : [392, 330, 262]).forEach((f, i) => tone(f, f, 0.18, 0.25, 'triangle', i * 0.1)); }, deny() { tone(190, 150, 0.09, 0.2, 'square'); }, broke() { tone(620, 160, 0.2, 0.3, 'sawtooth'); },
  butt(v: number) { tone(210, 70, 0.16, 0.55 * v); tone(690, 560, 0.2, 0.2 * v, 'triangle'); tone(1130, 980, 0.12, 0.12 * v, 'triangle'); }, sweep(v: number) { rush(1100, 0.42, 0.7 * v, 0.12); tone(120, 45, 0.3, 0.5 * v); },
  mantle(v: number) { rush(1000, 0.26, 0.4 * v, 0.08); tone(110, 70, 0.12, 0.35 * v); }, wave(v: number) { rush(900, 0.4, 0.45 * v, 0.02); }, kick(v: number) { tone(150, 60, 0.1, 0.45 * v); rush(1300, 0.16, 0.4 * v); },
  jump(again: boolean, v: number) { rush(again ? 1500 : 700, again ? 0.2 : 0.14, 0.3 * v, 0.03); if (again) tone(240, 420, 0.12, 0.1 * v); }, land(hard: number, v: number) { tone(95, 38, 0.13, (0.25 + hard * 0.4) * v); rush(500, 0.12, 0.35 * hard * v); },
  shatter(v: number) { tone(150, 34, 0.7, 0.9 * v); rush(5200, 0.4, 0.9 * v); [2300, 1720, 1380, 960, 640].forEach((f, i) => tone(f, f * 0.55, 0.32, 0.17 * v, 'triangle', i * 0.055)); },
  /** A rumble that climbs, higher with each level. */
  power(n: number, v: number) { tone(42, 60 + n * 22, 1, 0.8 * v); tone(84, 150 + n * 45, 0.85, 0.3 * v, 'sawtooth'); rush(1500 + n * 500, 1.1, 0.55 * v, 0.3); },
};

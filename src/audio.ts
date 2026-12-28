import { dirge } from './dirge';
import { anthem, RATE } from './music';
let ctx: AudioContext | undefined, out: GainNode, bells: GainNode, noise: AudioBuffer, hall: ConvolverNode, muted = false;
export function unlock() { try { if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = gain(); bells = ctx.createGain(); bells.gain.value = gain(); bells.connect(ctx.destination); { const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = 0.004; c.release.value = 0.16; out.connect(c).connect(ctx.destination); } noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // A stone hall: three seconds of fading noise that darkens as it dies away.
  const ir = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate); for (let c = 0; c < 2; c++) { const h = ir.getChannelData(c); let low = 0; for (let i = 0; i < h.length; i++) { const q = i / h.length; low += (Math.random() * 2 - 1 - low) * (0.6 - 0.5 * q); h[i] = low * (1 - q) ** 3.2; } } hall = ctx.createConvolver(); hall.buffer = ir; hall.connect(out); } if (ctx.state === 'suspended') void ctx.resume().catch(() => {}); } catch { ctx = undefined; } }
let volume = 1; const gain = () => muted ? 0 : 0.5 * volume;
export function setMuted(m: boolean) { muted = m; if (ctx) out.gain.value = bells.gain.value = gain(); level(); }
/** Overall loudness, 0 to 1. Squared, so the slider sounds even along its length. */
export function setVolume(v: number) { volume = v * v; if (ctx) out.gain.value = bells.gain.value = gain(); level(); }
function tone(a: number, b: number, len: number, vol: number, type: OscillatorType = 'sine', wait = 0) { if (!ctx || vol < 0.01) return; const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); }
function rush(f0: number, len: number, vol: number, rise = 0.004) { if (!ctx || vol < 0.01) return; const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(100, t + len); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.4, len); }
/** Steel caught on a shield: a hard crack, a hollow boom under it, and a bell-like ring that hangs in the hall. */
function clang(vol: number) {
  if (!ctx || vol < 0.01) return; const c = ctx, t = c.currentTime, dry = c.createGain(), wet = c.createGain(); dry.gain.value = vol; wet.gain.value = vol * 1.05; dry.connect(out); dry.connect(wet).connect(hall);
  const part = (f: number, to: number, len: number, v: number) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + Math.min(len, 0.25)); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + len); o.connect(g).connect(dry); o.start(t); o.stop(t + len); };
  part(170, 52, 1.1, 0.85); part(98, 86, 1.7, 0.36);
  // Uneven overtones make it metal rather than a musical note; near-pairs beat against each other. High ones die first.
  for (const [f, len, v] of [[294, 2.7, 0.36], [298, 2.6, 0.28], [501, 2.2, 0.28], [812, 1.8, 0.24], [818, 1.7, 0.17], [1290, 1.3, 0.27], [1940, 0.9, 0.32], [2900, 0.55, 0.3], [4400, 0.3, 0.26]] as const) part(f * 1.012, f, len, v);
  const s = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 1500; g.gain.setValueAtTime(2.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); s.connect(hp).connect(g).connect(dry); s.start(t, Math.random() * 0.4, 0.09);
}
/** Notes for bullet hits, an octave lower than they began, as the owner asked: C major pentatonic, so any run of them sounds in tune with each other and with the kill chime. */
const SCALE = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5]; let run = 0, slot = 0, ended = -9, spin = 0;
/** A tiny struck metal bar: a clean note, the uneven overtones of real metal dying off faster, and a click for the strike. It skips the main compressor so gunshots don't duck it. */
const METAL: Record<string, { oct: number; ring: number; click: number; parts: readonly (readonly [number, number, number])[] }> = {
  // Orc: thick iron. Elf: a thin silver bell. Human: a tin music box.
  orc: { oct: 0.5, ring: 0.8, click: 0.4, parts: [[1, 0.46, 1], [1.007, 0.26, 0.8], [2.41, 0.26, 0.5], [3.9, 0.17, 0.3], [6.1, 0.08, 0.14]] },
  elf: { oct: 1, ring: 1.5, click: 0.14, parts: [[1, 0.5, 1], [1.003, 0.24, 1], [2.0, 0.14, 0.7], [3.01, 0.11, 0.5], [5.2, 0.05, 0.2]] },
  human: { oct: 1, ring: 1, click: 0.25, parts: [[1, 0.5, 1], [1.004, 0.22, 0.9], [2.756, 0.2, 0.42], [5.404, 0.08, 0.16]] },
};
function tink(f: number, vol: number, weight: number, at: number, gun = 'human') {
  if (!ctx || vol < 0.01) return; const c = ctx, g0 = c.createGain(), wet = c.createGain(); g0.gain.value = vol; wet.gain.value = 0.22; g0.connect(bells); g0.connect(wet).connect(hall);
  const kind = METAL[gun]!; f *= kind.oct; const cent = 1 + (Math.random() - 0.5) * 0.006, len = (0.2 + weight * 0.4) * kind.ring;
  for (const [k, v, l] of kind.parts) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = Math.min(15000, f * k * cent); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + 0.0015); g.gain.exponentialRampToValueAtTime(0.0004, at + len * l); o.connect(g).connect(g0); o.start(at); o.stop(at + len * l); }
  const s = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 5000; g.gain.setValueAtTime(kind.click, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.012); s.connect(hp).connect(g).connect(g0); s.start(at, Math.random() * 0.4, 0.012);
  if (weight > 0.6) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f / 2; q.gain.setValueAtTime(0.22 * weight, at); q.gain.exponentialRampToValueAtTime(0.0004, at + 0.3); o.connect(q).connect(g0); o.start(at); o.stop(at + 0.3); }
}
/** The block's struck steel, tuned: the same uneven overtones and hall, but starting from any note and as short as needed. `thud` is the weight under it. */
function forge(f: number, vol: number, len: number, thud: number, crack: number, wet = 0.5, wait = 0) {
  if (!ctx || vol < 0.01) return; const c = ctx, t = c.currentTime + wait, dry = c.createGain(), w = c.createGain(); dry.gain.value = vol; w.gain.value = wet; dry.connect(out); dry.connect(w).connect(hall);
  const part = (a: number, b: number, l: number, v: number) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + Math.min(l, 0.2)); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + l); o.connect(g).connect(dry); o.start(t); o.stop(t + l); };
  if (thud) part(thud * 2.6, thud, 0.16 + len * 0.3, 0.5); for (const [k, l, v] of [[1, 1, 0.4], [1.007, 0.95, 0.26], [1.704, 0.8, 0.2], [2.762, 0.66, 0.24], [4.39, 0.48, 0.24], [6.6, 0.33, 0.2], [9.86, 0.2, 0.14]] as const) if (f * k < 9000) part(f * k * 1.01, f * k, len * l, v);
  const s = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 1500; g.gain.setValueAtTime(crack, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); s.connect(hp).connect(g).connect(dry); s.start(t, Math.random() * 0.4, 0.05);
}
/** Metal drawn through the air: a note that swells and stops where the blow begins. */
function draw(f: number, vol: number, len: number) { if (!ctx || vol < 0.01) return; const c = ctx, t = c.currentTime; for (const [k, v] of [[1, 0.5], [1.006, 0.4], [2.762, 0.26], [4.39, 0.12]] as const) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * k * 0.97, t); o.frequency.exponentialRampToValueAtTime(f * k, t + len); g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + len); g.gain.exponentialRampToValueAtTime(0.0005, t + len + 0.07); o.connect(g); g.connect(out); g.connect(hall); o.start(t); o.stop(t + len + 0.08); } }
/** Something small and solid flying off: a narrow band of air that falls in pitch as it leaves. */
function zip(from: number, to: number, len: number, vol: number, q = 2.5) { if (!ctx || vol < 0.01) return; const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.4, len); }
/** A voice in a far choir: a warm reedy note through the shape of an open mouth, swelling in and hanging in the hall. */
function sing(f: number, vol: number, len: number, wait = 0) {
  if (!ctx || vol < 0.01) return; const c = ctx, t = c.currentTime + wait, g = c.createGain(), wet = c.createGain(), sway = c.createOscillator(), deep = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.3); g.gain.setValueAtTime(vol, t + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0005, t + len); wet.gain.value = 0.9; g.connect(out); g.connect(wet).connect(hall); sway.frequency.value = 5.1; deep.gain.value = f * 0.006; sway.connect(deep); sway.start(t); sway.stop(t + len);
  const mouth = ([[800, 2.2, 1], [1150, 4, 0.7], [2800, 5, 0.25]] as const).map(([at, q, v]) => { const b = c.createBiquadFilter(), k = c.createGain(); b.type = 'bandpass'; b.frequency.value = at; b.Q.value = q; k.gain.value = v; b.connect(k).connect(g); return b; }); for (const off of [0.996, 1, 1.005]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * off; deep.connect(o.frequency); for (const b of mouth) o.connect(b); o.start(t); o.stop(t + len); }
}
/** A plucked string: bright at first, quickly warm. Kept for kills and assists, so they stand apart from all the metal. */
function pluck(f: number, vol: number, len: number, wait = 0) {
  if (!ctx) return; const c = ctx, t = c.currentTime + wait, lp = c.createBiquadFilter(), g = c.createGain(), wet = c.createGain(); lp.type = 'lowpass'; lp.Q.value = 1.5; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(f * 1.4, t + len * 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + len); wet.gain.value = 0.35; lp.connect(g); g.connect(bells); g.connect(wet).connect(hall);
  for (const k of [0.997, 1.003]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * k; o.connect(lp); o.start(t); o.stop(t + len); }
}
/** A soft, deep drum. */
function drum(f: number, vol: number, wait = 0) { if (!ctx) return; const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f * 2.4, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.34); o.connect(g).connect(bells); o.start(t); o.stop(t + 0.35); }
let struck = -9, tinged = -9, tings = 0, headed = -9; /** Each class strikes in its own octave: iron low, silver and tin higher. */ const PITCH: Record<string, number> = { orc: 0.5, elf: 1, human: 1 };
// ---- Music, under everything else.
export type Tune = 'anthem' | 'raid' | 'fury';
/** The raid's music is two versions of the same bars, started together, so it can grow furious without missing a beat. */
type Song = 'anthem' | 'raid'; const scores: Partial<Record<Song, Promise<AudioBuffer[]>>> = {};
let playing: { song: Song; s: AudioBufferSourceNode[]; g: GainNode[] } | null = null, wanted: Tune | null = null, near = true, loud = 0.36;
/** Mixed once, a bar at a time between frames, then looped. */
async function compose(c: BaseAudioContext, song: Song) { let last = performance.now(); const rest = async () => { if (performance.now() - last < 9) return; await new Promise(f => setTimeout(f)); last = performance.now(); }, all = song === 'anthem' ? [await anthem(rest)] : Object.values(await dirge(rest)); return all.map(([l, r]) => { const b = c.createBuffer(2, l.length, RATE); b.copyToChannel(l as Float32Array<ArrayBuffer>, 0); b.copyToChannel(r as Float32Array<ArrayBuffer>, 1); return b; }); }
const level = () => { if (ctx && playing) for (const [n, g] of playing.g.entries()) g.gain.setTargetAtTime(playing.g.length > 1 && n !== +(wanted === 'fury') ? 0 : gain() * 2 * loud * (near ? 1 : 0.45), ctx.currentTime, 0.25); };
/** How loud the music is next to everything else, 0 to 1. The main volume applies on top. */
export function setMusic(v: number) { loud = v * v; level(); }
/** Called every frame: what to play, if there is a match to play over, and whether the player is in it or in the menu, where the tune drops back. */
export function music(tune: Tune | null, close: boolean) {
  if (!ctx) return; if (close !== near) { near = close; level(); } if (tune === wanted) return; wanted = tune; const c = ctx, song: Song | null = tune && (tune === 'anthem' ? 'anthem' : 'raid');
  if (playing && playing.song !== song) { const { s, g } = playing; playing = null; for (const q of g) q.gain.setTargetAtTime(0, c.currentTime, 0.3); for (const q of s) q.stop(c.currentTime + 1.6); } if (!song) return; if (playing) { level(); return; }
  (scores[song] ??= compose(c, song)).then(list => { if (!wanted || playing || (wanted === 'anthem') !== (song === 'anthem')) return; const at = c.currentTime + 0.05, all = list.map(b => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(c.destination); s.start(at); return { s, g }; }); playing = { song, s: all.map(q => q.s), g: all.map(q => q.g) }; level(); }).catch(() => { /* no music is better than no game */ });
}
/** Bends a sound until it is flat on top: the bite of the Orc's gun. */
const BITE = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 4.5));
/** The Skullsplitter, both barrels: two cracks of shot tearing the air a blink apart, a punch in the chest, the dragon's bark behind it, a low iron bell in the hall, and then the breech worked for the next one, clack-clack. No powder boom: the weight is iron and the voice is the beast's. */
function blast(v: number, t: number) {
  const c = ctx!, dry = c.createGain(), wet = c.createGain(), bite = c.createWaveShaper(), top = c.createBiquadFilter(); dry.gain.value = 0.85 * v; wet.gain.value = 0.4; bite.curve = BITE; top.type = 'lowpass'; top.frequency.value = 5200; bite.connect(top).connect(dry); dry.connect(out); dry.connect(wet).connect(hall);
  const env = (at: number, vol: number, len: number, rise = 0.0015) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + rise); g.gain.exponentialRampToValueAtTime(0.0004, at + len); return g; }, k = 1 + (Math.random() - 0.5) * 0.05;
  for (const [w, vol] of [[0, 0.55], [0.021, 0.4]] as const) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = env(t + w, vol, 0.17); s.buffer = noise; f.type = 'bandpass'; f.Q.value = 0.55; f.frequency.setValueAtTime(3000 * k, t + w); f.frequency.exponentialRampToValueAtTime(260, t + w + 0.13); s.connect(f).connect(g).connect(bite); s.start(t + w, Math.random() * 0.4, 0.18); }
  { const o = c.createOscillator(), g = env(t, 0.95, 0.24); o.frequency.setValueAtTime(230 * k, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.09); o.connect(g).connect(dry); o.start(t); o.stop(t + 0.25); }
  // The bark: a rough low voice through a throat that opens and shuts.
  { const at = t + 0.025, throat = c.createBiquadFilter(), g = env(at, 0.85, 0.85, 0.03), rough = c.createGain(), lfo = c.createOscillator(), deep = c.createGain(), loud = c.createGain(); throat.type = 'bandpass'; throat.Q.value = 2.2; throat.frequency.setValueAtTime(420, at); throat.frequency.linearRampToValueAtTime(980 * k, at + 0.07); throat.frequency.exponentialRampToValueAtTime(260, at + 0.4); rough.gain.value = 0.6; lfo.type = 'triangle'; lfo.frequency.value = 37; deep.gain.value = 0.4; lfo.connect(deep).connect(rough.gain); lfo.start(at); lfo.stop(at + 0.86);
    for (const f of [65.4, 98.6]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.5 * k, at); o.frequency.exponentialRampToValueAtTime(f, at + 0.35); o.connect(rough); o.start(at); o.stop(at + 0.86); } loud.gain.value = 1.7; rough.connect(throat).connect(g).connect(loud).connect(dry); }
  forge(130.8, 0.42 * v, 0.8, 49, 0.5, 0.6, 0.004); tink(784, 0.26 * v, 0.6, t + 0.03, 'orc'); tink(523.3, 0.28 * v, 0.6, t + 0.06, 'orc');
  forge(392, 0.34 * v, 0.09, 98, 0.9, 0.15, 0.4); forge(523.3, 0.42 * v, 0.12, 130.8, 1.1, 0.2, 0.52);
}
/** The iron ball: a real cannon, which the owner asked for, the one gunpowder sound in the game. A crack as the powder catches, a blast that shoves the air, the pressure dropping away under it, the ball tearing off, and the thunder of it rolling back from the hills. */
function cannon(v: number, t: number) {
  const c = ctx!, dry = c.createGain(), wet = c.createGain(), bite = c.createWaveShaper(), k = 1 + (Math.random() - 0.5) * 0.06; dry.gain.value = 0.8 * v; wet.gain.value = 0.55; bite.curve = BITE; bite.connect(dry); dry.connect(out); dry.connect(wet).connect(hall);
  /** Noise through a falling low pass, swelling in `rise` and gone after `len`. */
  const roar = (at: number, from: number, to: number, len: number, vol: number, rise: number, into: AudioNode) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = 0.8 + Math.random() * 0.3; f.type = 'lowpass'; f.Q.value = 0.4; f.frequency.setValueAtTime(from * k, at); f.frequency.exponentialRampToValueAtTime(to, at + len * 0.7); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + rise); g.gain.exponentialRampToValueAtTime(0.0005, at + len); s.connect(f).connect(g).connect(into); s.start(at, Math.random() * 0.5); s.stop(at + len); };
  roar(t, 9000, 1500, 0.05, 0.5, 0.0008, dry); roar(t + 0.003, 2400, 90, 0.55, 0.6, 0.004, bite); roar(t + 0.02, 420, 60, 1.1, 0.9, 0.02, dry);
  { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(125 * k, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.28); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1.1, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.75); o.connect(g).connect(dry); o.start(t); o.stop(t + 0.76); }
  for (const [w, vol, len] of [[0.26, 0.34, 0.7], [0.47, 0.24, 0.9], [0.8, 0.15, 1.2]] as const) roar(t + w * k, 300, 70, len, vol, 0.07, dry); zip(1500, 500, 0.4, 0.5 * v, 1.6);
}
export const sfx = {
  /** A bullet hitting a fighter. Your own hits climb the scale while they keep coming, then play around its top; pellets that land together become a quick strum. */
  /** Your headshot: a high fifth struck on silver, on top of the hit's own tink. */
  head() { if (!ctx) return; const t = ctx.currentTime; if (t - headed < 0.06) return; headed = t; tink(1046.5, 0.4, 0.8, t + 0.012, 'elf'); tink(1568, 0.34, 0.8, t + 0.05, 'elf'); },
  tink(who: 'mine' | 'me' | 'other', dmg: number, v: number, gun = 'human') {
    if (!ctx) return; const t = ctx.currentTime, w = Math.min(1, dmg / 52);
    if (who === 'me') { tink(SCALE[Math.floor(Math.random() * 3)]! / 2, 0.16, w, t, gun); return; } if (who === 'other') { tink(SCALE[Math.floor(Math.random() * 4)]!, 0.09 * v, w * 0.5, t, gun); return; }
    if (t - ended > 1.3) run = 0; ended = t; const top = SCALE.length, n = run < top ? run : top - 3 + [1, 0, 2, 1, 2, 0][(run - top) % 6]!; run++; slot = Math.max(t, slot + 0.032); if (slot - t > 0.25) { slot -= 0.032; return; } tink(SCALE[n]!, 0.3 + 0.16 * w, w, slot, gun);
  },
  /** The Orc's gun is a dragon barking iron. The other two throw something light: mostly the snap that sends it and the air it cuts, with a touch of their own metal in the hits' key. */
  shot(c: string, v: number, alt = false) {
    if (!ctx || v < 0.02) return; const t = ctx.currentTime;
    // The other fire. Orc: see `cannon`. Elf: three strings let go almost together. Human: a long ray with a bell chord in it.
    if (alt) { if (c === 'orc') { cannon(v, t); } else if (c === 'elf') for (const [i, f] of [784, 880, 1174.7].entries()) { zip(5600 + i * 500, 1200, 0.22, 0.75 * v, 3); tone(f, f / 2, 0.05, 0.2 * v, 'triangle', i * 0.022); tink(f, 0.1 * v, 0.25, t + 0.006 + i * 0.022, c); } else { zip(3400, 7200, 0.3, 0.9 * v, 2.4); for (const [i, f] of [523.3, 784, 1318.5].entries()) tink(f, 0.2 * v, 0.6, t + i * 0.018, c); tone(523.3, 1046.5, 0.18, 0.2 * v, 'triangle'); } return; }
    // Orc: see `blast`. Elf: a taut string and a long whistle through the air. Human: quick little flicks that still play a tune.
    if (c === 'orc') { blast(v, t); }
    else if (c === 'elf') { zip(6200, 1300, 0.26, 1.5 * v, 3); zip(2600, 900, 0.05, 1 * v, 1.2); tone(784, 392, 0.055, 0.42 * v, 'triangle'); tone(196, 130.8, 0.07, 0.26 * v); tink(1174.7, 0.13 * v, 0.25, t + 0.006, c); }
    else { const f = [523.3, 784, 659.3, 880, 784, 587.3, 659.3, 784][spin++ % 8]!; zip(5200 + f, 1900, 0.075, 0.95 * v, 2); tone(f, f / 2, 0.035, 0.3 * v, 'triangle'); tink(f * 2, 0.09 * v, 0, t, c); }
  },
  /** A bullet turned by a raised block: a small ting of the block's own steel, in the hits' key. Pellets that land together become two or three quick ones. */
  ting(v: number) { if (!ctx) return; const t = ctx.currentTime; if (t - tinged > 0.05) { tinged = t; tings = 0; } if (tings > 2) return; const f = [784, 659.3, 880, 587.3][Math.floor(Math.random() * 4)]!; forge(f, 0.45 * v / (1 + tings * 0.4), 0.3, 0, 0.55, 0.3, tings++ * 0.03); },
  /** A perfect block: two clear silver bells an octave apart, over whatever it stopped. */
  perfect(v: number) { if (!ctx) return; const t = ctx.currentTime; tink(1568, 0.8 * v, 0.7, t + 0.02, 'elf'); tink(3136, 0.5 * v, 0.7, t + 0.075, 'elf'); },
  deflect(v: number) { tone(980, 620, 0.12, 0.28 * v, 'triangle'); tone(190, 90, 0.1, 0.4 * v); },
  slide(v: number) { rush(620, 0.75, 0.5 * v, 0.06); },
  /** A light swing is a quick flick of air and metal, higher with each one in a chain. A heavy one swells for as long as its wind-up. */
  swing(h: boolean, c: string, n: number, v: number) { const f = PITCH[c]!; if (h) { rush(700, 0.5, 0.26 * v, 0.4); draw(261.6 * f, 0.3 * v, 0.46); } else { rush(1900 + n * 400, 0.17, 0.26 * v, 0.1); draw([523.3, 659.3, 784][n]! * f, 0.13 * v, 0.14); } },
  /** A heavy has started: three quick bars rising G, D, G over a short strike of the block's steel. This is the cue to raise a shield, so nothing else rises this way. */
  cue(v: number) { if (!ctx) return; const t = ctx.currentTime; forge(392, 0.5 * v, 0.4, 0, 0.8, 0.35); [784, 1174.7, 1568].forEach((f, i) => tink(f, (0.42 + i * 0.06) * v, 0.5, t + i * 0.065, 'elf')); },
  /** A heavy being charged: one low bar struck again and again, a little harder each time. */
  charge(n: number, c: string, v: number) { if (!ctx) return; tink(261.6 * PITCH[c]!, (0.16 + n * 0.05) * v, 0.35 + n * 0.1, ctx.currentTime, c); },
  /** A charged heavy let go: a long sweep of air with iron under it, bigger with the charge. */
  smash(p: number, c: string, v: number) { rush(820, 0.24 + 0.2 * p, (0.24 + 0.2 * p) * v, 0.02); forge(196 * PITCH[c]!, (0.2 + 0.3 * p) * v, 0.4 + 0.3 * p, 49, 0.8, 0.35); },
  /** A blow landing. Light: a short bright strike that climbs C, E, G along the chain. Heavy: deep steel with a chord struck over it. */
  strike(h: boolean, c: string, n: number, v: number) {
    if (!ctx) return; const t = ctx.currentTime, f = PITCH[c]!; if (t - struck < 0.03) return; struck = t;
    if (h) { forge(294 * f, 0.8 * v, 1.1, 41.2, 1.7, 0.6); [523.3, 784, 1046.5].forEach((q, i) => tink(q, 0.34 * v, 0.9, t + 0.008 + i * 0.034, c)); }
    else { const k = [1, 1.26, 1.5][n]!; forge(392 * f * k, (0.5 + n * 0.08) * v, 0.26 + n * 0.12, 82.4, 1, 0.3); tink(1046.5 * k, (0.34 + n * 0.05) * v, 0.45 + n * 0.2, t + 0.004, c); }
  },
  sample() { if (ctx) tink(1046.5, 0.4, 0.6, ctx.currentTime); },
  hit(v: number) { rush(1900, 0.05, 0.22 * v); },
  mark() { tone(1150, 900, 0.045, 0.13, 'triangle'); }, 
  /** A kill: two drum beats and a string chord that lands home. Kills in a row add a run of higher notes on the end. */
  kill(n = 1) { drum(65.4, 0.75); drum(65.4, 0.95, 0.1); pluck(392, 0.2, 0.3); [261.6, 523.3, 659.3, 784].forEach((f, i) => pluck(f, 0.2, 1.1, 0.1 + i * 0.012)); [1046.5, 1174.7, 1318.5, 1568].slice(0, Math.min(4, n - 1)).forEach((f, i) => pluck(f, 0.19, 0.8, 0.2 + i * 0.075)); },
  /** An assist: the same strings, smaller. */
  assist() { drum(98, 0.35); pluck(392, 0.13, 0.35); pluck(587.3, 0.13, 0.6, 0.07); },
  dead() { tone(300, 90, 0.6, 0.4, 'triangle'); },
  /** A full charge biting into a block: a deep iron bar under the clang. */
  crush(v: number) { forge(98, 0.4 * v, 0.9, 41.2, 1, 0.5, 0.02); },
  /** Thrown into stone or onto the ground by a Charge: a low iron body and a dull knock. */
  /** Double-edged Faith: a long blade drawn through the air. */ edge(v: number) { if (!ctx || v < 0.02) return; v *= 1.9; const t = ctx.currentTime; rush(2600, 0.55, 0.45 * v, 0.03); tink(784, 0.3 * v, 0.7, t); tink(1046.5, 0.26 * v, 0.9, t + 0.05); tink(1568, 0.16 * v, 1.1, t + 0.1); },
  /** Judgment begins: a choir rises. */ judged(v: number) { if (!ctx || v < 0.02) return; forge(196, 0.3 * v, 1.6, 0, 0.2, 0.9); [261.6, 392, 587.3].forEach((f, n) => sing(f, 0.2 * v, 2.2, n * 0.12)); },
  /** The sword of judgment falls: the biggest struck steel in the game. */ smite(v: number) { if (!ctx || v < 0.02) return; v *= 0.5; const t = ctx.currentTime; clang(0.5 * v); forge(65.4, 0.85 * v, 3, 41, 0.9, 1); forge(130.8, 0.5 * v, 2.4, 0, 0.6, 0.9); [523.3, 392, 523.3, 784].forEach((f, n) => sing(f, 0.12 * v, 1.6, n * 0.03)); [1046.5, 1568, 2093].forEach((f, n) => tink(f, 0.24 * v, 1, t + n * 0.04, 'elf')); },
  /** Dark Night: the heal's bell and choir turned over, an octave down and sinking, with a toll under them. */ night(v: number) { if (!ctx || v < 0.02) return; const t = ctx.currentTime; forge(65.4, 0.75 * v, 2.8, 0, 0.2, 1); forge(110, 0.4 * v, 2.2, 0, 0.15, 1, 0.22); [220, 196, 130.8].forEach((f, n) => sing(f, 0.24 * v, 1.8, n * 0.22)); [880, 784, 587.3, 440].forEach((f, n) => tink(f, 0.2 * v, 1, t + 0.05 + n * 0.13)); },
  /** The Human's heal: a deep bell, a choir on an open chord, and small bells climbing over it. */ grace(v: number) { if (!ctx || v < 0.02) return; v *= 1.6; const t = ctx.currentTime; forge(261.6, 0.32 * v, 1.9, 0, 0.12, 0.9); [261.6, 392, 523.3, 659.3].forEach((f, n) => sing(f, (0.2 - n * 0.025) * v, 1.9, n * 0.05)); [523.3, 784, 1046.5, 1318.5, 1568].forEach((f, n) => tink(f, (0.3 - n * 0.03) * v, 1, t + 0.06 + n * 0.09, 'elf')); },
  /** Final Dawn: a great bell and a rising peal, all struck metal. */ dawn(v: number) { if (!ctx || v < 0.02) return; const t = ctx.currentTime; forge(65.4, 0.7 * v, 2.6, 0, 0.3, 0.9); forge(130.8, 0.5 * v, 2.2, 0, 0.3, 0.8, 0.05); [261.6, 392, 523.3, 659.3, 784, 1046.5].forEach((f, n) => tink(f, 0.3 * v, 1.1, t + 0.1 + n * 0.11)); },
  crash(v: number) { forge(130.8, 0.6 * v, 0.6, 49, 0.9, 0.6); forge(196, 0.24 * v, 0.35, 0, 0.4, 0.4, 0.02); rush(800, 0.2, 0.45 * v, 0.006); },
  block(v: number) { clang(v); }, cast(v: number) { tone(330, 700, 0.22, 0.25 * v, 'triangle'); }, big(v: number) { tone(80, 30, 0.6, 1 * v); rush(900, 0.5, 0.7 * v); },
  /** A great iron bell, low in the same key: the demons wake, or grow angry. */
  /** The pit lord's voice: a low growl that opens and closes like a throat, over his bell. */
  roar(v: number) {
    if (!ctx || v < 0.02) return; const c = ctx, t = c.currentTime, g = c.createGain(), mouth = c.createBiquadFilter(), wet = c.createGain(); mouth.type = 'bandpass'; mouth.Q.value = 1.6; mouth.frequency.setValueAtTime(260, t); mouth.frequency.linearRampToValueAtTime(760, t + 0.4); mouth.frequency.exponentialRampToValueAtTime(210, t + 1.9);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1.5 * v, t + 0.16); g.gain.setValueAtTime(1.5 * v, t + 0.9); g.gain.exponentialRampToValueAtTime(0.001, t + 2); wet.gain.value = 0.7; mouth.connect(g); g.connect(out); g.connect(wet).connect(hall);
    for (const [f, a] of [[65.4, 0.5], [67.2, 0.4], [98.6, 0.3], [49, 0.4]] as const) { const o = c.createOscillator(), q = c.createGain(), shake = c.createOscillator(), deep = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.8, t); o.frequency.linearRampToValueAtTime(f * 1.25, t + 0.45); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 2); shake.frequency.value = 23 + f / 9; deep.gain.value = f * 0.1; shake.connect(deep).connect(o.frequency); q.gain.value = a; o.connect(q).connect(mouth); for (const s of [o, shake]) { s.start(t); s.stop(t + 2.05); } }
    const s = c.createBufferSource(), q = c.createGain(); s.buffer = noise; s.loop = true; q.gain.value = 0.35; s.connect(q).connect(mouth); s.start(t); s.stop(t + 2);
  },
  /** The Orc's thrown axe: iron turning over in the air, then biting. */
hurl(v: number, hit: boolean) { if (!ctx || v < 0.02) return; const t = ctx.currentTime; if (hit) { forge(196, 0.7 * v, 0.5, 49, 0.7, 0.5); tink(523.3, 0.34 * v, 0.4, t + 0.01, 'orc'); tink(784, 0.24 * v, 0.35, t + 0.04, 'orc'); } else { rush(1300, 0.3, 0.36 * v, 0.08); for (let n = 0; n < 4; n++) tink([523.3, 659.3, 784, 1046.5][n]!, 0.1 * v, 0.07, t + 0.03 + n * 0.075, 'orc'); } },
  /** Rock grinding out of the ground. */
  stone(v: number) { tone(65.4, 49, 0.45, 0.8 * v); rush(520, 0.5, 0.9 * v, 0.06); forge(196, 0.3 * v, 0.25, 0.4, 0.3, 0.3); },
  /** One beat of great wings: just the air they move. */
  flap(v: number) { rush(420, 0.34, 0.8 * v, 0.09); },
  /** The Human's wings: a great soft beat of air, and for the fall a bright chord struck as she lands. */ seraph(fall: boolean, v: number) { if (!ctx || v < 0.02) return; rush(fall ? 900 : 620, fall ? 0.5 : 0.32, (fall ? 0.5 : 0.42) * v, 0.04); for (const f of fall ? [392, 523.25, 784, 1046.5] : [659.25, 987.77 * 0.8909]) tone(f, f * 0.998, fall ? 1.1 : 0.5, (fall ? 0.13 : 0.08) * v); if (fall) tone(98, 65.4, 0.5, 0.5 * v); },
  /** A stab of the boss's rite: a low bell a step deeper each time, under a wet tearing rush. */ rite(n: number, v: number) { const f = [130.8, 98, 65.4][n]!; for (const [k, l, a] of [[1, 2.4, 0.6], [2.4, 1.6, 0.2], [2.98, 1.1, 0.12]] as const) tone(f * k, f * k * 0.994, l, a * v); rush(420 + n * 60, 0.75, 0.6 * v, 0.02); rush(1900, 0.3, 0.2 * v, 0.1); },
  gong(v: number) { for (const [f, l, a] of [[65.4, 3.2, 0.7], [98, 2.6, 0.34], [156.8, 1.9, 0.26], [181, 1.4, 0.2], [262, 1.1, 0.16], [418, 0.6, 0.1]] as const) tone(f, f * 0.995, l, a * v); rush(700, 0.35, 0.4 * v); },
  zone(us: boolean) { (us ? [392, 523, 659] : [392, 330, 262]).forEach((f, i) => tone(f, f, 0.18, 0.25, 'triangle', i * 0.1)); }, deny() { tone(190, 150, 0.09, 0.2, 'square'); }, broke() { tone(620, 160, 0.2, 0.3, 'sawtooth'); },
  /** One bolt of the Elf's ultimate: a sharp cut of air with a light bar of the block's steel in it, climbing the scale as the volley goes on. */
  star(n: number, v: number) { if (!ctx) return; zip(5200, 900, 0.09, 0.5 * v); tink([523.3, 587.3, 659.3, 784, 880, 1046.5][n >> 1]!, 0.3 * v, 0.35, ctx.currentTime, 'elf'); },
  sweep(v: number) { rush(1100, 0.42, 0.7 * v, 0.12); tone(120, 45, 0.3, 0.5 * v); },
  mantle(v: number) { rush(1000, 0.26, 0.4 * v, 0.08); tone(110, 70, 0.12, 0.35 * v); }, wave(v: number) { rush(900, 0.4, 0.45 * v, 0.02); }, kick(v: number) { tone(150, 60, 0.1, 0.45 * v); rush(1300, 0.16, 0.4 * v); },
  airdash(v: number) { rush(1700, 0.22, 0.4 * v, 0.03); },
  jump(again: boolean, v: number) { rush(again ? 1500 : 700, again ? 0.2 : 0.14, 0.3 * v, 0.03); if (again) tone(240, 420, 0.12, 0.1 * v); }, land(hard: number, v: number) { tone(95, 38, 0.13, (0.25 + hard * 0.4) * v); rush(500, 0.12, 0.35 * hard * v); },
  shatter(v: number) { tone(150, 34, 0.7, 0.9 * v); rush(5200, 0.4, 0.9 * v); [2300, 1720, 1380, 960, 640].forEach((f, i) => tone(f, f * 0.55, 0.32, 0.17 * v, 'triangle', i * 0.055)); },
  /** A rumble that climbs, higher with each level. */
};

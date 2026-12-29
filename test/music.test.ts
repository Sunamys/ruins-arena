import test from 'node:test'; import assert from 'node:assert/strict';
import { anthem, BARS, METER, RATE, SONG, STEP } from '../src/music.ts';
test('the match music fills its loop, never clips, and joins up without a click', async () => {
  const t = performance.now(); let bars = 0; const [l, r] = await anthem(() => { bars++; }); const took = performance.now() - t; assert.equal(l.length, SONG); assert.ok(took < 6000, `${took}`); assert.ok(bars > BARS);
  let peak = 0, step = 0; for (let i = 0; i < SONG; i++) { peak = Math.max(peak, Math.abs(l[i]!), Math.abs(r[i]!)); step = Math.max(step, Math.abs(l[i]! - l[(i || SONG) - 1]!)); } assert.ok(peak > 0.3 && peak < 1, String(peak)); assert.ok(Math.abs(l[0]! - l[SONG - 1]!) < step / 2);
  for (let bar = 0; bar < BARS; bar++) { let sum = 0; const n = Math.round(METER * STEP * RATE); for (let i = 0; i < n; i++) sum += (l[bar * n + i] ?? 0) ** 2; assert.ok(Math.sqrt(sum / n) > 0.03, `bar ${bar} is silent`); } console.log(`${took.toFixed(0)} ms, peak ${peak.toFixed(2)}`); });
import { BAR, DIRGE, dirge } from '../src/dirge.ts';
test('the raid music has two versions of the same length, no silence, no clipping, no click at the join, and the second is louder', async () => {
  const { calm, fury } = await dirge(), loud = (s: Float32Array, i = 0, n = s.length) => { let t = 0; for (let k = i; k < i + n; k++) t += s[k]! ** 2; return Math.sqrt(t / n); };
  for (const side of [...calm, ...fury]) { assert.equal(side.length, DIRGE); let peak = 0, step = 0; for (let i = 0; i < DIRGE; i++) { peak = Math.max(peak, Math.abs(side[i]!)); step = Math.max(step, Math.abs(side[i]! - side[(i || DIRGE) - 1]!)); } assert.ok(peak > 0.3 && peak < 1, String(peak)); assert.ok(Math.abs(side[0]! - side[DIRGE - 1]!) < step / 2); for (let b = 0; b < 32; b++) assert.ok(loud(side, Math.floor(b * BAR * RATE), Math.floor(BAR * RATE)) > 0.03, `bar ${b}`); }
  assert.ok(loud(fury[0]) > loud(calm[0]) * 1.35); });

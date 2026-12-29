import test from 'node:test'; import assert from 'node:assert/strict';
import { anthem, BARS, METER, RATE, SONG, STEP } from '../src/music.ts';
test('the match music fills its loop, never clips, and joins up without a click', async () => {
  const t = performance.now(); let bars = 0; const [l, r] = await anthem(() => { bars++; }); const took = performance.now() - t; assert.equal(l.length, SONG); assert.ok(took < 6000, `${took}`); assert.ok(bars > BARS);
  let peak = 0, step = 0; for (let i = 0; i < SONG; i++) { peak = Math.max(peak, Math.abs(l[i]!), Math.abs(r[i]!)); step = Math.max(step, Math.abs(l[i]! - l[(i || SONG) - 1]!)); } assert.ok(peak > 0.3 && peak < 1, String(peak)); assert.ok(Math.abs(l[0]! - l[SONG - 1]!) < step / 2);
  for (let bar = 0; bar < BARS; bar++) { let sum = 0; const n = Math.round(METER * STEP * RATE); for (let i = 0; i < n; i++) sum += (l[bar * n + i] ?? 0) ** 2; assert.ok(Math.sqrt(sum / n) > 0.03, `bar ${bar} is silent`); } console.log(`${took.toFixed(0)} ms, peak ${peak.toFixed(2)}`); });

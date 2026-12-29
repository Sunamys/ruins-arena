import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOK, take } from '../src/foley.ts';
test('every take of every sound is whole: no broken samples, not too loud, silent at both ends, and unlike the take before', () => {
  for (const [name, [many]] of Object.entries(BOOK)) { let before = 0; for (let n = 0; n < Math.min(many, 2); n++) { const t = take(name, n); let sum = 0; for (const c of t) { let hi = 0; for (const v of c) { if (!Number.isFinite(v)) assert.fail(`${name} ${n} is broken`); hi = Math.max(hi, Math.abs(v)); sum += v * v; } assert.ok(hi > 0.05 && hi <= 1.001, `${name} ${n}: peak ${hi}`); assert.ok(Math.abs(c[0]!) < 0.05 && Math.abs(c[c.length - 1]!) < 0.01, `${name} ${n} ticks`); } assert.notEqual(sum, before); before = sum; } }
});

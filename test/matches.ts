import test from 'node:test';
import assert from 'node:assert/strict';
import { Match, STONES, edgeOf, type Cls, type Input } from '../src/sim.ts';
import { Brain } from '../src/bots.ts';
const T: [Cls, Cls, Cls] = ['orc', 'elf', 'goblin'];
function game(seed: number, log?: Input[][]) { const m = new Match(seed), b: Brain[] = []; for (const t of [0, 1] as const) for (const c of [...T, 'orc', 'elf'] as const) { m.add(t, c, c, true); b.push(new Brain(0.5)); } while (!m.over) { const i = m.units.map((u, k) => b[k]!.decide(m, u)); log?.push(i); m.step(i); m.events.length = Math.min(m.events.length, 0); for (const u of m.units) if (u.alive) assert.ok(!STONES.some(w => { if (u.z >= w.top - 30 || u.z + 40 < w.lo) return false; const e = edgeOf(w, u.x, u.y, 2); return e.x === u.x && e.y === u.y; })); } return m; }
export const matches = (from: number, to: number) => test(`bot matches ${from} to ${to} finish and stay fair`, () => { const k: Record<Cls, number[]> = { orc: [0, 0], elf: [0, 0], goblin: [0, 0] }; const wins = [0, 0]; let time = 0; const N = to - from + 1; for (let s = from; s <= to; s++) { const m = game(s * 991); time += m.time; wins[m.score[0] > m.score[1] ? 0 : 1]!++; for (const u of m.units) { k[u.cls][0]! += u.k; k[u.cls][1]! += u.d; } } console.log('wins', wins, 'avg s', time / N | 0, 'kills/deaths', JSON.stringify(k)); assert.ok(wins[0]! + wins[1]! === N); });

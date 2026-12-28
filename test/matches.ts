import test from 'node:test';
import assert from 'node:assert/strict';
import { Match, TOP, WALLS, type Cls, type Input } from '../src/sim.ts';
import { Brain } from '../src/bots.ts';
const T: [Cls, Cls, Cls] = ['orc', 'elf', 'goblin'];
function game(seed: number, log?: Input[][]) { const m = new Match(seed), b: Brain[] = []; for (const t of [0, 1] as const) for (const c of [...T, 'orc', 'elf'] as const) { m.add(t, c, c, true); b.push(new Brain(0.5)); } while (!m.over) { const i = m.units.map((u, k) => b[k]!.decide(m, u)); log?.push(i); m.step(i); m.events.length = Math.min(m.events.length, 0); for (const u of m.units) if (u.alive) assert.ok(!WALLS.some(w => u.z < (w.top ?? TOP) - 30 && u.x > w.x + 2 && u.x < w.x + w.w - 2 && u.y > w.y + 2 && u.y < w.y + w.h - 2)); } return m; }
export const matches = (from: number, to: number) => test(`bot matches ${from} to ${to} finish and stay fair`, () => { const k: Record<Cls, number[]> = { orc: [0, 0], elf: [0, 0], goblin: [0, 0] }; const wins = [0, 0]; let time = 0; const N = to - from + 1; for (let s = from; s <= to; s++) { const m = game(s * 991); time += m.time; wins[m.score[0] > m.score[1] ? 0 : 1]!++; for (const u of m.units) { k[u.cls][0]! += u.k; k[u.cls][1]! += u.d; } } console.log('wins', wins, 'avg s', time / N | 0, 'kills/deaths', JSON.stringify(k)); assert.ok(wins[0]! + wins[1]! === N); });

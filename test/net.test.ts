import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES, SHIELD, TEAM_SIZE, idle, type Input } from '../src/sim.ts';
import { EVERY, GuestGame, HostGame, cleanName, fill, lineUp, pack, unpack, build, lean, type Player } from '../src/net.ts';
const people: Player[] = [{ id: 'host', name: 'Ann', team: 0, cls: 'orc' }, { id: 'g1', name: 'Bo', team: 1, cls: 'elf' }, { id: 'g2', name: 'Cy', team: 0, cls: 'goblin' }];
test('teams are filled to five with a mix of bots', () => { const { seats, who } = lineUp(people); assert.equal(seats.length, TEAM_SIZE * 2); assert.equal(who.filter(Boolean).length, 3); for (const t of [0, 1]) { const s = seats.filter(q => q.team === t); assert.equal(s.length, TEAM_SIZE); assert.equal(new Set(s.map(q => q.cls)).size, 3); } assert.deepEqual(fill(['elf', 'elf', 'elf', 'elf', 'elf']), []); });
test('names from strangers are trimmed and stripped', () => { assert.equal(cleanName('<b>Zoë</b>'), 'bZoëb'); assert.equal(cleanName({}), 'Friend'); assert.equal(cleanName('x'.repeat(99)).length, 14); });
test('a snapshot carries the whole match: a copy made from it plays on the same way', () => {
  const h = new HostGame([people[0]!], 0.5, 77); let big = 0; for (let i = 0; i < 60 * 40; i++) h.step('host', idle);
  for (let r = 0; r < 40; r++) { for (let i = 0; i < 97; i++) h.step('host', idle); const b = pack(h.match, h.tick, 0), c = build(h.seats(), 5); big = Math.max(big, b.byteLength); unpack(b, c); const d = build(h.seats(), 5); unpack(pack(c, h.tick, 0), d); assert.deepEqual(d, c);
    for (const u of h.match.units) { const o = c.units[u.id]!; for (const k of Object.keys(u) as (keyof typeof u)[]) { const v = u[k], w = o[k]; if (typeof v === 'number') assert.ok(Math.abs(v - (w as number)) < 0.03 || (v > 32.7 && w as number > 32.7), /* long timers stop at 32.767 seconds */ `${k} is not carried: ${v} ${w}`); else if (typeof v === 'boolean') assert.equal(w, v, k); } assert.ok(Math.abs(o.x - u.x) < 0.01 && Math.abs(o.hp - u.hp) < 0.02); assert.equal(!!o.melee, !!u.melee); assert.equal(o.cls, u.cls); } }
  assert.ok(big < 6000, String(big)); console.log('largest snapshot', big, 'bytes');
});
/** Plays a host and one guest over a line with delay, jitter and loss (in steps and share of packets). */
function play(delay: number, jitter: number, loss: number, secs: number, keys: (t: number) => Partial<Input>) {
  let r = 9; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, h = new HostGame(people.slice(0, 2), 0.5, 42), seat = h.who.indexOf('g1'), g = new GuestGame(h.seats(), seat), line: { at: number; f: () => void }[] = []; let gap = 0, n = 0, jump = 0, at = 0; const send = (f: () => void) => { if (rnd() >= loss) line.push({ at: at + delay + Math.floor(rnd() * jitter), f }); }, trail: { x: number; y: number }[] = [];
  for (at = 0; at < secs * 60; at++) {
    for (const q of line.splice(0)) q.at <= at ? q.f() : line.push(q);
    h.step('host', idle); h.match.events = []; if (h.tick % EVERY === 0) { const b = h.snapshot('g1'); send(() => g.receive(b)); }
    const u = g.match.units[seat]!, x0 = u.x + g.off[seat]!.x, y0 = u.y + g.off[seat]!.y, alive = u.alive; const p = g.step({ ...idle(), ...keys(at / 60) }); send(() => h.receive('g1', p));
    if (at > 60 && alive && u.alive && u.safe <= 0) jump = Math.max(jump, Math.hypot(u.x + g.off[seat]!.x - x0, u.y + g.off[seat]!.y - y0)); trail.push({ x: u.x, y: u.y });
    const o = h.match.units[seat]!, w = trail[Math.max(0, at - delay - 3)]!; if (at > 120 && o.alive && u.alive) { gap += Math.hypot(o.x - w.x, o.y - w.y); n++; }
  } return { h, g, seat, gap: gap / n, jump };
}
const wander = (t: number): Partial<Input> => ({ mx: Math.cos(t * 0.7) - 0.3, my: Math.sin(t * 0.9), aim: t, jump: t % 3 < 0.1, dash: t % 5 < 0.1, crouch: t % 7 > 6.5 });
test('a guest moves at once and stays in step with the host, on good and bad lines', () => {
  for (const [d, j, l] of [[1, 1, 0], [4, 2, 0.02], [8, 4, 0.1]] as const) { const r = play(d, j, l, 25, wander); console.log(`delay ${d} jitter ${j} loss ${l}: apart ${r.gap.toFixed(1)}, largest step ${r.jump.toFixed(1)}`); assert.ok(r.gap < 45, `apart ${r.gap}`); assert.ok(r.jump < 45, `jump ${r.jump}`); }
  const r = play(8, 1, 0, 0.7, () => ({ mx: 1 })); assert.ok(r.g.match.units[r.seat]!.x - r.h.match.units[r.seat]!.x > 20, `the guest should see their own move before the host does`);
});
test('short key presses survive a lossy line', () => { let taps = 0; const r = play(4, 3, 0.15, 12, t => { const jump = Math.round(t * 60) % 120 === 60; if (jump) taps++; return { jump }; }); assert.ok(taps > 4); assert.ok(r.h.match.units[r.seat] && r.g.seq === 720); let jumps = 0; const h = new HostGame(people.slice(0, 2), 0.5, 1); const seat = h.who.indexOf('g1'), g = new GuestGame(h.seats(), seat); for (let i = 0; i < 600; i++) { const p = g.step({ ...idle(), jump: i % 120 === 60 }); if (i % 4) h.receive('g1', p); h.step('host', idle); jumps += h.match.events.filter(e => e.type === 'jump' && e.id === seat).length; h.match.events = []; } assert.equal(jumps, 5); });
test('joining mid-match takes over a bot, leaving gives the fighter back to one', () => { const h = new HostGame(people.slice(0, 1), 0.5, 3); for (let i = 0; i < 300; i++) h.step('host', idle); const n = h.join({ id: 'late', name: 'Di', team: 1, cls: 'goblin' }), u = h.match.units[n]!; assert.equal(u.team, 1); assert.equal(u.cls, 'goblin'); assert.equal(u.bot, false); assert.equal(u.hp, CLASSES.goblin.hp); assert.equal(u.sh, SHIELD); assert.equal(h.join({ id: 'late', name: 'Di', team: 1, cls: 'orc' }), n); for (let i = 0; i < 4; i++) assert.ok(h.join({ id: 'x' + i, name: 'x', team: 1, cls: 'orc' }) >= 5); assert.equal(h.join({ id: 'y', name: 'y', team: 1, cls: 'orc' }), -1); for (let i = 0; i < 100; i++) h.step('host', idle); h.leave('late'); assert.equal(u.bot, true); for (let i = 0; i < 100; i++) h.step('host', idle); });
test('junk from a guest cannot break the host', () => { const h = new HostGame(people.slice(0, 2), 0.5, 3), bad = new Uint8Array(120).fill(255); bad.set([0, 0, 0, 5, 5]); for (const b of [new ArrayBuffer(0), new ArrayBuffer(3), bad.buffer, new Uint8Array(40).fill(255).buffer]) h.receive('g1', b); for (let i = 0; i < 120; i++) h.step('host', idle); for (const u of h.match.units) assert.ok(Number.isFinite(u.x + u.y + u.z + u.aim)); assert.ok(lean(h.match.events).length >= 0); });

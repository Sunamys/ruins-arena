import test from 'node:test';
import assert from 'node:assert/strict';
import { DAWN, JUDGE, CLASSES, COUNCIL, DT, FOES, RAID, SOAR, STONES, VENOM, def, idle, mapNow, setMap, type Input, type Match, type Unit } from '../src/sim.ts';
import { GuestGame, HostGame, build, lineUp, pack, unpack, type Player } from '../src/net.ts';
import { flow } from '../src/bots.ts';
import { Demon } from '../src/raid.ts';
const people: Player[] = [{ id: 'host', name: 'Ann', team: 0, cls: 'orc' }, { id: 'g1', name: 'Bo', team: 1, cls: 'elf' }, { id: 'g2', name: 'Cy', team: 0, cls: 'human' }];
const raid = () => { const m = build(lineUp(people, [5, 5], 'raid').seats, 7); for (const u of m.units) u.safe = 0; return m; };
const go = (m: Match, t: number, f: (u: Unit) => Partial<Input> = () => ({})) => { for (let i = 0; i < t / DT; i++) m.step(m.units.map(u => ({ ...idle(), aim: u.aim, ...f(u) }))); };
const of = (m: Match, foe: string) => m.units.find(u => u.foe === foe)!;
/** Everyone out of each other's sight and reach but the ones named. */
const alone = (m: Match, ...who: [Unit, number, number, number][]) => { m.units.forEach((u, i) => Object.assign(u, { x: 1300 + Math.cos(i) * 1150, y: 1300 + Math.sin(i) * 1150, vx: 0, vy: 0 })); for (const [u, x, y, aim] of who) Object.assign(u, { x, y, aim }); };

test('a raid puts everyone in one party, fills it with bots and brings the demons', () => {
  const m = raid(); assert.equal(m.raid, true); assert.equal(mapNow, 'pit'); assert.deepEqual(m.units.slice(0, 5).map(u => [u.team, u.name, u.bot]).slice(0, 3), [[0, 'Ann', false], [0, 'Bo', false], [0, 'Cy', false]]); assert.deepEqual(m.units.slice(5).map(u => u.foe), COUNCIL); assert.ok(m.units.filter(u => u.foe === 'imp').every(u => u.out && !u.alive));
  const few = lineUp(people, [0, 0], 'raid').seats; assert.equal(few.filter(s => s.team === 0 && !s.out).length, 3); for (const u of m.units) if (u.alive) assert.ok(u.hp === def(u).hp);
  for (const s of STONES) assert.ok(STONES.some(o => Math.abs(o.x - (2600 - s.x)) < 0.01 && Math.abs(o.y - s.y) < 0.01), 'the pit is the same on both sides');
  const f = flow(1300, 1300); for (const u of m.units) assert.ok(f[(u.x / 20 | 0) + (u.y / 20 | 0) * 130]! >= 0, `${u.name} can walk to the middle`);
  setMap('henge'); m.step(m.units.map(() => idle())); assert.equal(mapNow, 'pit'); build(lineUp(people).seats, 1); assert.equal(mapNow, 'henge');
});
test('the demons wait until someone comes near or hurts one', () => {
  const m = raid(); go(m, 5); assert.equal(m.pulled, false); const b = of(m, 'boss'); assert.ok(Math.hypot(b.x - 1300, b.y - 900) < 5); Object.assign(m.units[0]!, { x: 1300, y: 1350 }); go(m, 0.1); assert.equal(m.pulled, true);
  const n = raid(); of(n, 'warlock').hp -= 5; go(n, 0.05); assert.equal(n.pulled, true);
});
test('each living council member shields the boss, and percentage wounds on him are capped', () => {
  const hit = (dead: number) => { const m = raid(), b = of(m, 'boss'), e = m.units[1]!; m.units.filter(u => ['brute', 'warlock', 'priest'].includes(u.foe ?? '')).slice(0, dead).forEach(u => { u.alive = false; }); alone(m, [e, 1300, 1700, -Math.PI / 2], [b, 1300, 1400, Math.PI / 2]); const was = b.hp; for (let i = 0; i < 40; i++) m.step(m.units.map(u => ({ ...idle(), aim: u.aim, fire: u === e && i < 2, slope: 0.1 }))); return was - b.hp; };
  const full = hit(3); assert.ok(full > 40, String(full)); assert.ok(Math.abs(hit(0) / full - (1 - 3 * RAID.ward)) < 0.12); assert.ok(Math.abs(hit(2) / full - (1 - RAID.ward)) < 0.12);
  const m = raid(), b = of(m, 'boss'); m.units.forEach(u => { if (u.foe && u !== b) u.alive = false; }); alone(m, [b, 1300, 1000, 0]); Object.assign(b, { bleed: 4, bleedN: 0.1, bleedBy: 0 }); const was = b.hp; go(m, 4.5); assert.ok(was - b.hp > RAID.cap * 0.09 && was - b.hp <= RAID.cap * 0.1 + 5, String(was - b.hp));
});
test('crowd control: never the boss, but long and repeatable on the council, and a stray hit only shortens it', () => {
  const m = raid(), e = m.units[1]!, b = of(m, 'boss'), k = of(m, 'brute'); const sting = (o: Unit) => { alone(m, [e, 1300, 1750, -Math.PI / 2], [o, 1300, 1500, Math.PI / 2]); Object.assign(e, { res: 100, gcd: 0 }); e.cd.e = 0; e.prev = idle(); for (let i = 0; i < 40; i++) m.step(m.units.map(u => ({ ...idle(), aim: u.aim, e: u === e && i === 1 }))); };
  sting(b); assert.equal(b.sleep, 0); assert.ok(b.venom > 0, 'the poison still works on him');
  for (let n = 0; n < 5; n++) { k.sleep = 0; sting(k); assert.ok(k.sleep > VENOM.sleep * FOES.brute.tame - 0.6, `time ${n}: ${k.sleep}`); }
  assert.ok(e.cd.e > 0 && CLASSES.elf.kit.e.cd <= VENOM.sleep * FOES.warlock.tame, 'one Elf can hold one caster for good'); const s = k.sleep; Object.assign(e, { ammo: 8, fireCd: 0, res: 0, vx: 0, vy: 0 }); go(m, 1); const calm = k.sleep; assert.ok(s - calm < 1.1);
  for (let i = 0; i < 30; i++) m.step(m.units.map(u => ({ ...idle(), aim: u.aim, fire: u === e && i < 2 }))); assert.ok(k.sleep > 0 && k.sleep < calm - 1.2, `${calm} to ${k.sleep}`);
});
test('the quake is jumped or blocked, and does not touch anyone outside its ring', () => {
  const quake = (dy: number, keys: (t: number) => Partial<Input>) => { const m = raid(), u = m.units[1]!, b = of(m, 'boss'); alone(m, [u, 1300, 1300 + dy, -Math.PI / 2], [b, 1300, 1300, Math.PI / 2]); m.pulled = true; const hp = u.hp; for (let i = 0; i < 110; i++) m.step(m.units.map(o => ({ ...idle(), aim: o.aim, e: o === b && i === 1, ...(o === u ? keys(i / 60) : {}) }))); return { lost: hp - u.hp, down: u.stun > 0 }; };
  assert.ok(quake(200, () => ({})).down); assert.equal(quake(340, () => ({})).lost, 0); assert.deepEqual(quake(200, t => ({ jump: t > 1.22 })), { lost: 0, down: false }); assert.deepEqual(quake(200, t => ({ block: t > 1.2 })), { lost: 0, down: false });
});
test('fire warns before it burns, and hurts only while you stand in it', () => {
  const m = raid(), u = m.units[1]!, w = of(m, 'warlock'); alone(m, [u, 1300, 1800, 0], [w, 1300, 1400, Math.PI / 2]); for (let i = 0; i < 110; i++) m.step(m.units.map(o => ({ ...idle(), aim: o.aim, tx: 1300, ty: 1800, r: o === w && i === 1 }))); assert.equal(m.fields.length, 1); assert.equal(m.fields[0]!.kind, 'fire'); assert.equal(u.hp, def(u).hp); go(m, 2.2); assert.ok(u.hp < def(u).hp); u.x += 300; const hp = u.hp; go(m, 1); assert.equal(u.hp, hp);
});
test('the priest heals the most hurt demon, and a melee hit stops it; nothing interrupts the boss', () => {
  const mend = (smack: boolean, poisoned = false) => { const m = raid(), p = of(m, 'priest'), k = of(m, 'brute'), u = m.units[0]!; alone(m, [p, 1300, 1000, 0], [k, 1300, 1250, 0], [u, 1235, 1000, 0]); k.hp = 500; if (poisoned) Object.assign(k, { bleed: 4, bleedN: 0, bleedBy: 0, deep: true }); for (let i = 0; i < 170; i++) m.step(m.units.map(o => ({ ...idle(), aim: o.aim, e: o === p && i === 1, light: smack && o === u && i === 40 }))); return k.hp - 500; };
  assert.equal(mend(false), RAID.mend); assert.equal(mend(true), 0); const m = raid(), b = of(m, 'boss'), u = m.units[0]!; alone(m, [b, 1300, 1000, 0], [u, 1220, 1000, 0]); for (let i = 0; i < 60; i++) m.step(m.units.map(o => ({ ...idle(), aim: o.aim, r: o === b && i === 1, light: o === u && i === 10 }))); assert.ok(b.hp < def(b).hp && b.lock === 0); assert.equal(m.fields.length >= 1 || b.cast !== null, true);
});
test('at half health he calls the imps; the party wins when he falls and loses when nobody stands', () => {
  const m = raid(), b = of(m, 'boss'); m.pulled = true; b.hp = def(b).hp * 0.49; b.wings = 99; go(m, 0.1); assert.equal(m.rage, true); assert.ok(m.units.filter(u => u.foe === 'imp').every(u => u.alive && !u.out)); const p = m.units[2]!; Object.assign(p, { alive: false, respawn: RAID.back }); go(m, RAID.back - 1); assert.equal(p.alive, false); go(m, 1.2); assert.equal(p.alive, true); assert.equal(m.over, false);
  b.alive = false; go(m, 0.1); assert.ok(m.over); assert.deepEqual(m.score, [1, 0]); const n = raid(); n.units.forEach(u => { if (!u.team) { u.alive = false; u.respawn = 9; } }); go(n, 0.1); assert.ok(n.over); assert.deepEqual(n.score, [0, 1]);
});
test('bots can win a raid, demons never walk into a rock, and a raid always ends', () => {
  let won = 0; for (let s = 0; s < 4; s++) { const h = new HostGame([], 0.15, 90 + s * 31, [5, 5], 'raid'); while (!h.match.over && h.match.time < 600) { h.step('', idle); h.match.events = []; } assert.ok(h.match.over, 'it ended'); won += h.match.score[0]; } assert.ok(won >= 2, String(won));
});
test('a raid goes over the wire: snapshots carry it, guests follow it, and late friends join the party', () => {
  const h = new HostGame(people.slice(0, 2), 0.45, 5, [5, 5], 'raid'), n = h.who.indexOf('g1'), g = new GuestGame(h.seats(), n); assert.equal(h.match.units[n]!.team, 0); assert.equal(g.match.raid, true); let big = 0;
  for (let i = 0; i < 60 * 25 && !h.match.over; i++) { if (i === 60) { h.match.units[0]!.y = 1400; of(h.match, 'boss').hp = def(of(h.match, 'boss')).hp * 0.52; } h.step('host', idle); h.match.events = []; h.receive('g1', g.step(idle())); if (i % 3 === 0) { const b = h.snapshot('g1'); big = Math.max(big, b.byteLength); g.receive(b); } }
  assert.equal(g.match.pulled, h.match.pulled); assert.ok(h.match.pulled); const c = build(h.seats(), 1); unpack(pack(h.match, 1, 0), c); c.units.forEach((u, i) => { const o = h.match.units[i]!; assert.ok(Math.abs(u.hp - o.hp) < 0.01, 'health above 655 survives'); assert.equal(u.foe, o.foe); assert.equal(u.out, o.out); }); assert.equal(c.rage, h.match.rage); assert.deepEqual(c.fields.map(f => f.kind), h.match.fields.map(f => f.kind)); assert.ok(big < 7000, String(big));
  const seat = h.join({ id: 'late', name: 'Di', team: 1, cls: 'orc' }); assert.ok(seat >= 0 && seat < 5); assert.equal(h.match.units[seat]!.team, 0); setMap('henge');
});
test('enraged, he takes to the air, rains fire and comes down on someone, again and again', () => {
  const m = raid(), b = of(m, 'boss'); alone(m, [b, 1300, 1100, 0]); m.pulled = true; b.hp = def(b).hp * 0.49; const keep = () => { for (const u of m.units) { if (!u.team) u.hp = def(u).hp; else if (u !== b) u.alive = false; } }; let top = 0, fires = 0, offs: number[] = [], jump = 0, z = b.z;
  for (let i = 0; i < 60 * 60; i++) { keep(); const f = m.fields.length; m.step(m.units.map(u => ({ ...idle(), aim: u.aim }))); fires += Math.max(0, m.fields.filter(q => q.kind === 'fire').length - f); top = Math.max(top, b.z); jump = Math.max(jump, Math.abs(b.z - z)); z = b.z; for (const e of m.events) if (e.type === 'soar') offs.push(m.time); m.events = []; }
  assert.ok(top > SOAR.high - 40, String(top)); assert.ok(fires >= 6); assert.ok(offs.length >= 2); assert.ok(Math.abs(offs[1]! - offs[0]! - SOAR.every - SOAR.end) < 0.3, String(offs)); assert.ok(jump < 60, `${jump}`); setMap('henge'); });
test('his landing is avoided by leaving, jumping, blocking or a rock in between, and shots reach him in the air', () => {
  const land = (keys: (left: number) => Partial<Input>, dy = 120) => { const m = raid(), b = of(m, 'boss'), u = m.units[1]!; m.units.forEach(o => { if (o !== u && o !== b) o.alive = false; }); m.units[0]!.alive = true; alone(m, [u, 1300, 1300 + dy, -Math.PI / 2], [b, 1300, 1300, 0]); Object.assign(m.units[0]!, { x: 1300, y: 2400 }); m.pulled = m.rage = true; b.hp = 7000; b.soar = SOAR.mark + 0.01; b.z = SOAR.high; b.air = true; b.wings = 20; m.fields.push({ kind: 'doom', x: 1300, y: 1300, z: 0, r: SOAR.r, t: SOAR.end - b.soar, arm: SOAR.end - b.soar, team: 1, by: b.id }); const hp = u.hp; while (b.soar > 0) m.step(m.units.map(o => ({ ...idle(), aim: o.aim, ...(o === u ? keys(SOAR.end - b.soar) : {}) }))); const lost = hp - u.hp; assert.ok(b.z === 0 && !b.air && !m.fields.some(f => f.kind === 'doom')); return { lost, down: u.trip > 0, shot: b.hp < 7000 }; };
  const hit = land(() => ({})); assert.ok(hit.lost >= SOAR.dmg && hit.down); assert.equal(land(() => ({}), 400).lost, 0); assert.deepEqual(land(t => ({ jump: t < 0.2 })).lost, 0); assert.equal(land(t => ({ block: t < 0.25 })).lost, 0); assert.ok(land(t => ({ fire: true, slope: 2.4 })).shot); setMap('henge'); });
test('the landing spot is never inside a rock', () => { const m = raid(); for (const s of STONES) { const p = (m as unknown as { landing(o: object): { x: number; y: number } }).landing(s); assert.ok(Math.hypot(p.x - s.x, p.y - s.y) > 60, `${s.x} ${s.y}`); } setMap('henge'); });
test('Final Dawn judges demons: the council is held, Gorrath is not, and a sword falls for more the more they were hurt', () => {
  const go = (foe: 'boss' | 'warlock' | 'imp', harm: number) => { const m = raid(), h = m.units.find(u => u.cls === 'human' && !u.foe)!, o = m.units.find(u => u.foe === foe)!; m.units.forEach(u => { if (u !== h && u !== o && u.foe !== 'boss') { u.alive = false; u.respawn = 99; } else if (u !== h && u !== o) Object.assign(u, { x: 1300, y: 300 }); }); Object.assign(o, { out: false, alive: true, x: 1300, y: 1200, z: 0, hp: def(o).hp, safe: 0 }); Object.assign(h, { x: 1300, y: 1500, safe: 9 }); m.fields = [{ kind: 'dawn', x: 1300, y: 1500, z: DAWN.high, r: 270, t: 5, team: 0, by: h.id, arm: 0, a: 1, hit: 0 }]; let held = 0, blow = 0, n = 0; const was = o.hp;
    for (let i = 0; i < 400; i++) { m.step(m.units.map(u => ({ ...idle(), aim: u.aim, mx: u === o ? 1 : 0 }))); if (o.judge > 0) n++; if (o.judge > 0 && !m.free(o)) held++; if (i === 60 && harm) (m as unknown as { hurt(o: Unit, by: number, n: number, melee: boolean): void }).hurt(o, h.id, harm, false); for (const e of m.events) if (e.type === 'smite') blow = e.n; m.events = []; if (i < 40) assert.ok(o.alive); } return { held, n, blow, lost: was - o.hp }; };
  const w = go('warlock', 0), hurt = go('warlock', 400), b = go('boss', 0); assert.ok(w.held > 340 && w.held === w.n); assert.equal(w.blow, Math.round(JUDGE.base)); assert.equal(hurt.blow, Math.round(JUDGE.base + 400 * JUDGE.share)); assert.ok(b.n > 340 && b.held === 0, `${b.n} ${b.held}`); assert.equal(b.blow, Math.round(JUDGE.base)); });
test('a pillar is no haven: the demons break it from under whoever stands on it', () => {
  for (const [foes, most] of [[['boss', 'brute', 'warlock', 'priest'], 16], [['brute'], 40]] as const) {
    const m = raid(), u = m.units[1]!, k = STONES.findIndex(s => s.top === 210), s = STONES[k]!, brains = m.units.map(() => new Demon(0.5)); m.pulled = true; m.units.forEach(o => { if (o !== u && (!o.foe || !(foes as readonly string[]).includes(o.foe))) { if (o.foe === 'boss') Object.assign(o, { x: 1300, y: 200 }); else o.alive = false; } }); for (const o of m.units) if (!o.foe && o !== u) o.out = true; Object.assign(u, { x: s.x, y: s.y, z: s.top, air: false });
    let t = 0, low = 0; for (; t < 60 && m.piers[k]! > 0; t += DT) { u.hp = def(u).hp; u.safe = 0; Object.assign(u, { vx: 0, vy: 0, x: s.x, y: s.y }); m.step(m.units.map((o, i) => o.foe && o.alive && (foes as readonly string[]).includes(o.foe) ? brains[i]!.decide(m, o) : { ...idle(), aim: o.aim })); } assert.ok(t > 3 && t < most, `${foes.join()} ${t}`); assert.equal(STONES[k]!.top, 0);
    for (let i = 0; i < 60; i++) { u.hp = def(u).hp; m.step(m.units.map(o => ({ ...idle(), aim: o.aim }))); low = u.z; } assert.equal(low, 0, 'and down they come'); const f = flow(s.x, s.y); assert.equal(f[(s.x / 20 | 0) + (s.y / 20 | 0) * 130], 0, 'and the way is open');
    const b = raid(); b.step(b.units.map(() => idle())); assert.equal(STONES[k]!.top, 210, 'a new raid has it back'); unpack(pack(m, 1, 0), b); assert.equal(b.piers[k], 0);
  }
  const m = raid(), k = STONES.findIndex(s => s.top === 210), s = STONES[k]!, b = of(m, 'brute'); alone(m, [b, s.x, s.y + s.w, -Math.PI / 2]); m.pulled = true; for (let i = 0; i < 200; i++) m.step(m.units.map(o => ({ ...idle(), aim: o.aim, light: o === b && i % 40 === 0 }))); assert.equal(m.piers[k], 1, 'nobody on it, nobody breaks it');
});

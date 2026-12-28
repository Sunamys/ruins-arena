import { RAID, SOAR, HOOK, SLAB, FIXED, tamed, mapNow, girth, VENOM, room, CLASSES, FLOW, H, LEDGE, MELEE, BLOCK, R, RIM, STONES, SWEEP, W, ZONES, ZONE_R, edgeOf, idle, inZone as holds, meleeLunge, meleeReach, muzzle, sees, turn, weakSide, type Input, type Match, type Unit } from './sim.ts';
/** Bots plan on the ground, in cells this wide. Small enough to find the gaps between turned stones. */
export const CELL = 20;
const GW = W / CELL, GH = H / CELL, N = GW * GH, mid = (k: number) => (k + 0.5) * CELL;
const open = new Uint8Array(N); let drawn = '';
/** Work out where there is room to walk on the map in play. */
function survey() { drawn = mapNow; for (let i = 0; i < N; i++) { const x = mid(i % GW), y = mid(i / GW | 0); open[i] = Math.hypot(x - W / 2, y - H / 2) < RIM - R - 4 && !STONES.slice(0, FIXED).some(s => { if (s.lo || s.top <= LEDGE) return false; const e = edgeOf(s, x, y); return Math.hypot(x - e.x, y - e.y) < R - 2; }) ? 1 : 0; } }
const cell = (x: number, y: number) => Math.min(GW - 1, Math.max(0, x / CELL | 0)) + Math.min(GH - 1, Math.max(0, y / CELL | 0)) * GW;
const AROUND = [1, -1, GW, -GW, GW + 1, GW - 1, 1 - GW, -1 - GW], queue = new Int32Array(N);
/** Steps to a goal from every cell, walking around the stones; -1 where there is no way. */
export function flow(x: number, y: number): Int16Array {
  if (drawn !== mapNow) survey(); const d = new Int16Array(N).fill(-1), from = cell(x, y); let head = 0, tail = 0; const add = (k: number, v: number) => { d[k] = v; queue[tail++] = k; };
  if (open[from]) add(from, 0); else { d[from] = 0; for (let r = 1; r < 6 && !tail; r++) for (let ay = -r; ay <= r; ay++) for (let ax = -r; ax <= r; ax++) { const k = from + ax + ay * GW; if (open[k] && d[k]! < 0) add(k, r); } }
  while (head < tail) { const c = queue[head++]!, v = d[c]! + 1; for (let n = 0; n < 4; n++) { const k = c + AROUND[n]!; if (open[k] && d[k]! < 0) add(k, v); } } // the bank is closed, so a neighbour never wraps round the grid
  return d;
}
survey();
const zoneFlow = ZONES.map(z => flow(z.x, z.y));
/** Team 1 plans on the reflected map, so both teams take the same routes from their own side. */
export const seen = (team: 0 | 1, o: { x: number; y: number }) => team ? { x: W - o.x, y: o.y } : o;
const zoneWay = (team: 0 | 1, k: number) => zoneFlow[team ? ZONES.length - 1 - k : k]!;
export function follow(u: Unit, f: Int16Array): [number, number] {
  const at = seen(u.team, u); let k = cell(at.x, at.y), v = f[k]! < 0 ? 1e9 : f[k]!;
  // Look a few cells ahead for a smooth line; a cell that is shut (someone pressed against a stone) looks for any way out.
  for (let n = 0; n < 3; n++) { let best = v, to = k; for (const a of AROUND) { const o = k + a, w = f[o]!; if (!open[o] || w < 0 || w + (n ? 0 : 0.4) * +(Math.abs(a) !== 1 && Math.abs(a) !== GW) >= best) continue; if (Math.abs(a) !== 1 && Math.abs(a) !== GW && open[k] && !(open[k + (a > 0 ? GW : -GW)] && open[k + a - (a > 0 ? GW : -GW)])) continue; best = w; to = o; } if (to === k) break; k = to; v = f[k]!; }
  const x = mid(k % GW) - at.x, y = mid(k / GW | 0) - at.y; return [u.team ? -x : x, y];
}

/** Raised slabs are not on the walking map: turn along one that is in the way, towards its nearer end. */
export function skirt(m: Match, u: Unit, i: Input) {
  const l = Math.hypot(i.mx, i.my); if (l < 0.1) return; for (const f of m.fields) { if (f.kind !== 'slab' || u.z > SLAB.top - LEDGE) continue; const c = Math.cos(f.a ?? 0), n = Math.sin(f.a ?? 0), x = u.x - f.x, y = u.y - f.y, along = x * c + y * n, off = y * c - x * n, mx = (i.mx * c + i.my * n) / l, my = (i.my * c - i.mx * n) / l, near = SLAB.d / 2 + girth(u) + 34, half = SLAB.w / 2 + girth(u) + 6;
    if (Math.abs(off) > near || my * off >= 0) continue; const meet = along + mx * Math.abs(off / (my || 0.01)); if (Math.abs(meet) > half || Math.abs(along) > half) continue; const to = Math.abs(mx) > 0.25 ? Math.sign(mx) : along >= 0 ? 1 : -1; i.mx = c * to; i.my = n * to; return; }
}

/** Plays with the same inputs a person has: it aims with error, reacts late and misses blocks. */
export class Brain {
  private zone = -1; private think = 0; private side = 1; private err = 0; private react = 0; private melee = 0; private wait = 0.3; private combo = false; private chase: Int16Array | null = null; private out = idle(); private blockRoll = false; private guard = 0; private coverRoll = false; private bait = false; private hop = 0; private sky = 0; private wavy = 0; private spring = false; private shade = false; private still = 0; private push = 0; private spot = { x: 0, y: 0 }; private mend = -1; private cover: { by: number; ally: number; t: number } | null = null; skill: number;
  constructor(skill = 0.5) { this.skill = skill; }
  decide(m: Match, u: Unit): Input { const i = this.plan(m, u); if (m.raid && u.alive) this.heed(m, u, i); skirt(m, u, i); return i; }
  /** Raids: which held or loose demon this bot is casting its control on, and for how much longer it aims. */ private tame = -1; private aiming = 0; private brave = false; private roll = -1;
  /** Raids: who to fight. Priest, warlock, imps, brute, then the boss, but whoever is close counts for more. An Orc stays on the boss to hold his attention. Demons held by control are left alone. */
  private prey(u: Unit, foes: Unit[]): Unit | undefined {
    const order = { priest: 0, warlock: 130, imp: 90, brute: 420, boss: 700 }, free = foes.filter(o => !tamed(o)), v = (o: Unit) => Math.hypot(o.x - u.x, o.y - u.y) * 0.8 + (u.cls === 'orc' && u.id % 5 < 3 && o.foe === 'boss' && !o.soar ? -400 : order[o.foe!]); return (free.length ? free : foes).sort((a, b) => v(a) - v(b))[0];
  }
  /** Raids: get out of fire and away from a quake, or jump it. */
  private heed(m: Match, u: Unit, i: Input) {
    if (!m.free(u)) return; const away = (x: number, y: number) => { const a = Math.hypot(u.x - x, u.y - y) > 6 ? Math.atan2(u.y - y, u.x - x) : u.id; i.mx = Math.cos(a); i.my = Math.sin(a); };
    for (const f of m.fields) if (f.team !== u.team && Math.hypot(f.x - u.x, f.y - u.y) < f.r + R + 14) { away(f.x, f.y); if (Math.hypot(f.x - u.x, f.y - u.y) < f.r && u.hp < CLASSES[u.cls].hp * 0.5 && !u.melee) i.melee = false; break; }
    const doom = m.fields.find(f => f.kind === 'doom'), boss = m.units.find(o => o.foe === 'boss' && o.alive), quake = boss?.cast?.slot === 'e' ? boss.cast : null, b = doom ?? boss; if (!b || (!doom && !quake)) { this.roll = -1; return; } if (this.roll < 0) { this.roll = 0; this.brave = m.rnd() < 0.35 + this.skill * 0.6; }
    const d = Math.hypot(b.x - u.x, b.y - u.y), left = doom ? doom.t : quake!.dur - quake!.t, r = doom ? SOAR.r : RAID.quake.r; if (d > r + R + 30) return; if (doom || d > r * 0.55) away(b.x, b.y); if (this.brave && d < r + R + 8 && left < 0.24) { i.jump = true; i.melee = false; i.block = false; }
  }
  private plan(m: Match, u: Unit): Input {
    const i = this.out = { ...idle(), aim: u.aim, crouch: !this.cover && this.side > 0 && (u.slide > 0 || u.cd.dash > FLOW.dashCd - 0.35) }; if (!u.alive) { this.zone = -1; this.cover = null; return i; } const dt = 1 / 60; if (this.hop > 0) { this.hop -= dt; i.jump = true; } if (this.wavy > 0) { this.wavy--; if (this.wavy === 5) i.jump = true; if (this.wavy === 1) i.dash = true; }
    const D = (o: { x: number; y: number }) => Math.hypot(o.x - u.x, o.y - u.y), foes = m.units.filter(o => o.team !== u.team && o.alive && o.stealth <= 0 && o.safe <= 0 && D(o) < (m.raid ? 1050 : 860) && sees(u, o) && (!m.raid || m.pulled)), kit = CLASSES[u.cls].kit;
    const foe = m.raid ? this.prey(u, foes) : foes.sort((a, b) => D(a) + a.hp * 0.75 - D(b) - b.hp * 0.75)[0];
    if ((this.think -= dt) <= 0) {
      this.think = 0.5 + m.rnd() * 0.5; this.side = m.rnd() < 0.3 ? -this.side : this.side; this.err = (m.rnd() + m.rnd() - 1) * (0.26 - this.skill * 0.2); this.blockRoll = m.rnd() < 0.15 + this.skill * 0.45; this.coverRoll = m.rnd() < 0.2 + this.skill * 0.6; this.spring = m.rnd() < 0.15 + this.skill * 0.4; this.bait = this.skill < 0.45 && m.rnd() < 0.8;
      if (m.raid) {
        // Until the fight starts, stay with the people. With none about, go and start it. After that, head for the nearest demon.
        const lead = m.pulled ? null : m.units.find(o => o.team === u.team && !o.bot && o.alive), goal = foe ?? lead ?? m.units.filter(o => o.team !== u.team && o.alive).sort((a, b) => D(a) - D(b))[0]; this.zone = 0; this.chase = goal && !(goal === lead && D(goal) < 130 + u.id % 5 * 25) ? flow(goal.x, goal.y) : null;
      } else { const need = ZONES.map((z, k) => ({ k, v: D(z) + (m.zones[k]!.owner === u.team ? 1300 : 0) + m.units.filter(o => o !== u && o.team === u.team && o.alive && Math.hypot(o.x - z.x, o.y - z.y) < 200).length * 420 + (this.zone === k ? -250 : 0) })).sort((a, b) => a.v - b.v)[0]!; this.zone = need.k; this.chase = foe ? flow(seen(u.team, foe).x, foe.y) : null; }
    }
    const z = ZONES[Math.max(0, this.zone)]!, inZone = !m.raid && D(z) < ZONE_R * 0.7 && holds(u, Math.max(0, this.zone)); let mx = 0, my = 0; const hand = u.team ? -this.side : this.side; // which way to circle, reflected for team 1 like the map
    if (m.raid) { if (this.chase) [mx, my] = follow(u, this.chase); } else if (!inZone) [mx, my] = follow(u, zoneWay(u.team, Math.max(0, this.zone)));
    // Dithering on one spot (strafing into a wall, or stepping in and out of cover): give up the strafe and walk on toward the zone for a moment.
    this.push = Math.max(0, this.push - dt); if (inZone || (m.raid && !this.chase) || Math.hypot(u.x - this.spot.x, u.y - this.spot.y) > 40 || u.cast || u.block > 0 || u.root > 0 || !m.free(u)) { this.spot.x = u.x; this.spot.y = u.y; this.still = 0; } else if ((this.still += dt) > 0.9) { this.still = 0; this.push = 1; this.side = -this.side; }
    if (!foe) { this.react = 0; const l = Math.hypot(mx, my); if (l > 5) i.aim = Math.atan2(my, mx); else i.aim = u.aim + 0.02 * hand; i.reload = u.ammo < CLASSES[u.cls].gun.mag * 0.5; const n = l || 1; i.mx = mx / n; i.my = my / n; this.heal(m, u, i); return i; }
    this.react += dt; const d = D(foe), lead = d / CLASSES[u.cls].gun.speed, to = Math.atan2(foe.y + foe.vy * lead - u.y, foe.x + foe.vx * lead - u.x); i.aim = to + this.err; i.slope = (foe.z + (foe.slide > 0 ? 25 : foe.low ? 34 : 50) + foe.vz * lead * 0.5 - muzzle(u)) / Math.max(12, d) + this.err * 0.25; i.tx = foe.x; i.ty = foe.y; if (u.cast?.slot === 'e' && this.mend >= 0) { const o = m.units[this.mend]!; i.tx = o.x; i.ty = o.y; }
    const weak = u.hp < CLASSES[u.cls].hp * 0.4, want = u.ultT > 0 ? 40 : { orc: 70, elf: 480, goblin: 360 }[u.cls] + (weak ? 200 : 0), ax = (foe.x - u.x) / (d || 1), ay = (foe.y - u.y) / (d || 1), apart = Math.abs(foe.z - u.z) > 62;
    if (this.push > 0 && !inZone && d > 110) { /* keep to the path */ }
    else if ((d > want + 60 || (apart && u.cls === 'orc')) && this.chase && (u.cls === 'orc' || !inZone)) { const [a, b] = u.cls === 'orc' ? follow(u, this.chase) : [mx, my]; const l = Math.hypot(a, b) || 1; mx = a / l - ay * hand * 0.5; my = b / l + ax * hand * 0.5; }
    else { const p = d < want - 50 ? -1 : 0; mx = ax * p - ay * hand; my = ay * p + ax * hand; }
    // Peel for a teammate with an enemy on top of them: close in enough to step between, people before bots.
    if (this.coverRoll && !weak) { let best = 520, by: Unit | null = null, who: Unit | null = null; for (const a of m.units) if (a !== u && a.team === u.team && a.alive && D(a) < 520) for (const o of foes) { const q = Math.hypot(o.x - a.x, o.y - a.y); if (q > 230 || Math.abs(o.z - a.z) > 62 || Math.abs(a.z - u.z) > 62) continue; const v = D(a) - (a.bot ? 0 : 200); if (v < best) { best = v; by = o; who = a; } }
      if (by && who) { const gx = who.x - u.x, gy = who.y - u.y, g = Math.hypot(gx, gy) || 1; if (g > 105 && sees(u, who)) { mx = gx / g; my = gy / g; } } }
    // Easy bots fall for a raised block: they walk up to it and swing.
    const fooled = this.bait && foe.block > 0 && !weak; if (fooled && !apart && d < 330 && d > 70) { mx = ax; my = ay; }
    const l = Math.hypot(mx, my) || 1; i.mx = mx / l; i.my = my / l;
    if (this.react < 0.38 - this.skill * 0.2 || !m.free(u)) return i;
    if (u.volley <= 0 && this.protect(m, u, i, foes.filter(o => Math.abs(o.z - u.z) < 62), dt)) return i;
    // Block what is winding up nearby; heavies are easier to read than lights.
    const threat = m.units.find(o => o.team !== u.team && o.alive && o.stealth <= 0 && o.melee?.phase === 'wind' && D(o) < meleeReach(o, o.melee.kind) + meleeLunge(o, o.melee.kind) + 30 && Math.abs(o.z - u.z) < 62 && Math.abs(turn(o.aim, Math.atan2(u.y - o.y, u.x - o.x))) < 0.7);
    if (threat && !this.blockRoll && this.spring && !u.air && !u.melee && this.hop <= 0 && threat.melee!.t > MELEE[threat.melee!.kind].wind - 0.13) { this.hop = 0.12; this.spring = false; }
    if (threat && this.blockRoll && u.stam * room(u) > MELEE[threat.melee!.kind].dmg + 8 && threat.melee!.t > (threat.melee!.kind === 'heavy' ? 0.28 : 0.13)) this.guard = 0.35 + m.rnd() * 0.3;
    // Under fire with shields down, sometimes turn bullets back instead of trading.
    if (this.guard <= 0 && u.stam > 0.7 && !u.cast && !u.melee && u.calm < 0.3 && u.hp < CLASSES[u.cls].hp * 0.6 && foe.fireCd > 0 && m.rnd() < 0.012 * this.skill) this.guard = 0.7 + m.rnd() * 0.8;
    if (u.volley > 0) { i.aim = to; return i; }
    if (this.guard > 0) { this.guard -= dt; i.block = u.stam > 0.25; i.aim = to; return i; }
    // The great barrier: hold it up on the way in and between swings, for whoever is standing in it.
    if (u.ultT > 0 && u.stam > 0.12 && !u.melee && this.melee <= 0 && d > 150) { i.block = true; return i; }
    if (m.raid && this.control(m, u, i, foe, foes)) return i;
    const guarded = foe.block > 0;
    this.wait -= dt;
    if (this.combo && u.melee?.kind === 'light' && u.melee.phase === 'rec' && u.melee.hit.length && u.jab < MELEE.chain - 1) { i.light = true; return i; }
    // Jump in with the class's air attack, and follow a landed one with another.
    if (this.sky > 0) { this.sky -= dt; if (u.air && !u.melee && u.vz < 260 && d < (u.cls === 'elf' ? 230 : u.cls === 'orc' ? 170 : 95)) { this.sky = u.cls === 'elf' ? 0.7 : 0; i.light = true; i.aim = to; i.slope = Math.min(0, (foe.z + 40 - u.z - 30) / Math.max(30, d)); return i; } if (u.air || this.hop > 0) return i; }
    if (this.melee > 0) { this.melee -= dt; i.melee = true; return i; }
    if (!u.air && !u.melee && u.block <= 0 && u.root <= 0 && this.hop <= 0 && this.sky <= 0 && this.wait <= 0 && !apart && !guarded && d < (u.cls === 'elf' ? 220 : 150) && m.rnd() < 0.01 + 0.03 * this.skill) { this.wait = 0.7 + m.rnd() * 0.9; this.hop = 0.12; this.sky = 0.8; }
    if (d < meleeReach(u, 'light') + meleeLunge(u, 'light') * 0.7 + girth(foe) - R && !apart && !u.melee && u.block <= 0 && this.wait <= (fooled ? 0.35 : 0) && (!guarded || fooled || weakSide(foe, u))) { this.wait = 0.5 + m.rnd() * 0.9; this.melee = m.rnd() < (foe.stun > 0 || foe.root > 0 ? 0.9 : 0.35) ? MELEE.hold + 0.08 + (m.rnd() < 0.35 ? 0.42 + m.rnd() * (foe.stun > 0 || foe.root > 0 ? 1 : 0.6) : 0) : 0.05; this.combo = m.rnd() < 0.15 + this.skill * 0.5; i.melee = true; return i; }
    // Now and then a charged heavy from further off, to close the gap.
    if (d > 210 && d < 380 && !apart && !u.melee && !u.cast && !u.air && u.block <= 0 && u.root <= 0 && this.wait <= 0 && !guarded && u.cls !== 'goblin' && m.rnd() < 0.004) { this.wait = 1.5 + m.rnd(); this.melee = MELEE.hold + MELEE.heavy.wind + 0.3 + m.rnd() * 0.5; this.combo = false; i.melee = true; return i; }
    // An Elf dropping low or an Orc lifting a foot is about to knock people down: jump it.
    if (!u.air && this.hop <= 0 && m.rnd() < 0.09 * this.skill && foes.some(o => o.cast?.slot === ({ orc: o.foe ? 'e' : '', elf: 'r', goblin: '' })[o.cls] && o.cast.t > 0.1 && D(o) < SWEEP.r + 50)) this.hop = 0.12;
    // Now and then a hop to spoil someone's aim.
    if (!u.air && this.hop <= 0 && !u.cast && u.calm < 1 && m.rnd() < 0.006 * this.skill) this.hop = m.rnd() < 0.5 ? 0.02 : 0.12;
    if ((foe.hex > 0 || (foe.sleep > 0 && foe.sleep < VENOM.sleep - 0.2)) && foes.length > 1) return i;
    // Better bots wavedash sideways under fire: jump and dash together.
    if (!u.air && !u.squat && u.cd.dash <= 0 && this.hop <= 0 && this.wavy <= 0 && !u.melee && !u.cast && u.calm < 1.2 && m.rnd() < 0.02 * (this.skill - 0.3)) this.wavy = 6;
    if (weak && u.cd.dash <= 0 && d < 300 && m.rnd() < 0.03) { i.dash = true; i.mx = -ax; i.my = -ay; }
    const ok = (s: 'q' | 'e' | 'r') => u.cd[s] <= 0 && u.res >= kit[s].cost && u.gcd <= 0 && !u.cast && u.lock <= 0; const p = m.rnd() < 0.05; if (u.cls === 'orc' && u.cast?.slot === 'r' && this.shade) { i.tx = u.x + ax * 90; i.ty = u.y + ay * 90; }
    if (p && u.ult >= 100 && !u.cast && (u.cls === 'orc' ? d < 450 : d < 560)) i.c = true;
    else if (p && u.cls === 'orc') { if (!guarded && ok('q') && d > 130 && d < 400) i.q = true; else if (!guarded && ok('e') && d > 190 && d < HOOK.range - 60 && foe.foe !== 'boss' && Math.abs(turn(u.aim, to)) < 0.12) i.e = true; /* A stone goes up in front as cover from someone out of reach, or under someone close. */ else if (ok('r') && d > 300 && (weak || u.calm < 0.5) && m.rnd() < 0.35) { i.r = this.shade = true; i.tx = u.x + ax * 90; i.ty = u.y + ay * 90; } else if (!guarded && ok('r') && d > 90 && d < SLAB.range && foe.foe !== 'boss' && !foe.air && m.rnd() < 0.3) { i.r = true; this.shade = false; i.tx = foe.x; i.ty = foe.y; } }
    else if (p && u.cls === 'elf') { if (!guarded && ok('r') && d < SWEEP.r - 15 && !u.air && foe.z - u.z < SWEEP.over && foe.stun <= 0) i.r = true; else if (!m.raid && ok('e') && foe.venom <= 0) i.e = true; else if (ok('q') && weak) i.q = true; }
    else if (p && u.cls === 'goblin') { // Mend whoever is worst off, unless someone is close enough to interrupt it. Rime fills a reload, reaches past the gun or slows an Orc on the way in.
      const hurt = ok('e') && (d > 200 || m.raid) ? m.units.filter(o => o.team === u.team && o.alive && D(o) < 560 && (o === u ? weak : o.hp < CLASSES[o.cls].hp * 0.6) && sees(u, o)).sort((a, b) => a.hp - b.hp)[0] ?? null : weak && ok('e') ? u : null;
      if (hurt) { i.e = true; this.mend = hurt.id; i.tx = hurt.x; i.ty = hurt.y; } else if (!m.raid && ok('r') && d < 540 && d > 130 && foe.drN === 0) i.r = true; else if (!guarded && ok('q') && d > 130 && (u.reload > 0.4 || d > 480 || (foe.cls === 'orc' && foe.slow <= 0 && d < 330))) i.q = true; }
    if (!u.cast && !i.q && !i.e && !i.r && !i.c && !(guarded && foe.stam > 0.4 && m.rnd() < 0.4 + this.skill * 0.6) && Math.abs(turn(u.aim, to)) < 0.3 && d < CLASSES[u.cls].gun.range * 0.95) i.fire = true;
    return i;
  }
  /** Raids: the Elf puts loose demons to sleep and the Goblin hexes them, whichever nobody is fighting. True while busy with it. */
  private control(m: Match, u: Unit, i: Input, foe: Unit, foes: Unit[]): boolean {
    const slot = u.cls === 'elf' ? 'e' : u.cls === 'goblin' ? 'r' : null; if (!slot || u.melee || u.volley > 0) return false; const kit = CLASSES[u.cls].kit[slot], at = m.units[this.tame], point = (o: Unit) => { i.aim = Math.atan2(o.y - u.y, o.x - u.x); i.slope = (o.z + 50 - muzzle(u)) / Math.max(12, Math.hypot(o.x - u.x, o.y - u.y)); i.tx = o.x; i.ty = o.y; };
    if (u.cast?.slot === slot && at?.alive) { point(at); return true; } if (u.cast) return false;
    if (this.aiming > 0) { this.aiming -= 1 / 60; if (at?.alive && u.cd[slot] <= 0) { point(at); if (Math.abs(turn(u.aim, i.aim)) < 0.05) { i[slot] = true; this.aiming = 0; } return true; } this.aiming = 0; }
    if (u.cd[slot] > 0 || u.res < kit.cost || u.gcd > 0 || u.lock > 0 || m.rnd() > 0.06 + 0.1 * this.skill) return false;
    // Leave alone whoever teammates are on: held demons only stay held while nobody hits them.
    const order = { brute: 0, warlock: 1, priest: 2, imp: 3, boss: 9 }, o = foes.filter(q => q.foe !== 'boss' && q !== foe && Math.max(q.hex, q.sleep) < 1.2 && q.calm > 0.25 && Math.hypot(q.x - u.x, q.y - u.y) < 540).sort((a, b) => order[a.foe!] - order[b.foe!])[0]; if (!o) return false; this.tame = o.id; this.aiming = 0.5; return true;
  }
  /** Step or dash between a teammate and the swing meant for them, with the block held up. */
  private protect(m: Match, u: Unit, i: Input, foes: Unit[], dt: number): boolean {
    const spot = (o: Unit, a: Unit) => { const l = Math.hypot(a.x - o.x, a.y - o.y) || 1, dx = (a.x - o.x) / l, dy = (a.y - o.y) / l, t = Math.max(Math.min(46, l * 0.5), Math.min(l - Math.min(40, l * 0.4), (u.x - o.x) * dx + (u.y - o.y) * dy)), x = o.x + dx * t, y = o.y + dy * t; return { x, y, d: Math.hypot(x - u.x, y - u.y) }; };
    if (!this.cover) {
      if (!this.coverRoll || u.air || u.stam * room(u) < MELEE.light.dmg + 8 || u.melee || u.rush > 0 || u.root > 0 || u.hp < 120) return false;
      const reach = u.cd.dash <= 0 ? (FLOW.dash + FLOW.dashFlow * u.flow) * 0.2 + BLOCK.cover * 0.6 : BLOCK.cover * 1.3;
      for (const o of foes) {
        const w = o.melee; if (w?.phase !== 'wind' || w.tgt === undefined || w.tgt === u.id || w.t < 0.24 - this.skill * 0.14) continue; const a = m.units[w.tgt]!; if (!a.alive || a.block > 0) continue;
        const s = spot(o, a), left = MELEE[w.kind].wind - w.t; if (s.d > reach || !sees(u, s) || s.d > BLOCK.cover * 0.7 + left * 800) continue;
        // One rescuer is enough: leave it to a teammate who is already there.
        if (m.units.some(q => q !== u && q !== a && q.team === u.team && q.alive && q.block > 0 && Math.hypot(q.x - s.x, q.y - s.y) < BLOCK.cover)) continue;
        this.cover = { by: o.id, ally: a.id, t: 0 }; i.dash = s.d > BLOCK.cover * 0.6 && u.cd.dash <= 0; break;
      }
      if (!this.cover) return false;
    }
    const c = this.cover, o = m.units[c.by]!, a = m.units[c.ally]!; c.t += dt; if (!o.alive || !a.alive || o.stun > 0 || c.t > 0.9 || (o.melee?.phase !== 'wind' && o.melee?.phase !== 'strike')) { this.cover = null; return false; }
    const s = spot(o, a), go = s.d > 14 ? 1 / s.d : 0; i.mx = (s.x - u.x) * go; i.my = (s.y - u.y) * go; i.aim = Math.atan2(o.y - u.y, o.x - u.x); i.block = u.stam > 0.12; return true;
  }
  private heal(m: Match, u: Unit, i: Input) { if (u.cls !== 'goblin' || u.cd.e > 0 || u.cast || u.res < 45) { if (u.cast) { i.tx = u.cast.tx; i.ty = u.cast.ty; } return; } const o = m.units.filter(q => q.team === u.team && q.alive && q.hp < CLASSES[q.cls].hp * 0.75 && Math.hypot(q.x - u.x, q.y - u.y) < 560 && sees(u, q))[0]; if (o) { this.mend = o.id; i.e = !u.prev.e; i.tx = o.x; i.ty = o.y; } }
}

import { CLASSES, FLOW, H, MELEE, PARRY, R, SWEEP, WALLS, W, ZONES, ZONE_R, idle, meleeLunge, meleeReach, muzzle, sees, turn, weakSide, type Input, type Match, type Unit } from './sim.ts';
const C = 40, GW = W / C, GH = Math.ceil(H / C);
const open = Array.from({ length: GW * GH }, (_, i) => { const x = (i % GW + 0.5) * C, y = ((i / GW | 0) + 0.5) * C; return !WALLS.some(w => x > w.x - R + 2 && x < w.x + w.w + R - 2 && y > w.y - R + 2 && y < w.y + w.h + R - 2); });
const cell = (x: number, y: number) => Math.min(GW - 1, Math.max(0, x / C | 0)) + Math.min(GH - 1, Math.max(0, y / C | 0)) * GW;
/** Steps to a goal from every cell, walking around walls. */
export function flow(x: number, y: number): Int16Array {
  const d = new Int16Array(GW * GH).fill(-1); let q = [cell(x, y)]; d[q[0]!] = 0;
  while (q.length) { const n: number[] = []; for (const c of q) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const cx = c % GW + ax, cy = (c / GW | 0) + ay, k = cx + cy * GW; if (cx < 0 || cy < 0 || cx >= GW || cy >= GH || d[k]! >= 0 || !open[k]) continue; d[k] = d[c]! + 1; n.push(k); } q = n; }
  return d;
}
const zoneFlow = ZONES.map(z => flow(z.x, z.y));
/** Team 1 plans on the map turned half way round, so both teams take the same routes from their own side. */
const seen = (team: 0 | 1, o: { x: number; y: number }) => team ? { x: W - o.x, y: H - o.y } : o;
const zoneWay = (team: 0 | 1, k: number) => zoneFlow[team ? ZONES.length - 1 - k : k]!;
function follow(u: Unit, f: Int16Array): [number, number] {
  const at = seen(u.team, u), cx = at.x / C | 0, cy = at.y / C | 0; let best = 1e9, bx = 0, by = 0;
  for (let ay = -1; ay <= 1; ay++) for (let ax = -1; ax <= 1; ax++) { const x = cx + ax, y = cy + ay, k = x + y * GW; if (x < 0 || y < 0 || x >= GW || y >= GH || !open[k] || f[k]! < 0 || (ax && ay && (!open[cx + ax + cy * GW] || !open[cx + y * GW]))) continue; const v = f[k]! + (ax && ay ? 0.4 : 0); if (v < best) { best = v; bx = (x + 0.5) * C - at.x; by = (y + 0.5) * C - at.y; } }
  return u.team ? [-bx, -by] : [bx, by];
}

/** Plays with the same inputs a person has: it aims with error, reacts late and misses parries. */
export class Brain {
  private zone = -1; private think = 0; private side = 1; private err = 0; private react = 0; private melee = 0; private wait = 0.3; private chase: Int16Array | null = null; private out = idle(); private parryRoll = false; private guard = 0; private coverRoll = false; private bait = false; private hop = 0; private wavy = 0; private spring = false; private cover: { by: number; ally: number; t: number } | null = null; skill: number;
  constructor(skill = 0.5) { this.skill = skill; }
  decide(m: Match, u: Unit): Input {
    const i = this.out = { ...idle(), aim: u.aim, crouch: !this.cover && this.side > 0 && (u.slide > 0 || u.cd.dash > FLOW.dashCd - 0.35) }; if (!u.alive) { this.zone = -1; this.cover = null; return i; } const dt = 1 / 60; if (this.hop > 0) { this.hop -= dt; i.jump = true; } if (this.wavy > 0) { this.wavy--; if (this.wavy === 5) i.jump = true; if (this.wavy === 1) i.dash = true; }
    const D = (o: { x: number; y: number }) => Math.hypot(o.x - u.x, o.y - u.y), foes = m.units.filter(o => o.team !== u.team && o.alive && o.stealth <= 0 && o.safe <= 0 && D(o) < 860 && sees(u, o)), kit = CLASSES[u.cls].kit;
    const foe = foes.sort((a, b) => D(a) + (a.hp + a.sh) * 1.2 - D(b) - (b.hp + b.sh) * 1.2)[0];
    if ((this.think -= dt) <= 0) {
      this.think = 0.5 + m.rnd() * 0.5; this.side = m.rnd() < 0.3 ? -this.side : this.side; this.err = (m.rnd() + m.rnd() - 1) * (0.26 - this.skill * 0.2); this.parryRoll = m.rnd() < 0.15 + this.skill * 0.45; this.coverRoll = m.rnd() < 0.2 + this.skill * 0.6; this.spring = m.rnd() < 0.15 + this.skill * 0.4; this.bait = this.skill < 0.45 && m.rnd() < 0.8;
      const need = ZONES.map((z, k) => ({ k, v: D(z) + (m.zones[k]!.owner === u.team ? 1300 : 0) + m.units.filter(o => o !== u && o.team === u.team && o.alive && Math.hypot(o.x - z.x, o.y - z.y) < 200).length * 420 + (this.zone === k ? -250 : 0) })).sort((a, b) => a.v - b.v)[0]!; this.zone = need.k; this.chase = foe ? flow(seen(u.team, foe).x, seen(u.team, foe).y) : null;
    }
    const z = ZONES[Math.max(0, this.zone)]!, inZone = D(z) < ZONE_R * 0.7; let mx = 0, my = 0;
    if (!inZone) [mx, my] = follow(u, zoneWay(u.team, Math.max(0, this.zone)));
    if (!foe) { this.react = 0; const l = Math.hypot(mx, my); if (l > 5) i.aim = Math.atan2(my, mx); else i.aim = u.aim + 0.02 * this.side; i.reload = u.ammo < CLASSES[u.cls].gun.mag * 0.5; const n = l || 1; i.mx = mx / n; i.my = my / n; this.heal(m, u, i); return i; }
    this.react += dt; const d = D(foe), lead = d / CLASSES[u.cls].gun.speed, to = Math.atan2(foe.y + foe.vy * lead - u.y, foe.x + foe.vx * lead - u.x); i.aim = to + this.err; i.slope = (foe.z + (foe.slide > 0 ? 25 : foe.low ? 34 : 50) + foe.vz * lead * 0.5 - muzzle(u)) / Math.max(50, d) + this.err * 0.25; i.tx = foe.x; i.ty = foe.y;
    const weak = u.hp + u.sh < 140, want = u.ultT > 0 ? 40 : { warden: 70, stalker: 480, weaver: 360 }[u.cls] + (weak ? 200 : 0), ax = (foe.x - u.x) / d, ay = (foe.y - u.y) / d;
    if (d > want + 60 && this.chase && (u.cls === 'warden' || !inZone)) { const [a, b] = u.cls === 'warden' ? follow(u, this.chase) : [mx, my]; const l = Math.hypot(a, b) || 1; mx = a / l - ay * this.side * 0.5; my = b / l + ax * this.side * 0.5; }
    else { const p = d < want - 50 ? -1 : 0; mx = ax * p - ay * this.side; my = ay * p + ax * this.side; }
    // Peel for a teammate with an enemy on top of them: close in enough to step between, people before bots.
    if (this.coverRoll && !weak) { let best = 520, by: Unit | null = null, who: Unit | null = null; for (const a of m.units) if (a !== u && a.team === u.team && a.alive && D(a) < 520) for (const o of foes) { const q = Math.hypot(o.x - a.x, o.y - a.y); if (q > 230) continue; const v = D(a) - (a.bot ? 0 : 200); if (v < best) { best = v; by = o; who = a; } }
      if (by && who) { const gx = who.x - u.x, gy = who.y - u.y, g = Math.hypot(gx, gy) || 1; if (g > 105 && sees(u, who)) { mx = gx / g; my = gy / g; } } }
    // Easy bots fall for a raised parry: they walk up to it and swing.
    const fooled = this.bait && foe.parry > 0 && !weak; if (fooled && d < 330 && d > 70) { mx = ax; my = ay; }
    const l = Math.hypot(mx, my) || 1; i.mx = mx / l; i.my = my / l;
    if (this.react < 0.38 - this.skill * 0.2 || !m.free(u)) return i;
    if (this.protect(m, u, i, foes, dt)) return i;
    // Parry what is winding up nearby; heavies are easier to read than lights.
    const threat = m.units.find(o => o.team !== u.team && o.alive && o.stealth <= 0 && o.melee?.phase === 'wind' && D(o) < meleeReach(o, o.melee.kind) + meleeLunge(o, o.melee.kind) + 30 && Math.abs(o.z - u.z) < 62 && Math.abs(turn(o.aim, Math.atan2(u.y - o.y, u.x - o.x))) < 0.7);
    if (threat && !this.parryRoll && this.spring && !u.air && !u.melee && this.hop <= 0 && threat.melee!.t > MELEE[threat.melee!.kind].wind - 0.13) { this.hop = 0.12; this.spring = false; }
    if (threat && this.parryRoll && u.stam * PARRY.hp > MELEE[threat.melee!.kind].dmg + 8 && threat.melee!.t > (threat.melee!.kind === 'heavy' ? 0.28 : 0.13)) this.guard = 0.35 + m.rnd() * 0.3;
    // Under fire with shields down, sometimes turn bullets back instead of trading.
    if (this.guard <= 0 && u.stam > 0.7 && !u.cast && !u.melee && u.calm < 0.3 && u.sh < 90 && foe.fireCd > 0 && m.rnd() < 0.012 * this.skill) this.guard = 0.7 + m.rnd() * 0.8;
    if (this.guard > 0) { this.guard -= dt; i.parry = u.stam > 0.25; i.aim = to; return i; }
    const guarded = foe.parry > 0;
    this.wait -= dt;
    if (this.melee > 0) { this.melee -= dt; i.melee = true; return i; }
    if (d < meleeReach(u, 'light') + meleeLunge(u, 'light') * 0.7 && !u.melee && u.parry <= 0 && this.wait <= (fooled ? 0.35 : 0) && (!guarded || fooled || weakSide(foe, u))) { this.wait = 0.5 + m.rnd() * 0.9; this.melee = m.rnd() < (foe.stun > 0 || foe.root > 0 ? 0.9 : 0.35) ? MELEE.hold + 0.08 : 0.05; i.melee = true; return i; }
    // A Warden dropping low is about to sweep: jump it.
    if (!u.air && this.hop <= 0 && m.rnd() < 0.09 * this.skill && foes.some(o => o.cls === 'warden' && o.cast?.slot === 'e' && o.cast.t > 0.1 && D(o) < SWEEP.r + 50)) this.hop = 0.12;
    // Now and then a hop to spoil someone's aim.
    if (!u.air && this.hop <= 0 && !u.cast && u.calm < 1 && m.rnd() < 0.006 * this.skill) this.hop = m.rnd() < 0.5 ? 0.02 : 0.12;
    if (foe.hex > 0 && foes.length > 1) return i;
    // Better bots wavedash sideways under fire: jump and dash together.
    if (!u.air && !u.squat && u.cd.dash <= 0 && this.hop <= 0 && this.wavy <= 0 && !u.melee && !u.cast && u.calm < 1.2 && m.rnd() < 0.02 * (this.skill - 0.3)) this.wavy = 6;
    if (weak && u.cd.dash <= 0 && d < 300 && m.rnd() < 0.03) { i.dash = true; i.mx = -ax; i.my = -ay; }
    const ok = (s: 'q' | 'e' | 'r') => u.cd[s] <= 0 && u.res >= kit[s].cost && u.gcd <= 0 && !u.cast && u.lock <= 0; const p = m.rnd() < 0.05;
    if (p && u.ult >= 100 && !u.cast && (u.cls === 'warden' ? d < 260 : d < 560)) i.c = true;
    else if (p && u.cls === 'warden') { if (ok('q') && d > 130 && d < 400) i.q = true; else if (ok('r') && d < 160) i.r = true; else if (ok('e') && d < SWEEP.r - 15 && !u.air && foe.z - u.z < SWEEP.over && foe.stun <= 0) i.e = true; }
    else if (p && u.cls === 'stalker') { if (ok('e') && foe.venom <= 0) i.e = true; else if (ok('q') && weak) i.q = true; else if (ok('r') && (d < 260 || inZone)) i.r = true; }
    else if (p && u.cls === 'weaver') { if (weak && ok('e')) { i.e = true; i.tx = u.x; i.ty = u.y; } else if (ok('r') && d < 540 && d > 130 && foe.drN === 0) i.r = true; else if (ok('q') && d > 130) i.q = true; }
    if (!u.cast && !i.q && !i.e && !i.r && !i.c && !(guarded && foe.stam > 0.4 && m.rnd() < 0.4 + this.skill * 0.6) && Math.abs(turn(u.aim, to)) < 0.3 && d < CLASSES[u.cls].gun.range * 0.95) i.fire = true;
    return i;
  }
  /** Step or dash between a teammate and the swing meant for them, with the parry held up. */
  private protect(m: Match, u: Unit, i: Input, foes: Unit[], dt: number): boolean {
    const spot = (o: Unit, a: Unit) => { const l = Math.hypot(a.x - o.x, a.y - o.y) || 1, dx = (a.x - o.x) / l, dy = (a.y - o.y) / l, t = Math.max(Math.min(46, l * 0.5), Math.min(l - Math.min(40, l * 0.4), (u.x - o.x) * dx + (u.y - o.y) * dy)), x = o.x + dx * t, y = o.y + dy * t; return { x, y, d: Math.hypot(x - u.x, y - u.y) }; };
    if (!this.cover) {
      if (!this.coverRoll || u.air || u.stam * PARRY.hp < MELEE.light.dmg + 8 || u.melee || u.rush > 0 || u.root > 0 || u.hp + u.sh < 80) return false;
      const reach = u.cd.dash <= 0 ? (FLOW.dash + FLOW.dashFlow * u.flow) * 0.2 + PARRY.cover * 0.6 : PARRY.cover * 1.3;
      for (const o of foes) {
        const w = o.melee; if (w?.phase !== 'wind' || w.tgt === undefined || w.tgt === u.id || w.t < 0.24 - this.skill * 0.14) continue; const a = m.units[w.tgt]!; if (!a.alive || a.parry > 0) continue;
        const s = spot(o, a), left = MELEE[w.kind].wind - w.t; if (s.d > reach || !sees(u, s) || s.d > PARRY.cover * 0.7 + left * 800) continue;
        // One rescuer is enough: leave it to a teammate who is already there.
        if (m.units.some(q => q !== u && q !== a && q.team === u.team && q.alive && q.parry > 0 && Math.hypot(q.x - s.x, q.y - s.y) < PARRY.cover)) continue;
        this.cover = { by: o.id, ally: a.id, t: 0 }; i.dash = s.d > PARRY.cover * 0.6 && u.cd.dash <= 0; break;
      }
      if (!this.cover) return false;
    }
    const c = this.cover, o = m.units[c.by]!, a = m.units[c.ally]!; c.t += dt; if (!o.alive || !a.alive || o.stun > 0 || c.t > 0.9 || (o.melee?.phase !== 'wind' && o.melee?.phase !== 'strike')) { this.cover = null; return false; }
    const s = spot(o, a), go = s.d > 14 ? 1 / s.d : 0; i.mx = (s.x - u.x) * go; i.my = (s.y - u.y) * go; i.aim = Math.atan2(o.y - u.y, o.x - u.x); i.parry = u.stam > 0.12; return true;
  }
  private heal(m: Match, u: Unit, i: Input) { if (u.cls !== 'weaver' || u.cd.e > 0 || u.cast || u.res < 45) { if (u.cast) { i.tx = u.cast.tx; i.ty = u.cast.ty; } return; } const o = m.units.filter(q => q.team === u.team && q.alive && q.hp < CLASSES[q.cls].hp * 0.75 && Math.hypot(q.x - u.x, q.y - u.y) < 560 && sees(u, q))[0]; if (o) { i.e = !u.prev.e; i.tx = o.x; i.ty = o.y; } }
}

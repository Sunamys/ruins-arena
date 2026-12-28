// How the demons of the raid think. Like the bots, they only ever press the keys a person could.
import { STONES, edgeOf, perched, R, FOES, MELEE, RAID, RITE, SWEEP, def, girth, idle, meleeLunge, meleeReach, muzzle, sees, turn, type Input, type Match, type Unit } from './sim.ts';
import { flow, follow, seen, skirt } from './bots.ts';

/** How hard the demons hit for a difficulty, which is a bot skill from 0 to 1. */
export const FIERCE = (skill: number) => 0.64 + 0.68 * skill;
export class Demon {
  private think = 0; private prey = -1; private side = 1; private wait = 1; private press = 0; private combo = false; private way: Int16Array | null = null; private out = idle(); private casts = 4; private rite = 6; private hop = 0; private seen = 0; private skill: number;
  constructor(skill = 0.5) { this.skill = skill; }
  decide(m: Match, u: Unit): Input { const i = this.plan(m, u); skirt(m, u, i); return i; }
  private plan(m: Match, u: Unit): Input {
    const i = this.out = { ...idle(), aim: u.aim }, dt = 1 / 60; if (!u.alive || u.out || !m.pulled || u.soar > 0 || !m.free(u)) { this.press = 0; return i; } const D = (o: { x: number; y: number }) => Math.hypot(o.x - u.x, o.y - u.y);
    this.wait -= dt; this.casts -= dt; this.rite -= dt; if (this.hop > 0) { this.hop -= dt; i.jump = true; }
    const party = m.units.filter(o => o.team !== u.team && o.alive && o.stealth <= 0); let foe: Unit | undefined = m.units[this.prey]; if (foe && (!foe.alive || foe.stealth > 0)) foe = undefined;
    if ((this.think -= dt) <= 0 || !foe) {
      this.think = 0.4 + m.rnd() * 0.3; if (m.rnd() < 0.25) this.side = -this.side;
      // Fighters go for whoever is close and stay on them. Orcs draw them, and so does anyone who has just blocked one of their blows: that is how a party protects its healers. Casters and imps look further back.
      const score = (o: Unit) => D(o) * (u.foe === 'warlock' ? 0.3 : 1) - (o.id === this.prey ? 130 : 0) - (o.dare > 0 && o.dared.includes(u.id) ? 420 : 0) - (u.foe === 'boss' || u.foe === 'brute' ? o.cls === 'orc' ? 170 : 0 : u.foe === 'imp' ? o.cls === 'human' ? 260 : 0 : m.rnd() * 160);
      foe = party.sort((a, b) => score(a) - score(b))[0]; this.prey = foe?.id ?? -1; this.way = foe ? flow(seen(u.team, foe).x, foe.y) : null;
    }
    if (!foe) return i; const kit = def(u).kit, d = D(foe), to = Math.atan2(foe.y - u.y, foe.x - u.x), lit = sees(u, foe), ax = Math.cos(to), ay = Math.sin(to), go = (x: number, y: number) => { const l = Math.hypot(x, y) || 1; i.mx = x / l; i.my = y / l; }, ready = (s: 'q' | 'e' | 'r') => !u.cast && u.cd[s] <= 0 && u.gcd <= 0 && u.lock <= 0 && !u.melee && !u.air;
    i.tx = foe.x; i.ty = foe.y; i.aim = u.cast && u.foe !== 'warlock' ? to : lit || !this.way ? to : (([x, y]) => Math.atan2(y, x))(follow(u, this.way)); this.seen = lit ? this.seen + dt : 0;
    // Someone out of reach on top of a pillar is not safe there: bring the pillar down.
    const pier = perched(foe), tall = foe.z - u.z >= 62 * FOES[u.foe!].size;
    if (pier >= 0 && tall && !u.cast) {
      const s = STONES[pier]!, e = edgeOf(s, u.x, u.y), far = Math.hypot(e.x - u.x, e.y - u.y), at = Math.atan2(s.y - u.y, s.x - u.x), face = far > 1 ? Math.atan2(e.y - u.y, e.x - u.x) : at, near = () => { if (far < 160 || !this.way) go(Math.cos(face), Math.sin(face)); else go(...follow(u, this.way)); };
      if (u.foe === 'warlock' || u.foe === 'priest') { if (!lit) { if (far > 420) near(); else { i.aim = face; i.slope = (s.top * 0.5 - muzzle(u)) / Math.max(30, far); i.fire = true; } return i; } }
      else {
        i.aim = face; if (this.press > 0) { this.press -= dt; i.melee = true; return i; } if (far > girth(u) + 10) near();
        // Whoever is down here with them still has to mind the quake.
        if (u.foe === 'boss' && this.casts <= 0 && ready('e') && party.some(o => D(o) < RAID.quake.r - 20 && Math.abs(o.z - u.z) < 60)) { i.e = true; this.casts = 5; return i; }
        if (far < meleeReach(u, 'light') + girth(u) - R && !u.melee && this.wait <= 0 && Math.abs(turn(u.aim, face)) < 0.6) { this.wait = (u.foe === 'imp' ? 0.7 : 1) + m.rnd() * 0.5; if (u.foe !== 'imp' && m.rnd() < 0.4) { this.press = MELEE.hold + MELEE.heavy.wind * 0.9 + m.rnd() * 0.4; i.melee = true; } else i.light = true; }
        return i;
      }
    }
    // Step out of the way of a wall between us, or walk straight when there is none.
    const chase = () => { if (lit && d < 420) go(ax, ay); else if (this.way) go(...follow(u, this.way)); };
    if (u.foe === 'warlock' || u.foe === 'priest') {
      const close = party.filter(o => D(o) < 230).sort((a, b) => D(a) - D(b))[0], hurt = u.foe === 'priest' && m.units.some(o => o.team === u.team && o.alive && !o.out && o.hp < def(o).hp * 0.85 && D(o) < 900 && sees(u, o)); if (u.cast) return i;
      if (hurt && ready('e') && this.casts < 3) { i.e = !u.prev.e; this.casts = 3.4; return i; }
      if (u.foe === 'warlock' && ready('r') && lit && this.casts <= 0) { i.r = true; this.casts = 5 + m.rnd() * 4; return i; }
      if (close) { const q = Math.atan2(u.y - close.y, u.x - close.x) + this.side * 0.6; go(Math.cos(q) * 0.8 + (1300 - u.x) / 900, Math.sin(q) * 0.8 + (1200 - u.y) / 900); if (D(close) < 95 && this.wait <= 0 && !u.melee) { this.wait = 1.3 + m.rnd(); i.light = true; i.aim = Math.atan2(close.y - u.y, close.x - u.x); return i; } }
      else if (!lit || d > 640) chase(); else go(-ay * this.side, ax * this.side);
      const v = def(u).gun.speed, lead = d / v * 0.8; i.aim = lit ? Math.atan2(foe.y + foe.vy * lead - u.y, foe.x + foe.vx * lead - u.x) : i.aim; i.slope = (foe.z + 35 - muzzle(u)) / Math.max(12, d); if (lit && this.seen > 0.4 && d < def(u).gun.range * 0.9) i.fire = true; return i;
    }
    // The ones who fight hand to hand.
    if (u.cast) { return i; } const near = party.filter(o => D(o) < (u.foe === 'boss' ? RAID.quake.r : SWEEP.r) - 20 && Math.abs(o.z - u.z) < 60).length;
    if (this.press > 0) { this.press -= dt; i.melee = true; if (d > girth(foe) + girth(u)) go(ax, ay); return i; }
    if (this.combo && u.melee?.kind === 'light' && u.melee.phase === 'rec' && u.melee.hit.length && u.jab < MELEE.chain - 1) { i.light = true; return i; }
    if (this.casts <= 0) {
      if (u.foe === 'boss' && this.rite <= 0 && u.hp < def(u).hp * RITE.from && d < 480 && ready('e')) { i.c = true; this.rite = RITE.every + m.rnd() * 6; this.casts = 6; this.wait = Math.max(this.wait, 1); return i; }
      const spell = u.foe === 'boss' ? near > 0 && ready('e') ? 'e' : ready('r') ? 'r' : lit && d > 280 && d < 560 && ready('q') ? 'q' : null : u.foe === 'brute' && near > 0 && ready('e') ? 'e' : null;
      if (spell) { i[spell] = true; this.casts = (u.foe === 'boss' ? m.rage ? 2.6 : 3.6 : 5) + m.rnd() * 2; this.wait = Math.max(this.wait, 0.5); return i; }
    }
    const reach = meleeReach(u, 'light') + meleeLunge(u, 'light') * 0.6; if (d > girth(foe) + girth(u) + 6) chase();
    if (u.foe === 'imp' && lit && d > 200 && d < 420 && u.cd.dash <= 0 && m.rnd() < 0.03) i.dash = true;
    // Slow, heavy blows with a clear rest between them, so there is time to read and block each one.
    if (lit && d < reach && !u.melee && this.wait <= 0 && Math.abs(turn(u.aim, to)) < 0.6 && Math.abs(foe.z - u.z) < 62 * FOES[u.foe!].size) {
      this.wait = (u.foe === 'imp' ? 0.9 : u.foe === 'boss' ? m.rage ? 0.9 : 1.25 : 1.3) + m.rnd() * 0.8 - this.skill * 0.35; this.combo = m.rnd() < 0.2 + this.skill * 0.4;
      if (u.foe !== 'imp' && m.rnd() < 0.35) { this.press = MELEE.hold + MELEE.heavy.wind * 0.9 + m.rnd() * 0.9; i.melee = true; } else i.light = true;
    }
    return i;
  }
}

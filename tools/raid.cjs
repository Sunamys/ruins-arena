// Pictures of the raid into dist/checks: node tools/raid.cjs demons | pit | fight | soar
const { open, out, png } = require('./page.cjs');
(async () => {
  const { b, p } = await open({ width: 1280, height: 760 }), what = process.argv[2] ?? 'fight';
  if (what === 'demons') {
    const all = await p.evaluate(() => { const { view } = game(); return [['boss', 'orc'], ['brute', 'orc'], ['warlock', 'elf'], ['priest', 'human'], ['imp', 'human']].flatMap(([f, c]) => [['front', -0.55], ['back', 2.6]].map(([n, yaw]) => { const cv = document.createElement('canvas'); cv.width = 900; cv.height = 720; view.portrait(cv, c, yaw, f); return [`${f}-${n}.png`, cv.toDataURL()]; })); });
    for (const [n, u] of all) png(n, u); await b.close(); return;
  }
  await p.click('[data-m=raid]'); await p.screenshot({ path: `${out}/raid-lobby.png` }); await p.click('#play'); await p.waitForTimeout(400);
  await p.evaluate(() => { const g = game(), { match: m, view, look } = g, draw = view.draw.bind(view); window.step = m.step.bind(m); m.step = () => {}; window.show = (n, still) => { view.draw = () => {}; const me = game().me, pr = m.units.map(u => ({ x: u.x, y: u.y, z: u.z })); for (let i = 0; i < n; i++) draw(m, me, look, 1 / 60, 1, pr); }; m.units.forEach(u => { u.safe = 0; }); });
  if (what === 'pit') {
    const views = { start: [{ x: 1300, y: 2290 }, -1.57, 0.03], circle: [{ x: 1300, y: 1560 }, -1.57, 0.05], side: [{ x: 560, y: 1500 }, -0.5, 0.0], back: [{ x: 1500, y: 700 }, 1.9, 0.02], above: [{ x: 1300, y: 1900 }, -1.57, -0.5] };
    for (const [k, [o, yaw, pitch]] of Object.entries(views)) { await p.evaluate(([o, yaw, pitch]) => { const { me, look } = game(); Object.assign(me, o, { aim: yaw }); look.yaw = yaw; look.pitch = pitch; show(10); }, [o, yaw, pitch]); await p.screenshot({ path: `${out}/pit-${k}.png` }); }
  } else if (what === 'soar') {
    // Runs the first flight for real, and stops for a picture at each stage. The party cannot be hurt.
    await p.evaluate(() => { const { match: m, me, look } = game(), boss = m.units[5]; m.pulled = true; Object.assign(me, { x: 1300, y: 1800, aim: -1.57 }); look.yaw = -1.57; look.pitch = 0.12; boss.hp = 4400; boss.x = 1300; boss.y = 1150; m.units.slice(6).forEach(u => { u.alive = false; }); for (let i = 1; i < 5; i++) Object.assign(m.units[i], { x: i < 3 ? 960 + i * 70 : 1370 + i * 70, y: 1560 + (i % 2) * 70 }); });
    for (const [k, t] of [['rise', 1.1], ['hover', 3.3], ['mark', 5.1], ['dive', 5.72], ['crash', 0]]) {
      await p.evaluate(([k, t]) => { const { match: m, view, me, look } = game(), boss = m.units[5]; for (let i = 0; i < 400; i++) { window.step(m.units.map(u => { u.hp = u.foe ? u.hp : Math.max(u.hp, 300); return { ...u.prev, mx: 0, my: 0, fire: false, melee: false, e: false, q: false, r: false, aim: u.aim }; })); for (const e of m.events) view.event(e, m, me); m.events = []; if (i % 15 === 0) show(1); if (t ? boss.soar >= t : !boss.soar) break; } show(5); }, [k, t]); await p.screenshot({ path: `${out}/soar-${k}.png` });
    }
  } else {
    await p.evaluate(() => { const { match: m, me, look } = game(), [boss, brute, lock, priest] = m.units.slice(5); m.pulled = true; Object.assign(me, { x: 1300, y: 1700, aim: -1.57 }); look.yaw = -1.57; look.pitch = 0.02; Object.assign(boss, { x: 1330, y: 1420, aim: 1.7, cast: { slot: 'e', t: 0.8, dur: 1.4, tx: 0, ty: 0 } }); Object.assign(brute, { x: 1060, y: 1400, aim: 1.2, sleep: 8 }); Object.assign(lock, { x: 1560, y: 1300, aim: 2 }); Object.assign(priest, { x: 1200, y: 1180, aim: 1.6, cast: { slot: 'e', t: 1, dur: 2.4, tx: 0, ty: 0 } }); m.units[1].x = 1180; m.units[1].y = 1560; m.units[2].x = 1480; m.units[2].y = 1600; m.fields.push({ kind: 'fire', x: 1480, y: 1560, z: 0, r: 105, t: 4, team: 1, by: 5, arm: 0 }, { kind: 'fire', x: 1130, y: 1600, z: 0, r: 105, t: 7.6, team: 1, by: 5, arm: 0.6 }); m.shots.push({ x: 1500, y: 1430, z: 60, sl: 0, vx: -200, vy: 795, left: 500, dmg: 1, team: 1, by: 7, kind: 'gun', hit: [] }); show(30); });
    await p.waitForTimeout(200); await p.screenshot({ path: `${out}/raid-fight.png` });
  }
  await b.close();
})().catch(e => { console.error(String(e.stack ?? e).slice(0, 700)); process.exit(1); });

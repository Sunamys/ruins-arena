// Pictures into dist/checks: node tools/look.cjs classes   (every class from the front, side and back)
//                            node tools/look.cjs map       (views of the arena with fighters standing in it)
const { open, out, png } = require('./page.cjs');
(async () => {
  const { b, p } = await open();
  if (process.argv[2] === 'map') {
    await p.click('#play');
    await p.evaluate(() => {
      const { match: m, me, view, look } = game(), draw = view.draw.bind(view); document.getElementById('hud').hidden = true; m.step = () => {}; view.draw = () => {}; m.units.forEach(u => { u.safe = 0; });
      window.go = (o, yaw, pitch) => { Object.assign(me, { vx: 0, vy: 0, aim: yaw, ...o }); look.yaw = yaw; look.pitch = pitch; const pr = m.units.map(u => ({ x: u.x, y: u.y, z: u.z })); for (let i = 0; i < 25; i++) draw(m, me, look, 1 / 60, 1, pr); };
      [[1300, 840, 180], [1480, 960, 180], [1025, 1295, 150], [1175, 1145, 150], [700, 900, 82.5], [1400, 1200, 94.7], [1100, 1220, 0], [1700, 700, 0], [2050, 430, 0], [1540, 860, 180], [900, 1350, 0]].forEach(([x, y, z], i) => Object.assign(m.units[i + 1], { x, y, z, aim: i, air: false }));
    });
    const views = { start: [{ x: 215, y: 1575, z: 0 }, -0.6, -0.1], bridge: [{ x: 1010, y: 900, z: 180 }, 0, -0.12], under: [{ x: 1020, y: 950, z: 0 }, -0.05, -0.03], pillars: [{ x: 760, y: 1400, z: 0 }, -0.45, -0.05], hop: [{ x: 1025, y: 1145, z: 150 }, 0.75, -0.25], ramp: [{ x: 1400, y: 560, z: 75.8 }, 1.57, 0.05] };
    for (const [k, v] of Object.entries(views)) { await p.evaluate(v => go(...v), v); await p.screenshot({ path: `${out}/map-${k}.png` }); }
  } else {
    const all = await p.evaluate(() => { const { view } = game(); return ['orc', 'elf', 'goblin'].flatMap(c => [['front', -0.55], ['side', -1.9], ['back', 2.6]].map(([n, yaw]) => { const cv = document.createElement('canvas'); cv.width = 1320; cv.height = 800; view.portrait(cv, c, yaw); return [`${c}-${n}.png`, cv.toDataURL()]; })); });
    for (const [n, u] of all) png(n, u);
  }
  await b.close();
})().catch(e => { console.error(String(e).slice(0, 400)); process.exit(1); });

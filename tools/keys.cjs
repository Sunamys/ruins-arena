// Plays with real key presses and checks what the game did: node tools/keys.cjs
const { open } = require('./page.cjs'), assert = require('node:assert/strict');
(async () => {
  const { b, p } = await open({ width: 560, height: 420 }); await p.click('[data-c=elf]');
  await p.locator('#row .vol').evaluate(o => { o.value = '0.3'; o.dispatchEvent(new Event('input')); }); assert.equal(await p.locator('#pause .vol').inputValue(), '0.3'); assert.equal(await p.evaluate(() => localStorage.getItem('arena.volume')), '1.3'); await p.locator('#row .vol').evaluate(o => { o.value = '0'; o.dispatchEvent(new Event('input')); }); await p.reload(); await p.waitForSelector('#play:not(:disabled)'); assert.equal(await p.locator('#row .vol').inputValue(), '0'); console.log('volume ok');
  await p.click('[data-c=elf]'); await p.click('#play');
  await p.evaluate(() => { const { match: m, me, look } = game(); window.log = []; Object.assign(me, { x: 560, y: 300, aim: 0 }); look.yaw = 0; const step = m.step.bind(m); m.step = i => { m.units.forEach((u, k) => { if (k && k !== 6) { u.alive = false; u.respawn = 999; } }); Object.assign(m.units[6], { x: me.x + 70, y: me.y, hp: 280, sh: 200, safe: 0, stun: 1, vx: 0, vy: 0, alive: true, z: 0, parry: 0 }); step(i); for (const e of m.events) { if (e.type === 'swing' && e.id === 0) log.push(e.heavy ? 'heavy' : 'light'); if (e.type === 'dmg' && e.by === 0) log.push(e.n); if (e.type === 'cast' || e.type === 'stealth') log.push('ability'); } }; });
  const take = () => p.evaluate(() => log.splice(0).join(' '));
  await p.keyboard.press('KeyQ'); await p.waitForTimeout(900); assert.match(await take(), /^light \d+/); await p.keyboard.down('KeyQ'); await p.waitForTimeout(1600); await p.keyboard.up('KeyQ'); assert.match(await take(), /^heavy \d+/); console.log('melee on Q ok');
  await p.evaluate(() => { game().me.res = 100; }); await p.keyboard.press('KeyV'); await p.waitForTimeout(600); assert.ok(await p.evaluate(() => game().me.cd.q > 0)); console.log('ability on V ok');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); assert.ok(await p.locator('#pause .vol').isVisible()); console.log('pause ok'); await p.screenshot({ path: require('./page.cjs').out + '/pause.png' });
  await b.close();
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });

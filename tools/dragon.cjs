// Pictures of the dragon over the arena into dist/checks, near and as people see it: node tools/dragon.cjs   (build first)
const { open, png } = require('./page.cjs');
(async () => {
  const { b, p } = await open({ width: 1280, height: 720 });
  for (const [n, t, near] of [['near', 40, true], ['far', 62, false], ['later', 95, false], ['fire', 18, true]]) { const kind = 'henge';
    const u = await p.evaluate(([kind, t, near]) => { const { view: v } = game(); v.show(kind); v.dragon.fly(t); v.poses.forEach(q => { q.fig.root.visible = false; }); const head = v.dragon.g.children.find(o => o.type === 'Group' && o.children.some(c => c.type === 'Group')), h = v.dragon.g.children[0].geometry.attributes.position, mid = 20 * 15 * 3, a = [h.array[mid], h.array[mid + 1], h.array[mid + 2]], cam = v.cam.clone(); cam.aspect = 16 / 9; cam.fov = near ? 40 : 62; cam.far = 9000; cam.updateProjectionMatrix(); void head; const W = 1300, H = 1300;
      if (near) { const dx = W - a[0], dz = H - a[2], l = Math.hypot(dx, dz); cam.position.set(a[0] + dx / l * 1500 - dz / l * 600, a[1] + 60, a[2] + dz / l * 1500 + dx / l * 600); cam.lookAt(...a); } else { cam.position.set(W, 95, H); cam.lookAt(a[0], a[1] * 0.55, a[2]); } cam.updateMatrixWorld(); const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; v.shoot(cv, cam); return cv.toDataURL('image/png'); }, [kind, t, near]); png(`dragon-${n}.png`, u); }
  await b.close();
})().catch(e => { console.error(String(e.stack ?? e).slice(0, 700)); process.exit(1); });

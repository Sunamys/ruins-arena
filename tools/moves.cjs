// How people move, frame by frame, seen from the side: node tools/moves.cjs [run jab heavy ...] [orc elf human, or a demon: boss brute warlock priest imp]   (build first). Each strip in dist/checks shows one move from left to right.
const { open, out, png } = require('./page.cjs'); const all = ['walk', 'run', 'back', 'strafe', 'idle', 'jab', 'heavy', 'sky', 'vault', 'wheel', 'skywheel', 'charge', 'thrown', 'jump', 'block', 'cast', 'reload', 'slide', 'climb', 'down', 'throw', 'castq', 'caste', 'castr'], court = { boss: 'orc', brute: 'orc', warlock: 'elf', priest: 'human', imp: 'human' }, args = process.argv.slice(2), who = args.filter(a => ['orc', 'elf', 'human'].includes(a) || court[a]), what = args.filter(a => all.includes(a));
(async () => {
  const { b, p } = await open({ width: 900, height: 600 });
  for (const c of who.length ? who : ['orc', 'elf', 'human']) for (const n of what.length ? what : all) { const u = await p.evaluate(([c, n, foe]) => { const cv = document.createElement('canvas'); game().view.strip(cv, c, n, 8, undefined, foe); return cv.toDataURL(); }, [court[c] ?? c, n, court[c] ? c : null]); png(`move-${n}-${c}.png`, u); }
  await b.close();
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });

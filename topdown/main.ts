import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import '@fontsource/alegreya-sans-sc/latin-800.css';
import './style.css';
import { CLASSES, DT, LIMIT, MATCH, MELEE, Match, idle, type Cls, type Input, type Slot, type Unit } from './sim';
import { Brain } from './bots';
import { TEAM, paintMap, paintUnit, type Look } from './art';
import { View } from './view';
import { setMuted, sfx, unlock } from './audio';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T, ALL: Cls[] = ['warden', 'stalker', 'weaver'], NAMES = ['Bramble', 'Sorrel', 'Tansy', 'Rook', 'Fennel'];
let match: Match | null = null, me: Unit, brains: (Brain | null)[] = [], view: View, pick: Cls = 'warden', live = false, muted = false, attract = true, msgT = 0;
const looks = {} as Record<Cls, [Look, Look]>, held = new Set<string>(), taps = new Set<string>(), mouse = { x: innerWidth / 2, y: innerHeight / 2 };

// ---- Input. A tap shorter than one step still counts, so nothing is dropped at low frame rates.
const down = (k: string) => { held.add(k); taps.add(k); }, on = (...k: string[]) => k.some(q => held.has(q) || taps.has(q));
addEventListener('keydown', e => { if (e.code === 'Escape' && match && !match.over && !attract) { live ? stop() : resume(); return; } if (!live || e.metaKey) return; unlock(); if (e.code === 'Tab') { e.preventDefault(); board('Scores', false); } e.preventDefault(); if (!e.repeat) down(e.code); });
addEventListener('keyup', e => { held.delete(e.code); if (e.code === 'Tab' && match && !match.over) $('board').hidden = true; });
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }); $('view').addEventListener('pointerdown', e => { if (!live) return; unlock(); mouse.x = e.clientX; mouse.y = e.clientY; }); addEventListener('mousedown', e => { if (live) { down('M' + e.button); e.preventDefault(); } }); addEventListener('mouseup', e => held.delete('M' + e.button)); addEventListener('contextmenu', e => { if (live) e.preventDefault(); }); addEventListener('blur', () => { held.clear(); if (live && !match?.over) stop(); });
function read(): Input {
  const p = view.world(mouse.x, mouse.y), i = idle(); i.mx = +on('KeyD', 'ArrowRight') - +on('KeyA', 'ArrowLeft'); i.my = +on('KeyS', 'ArrowDown') - +on('KeyW', 'ArrowUp'); i.aim = Math.atan2(p.y - me.y, p.x - me.x); i.tx = p.x; i.ty = p.y;
  i.fire = on('M0'); i.melee = on('M2', 'KeyV'); i.parry = on('KeyF'); i.dash = on('ShiftLeft', 'ShiftRight', 'Space'); i.reload = on('KeyX'); i.q = on('KeyQ'); i.e = on('KeyE'); i.r = on('KeyR'); i.c = on('KeyC'); taps.clear(); return i;
}
const go = (v: boolean) => { live = v; held.clear(); taps.clear(); document.body.classList.toggle('live', v); };
function stop() { go(false); $('board').hidden = true; $('pause').hidden = false; $('resume').focus(); } function resume() { $('pause').hidden = true; go(true); (document.activeElement as HTMLElement | null)?.blur(); }

function setup(player: boolean) {
  const skill = +$<HTMLSelectElement>('skill').value, m = new Match(1 + Math.floor(Math.random() * 2e9)); brains = []; let n = 0;
  const mates = ALL.filter(c => c !== pick); [pick, ...mates].forEach((c, i) => { const you = player && !i; m.add(0, c, you ? 'You' : NAMES[n++]!, !you); brains.push(you ? null : new Brain(player ? 0.45 : 0.6)); }); ALL.forEach(c => { m.add(1, c, NAMES[n++ % 5]! + (n > 5 ? ' II' : ''), true); brains.push(new Brain(player ? skill : 0.6)); });
  match = m; me = m.units[0]!; prev = []; view.reset(); m.events = []; attract = !player;
}
function begin() { unlock(); setup(true); for (const id of ['lobby', 'board', 'pause']) $(id).hidden = true; $('hud').hidden = false; $('feed').replaceChildren(); dock(); say('Capture the zones', 2); go(true); (document.activeElement as HTMLElement | null)?.blur(); }
function lobby() { go(false); for (const id of ['board', 'pause', 'hud']) $(id).hidden = true; $('lobby').hidden = false; setup(false); }
const say = (s: string, t = 1.1) => { $('msg').textContent = s; msgT = t; };
function board(title: string, end: boolean) { $('result').textContent = title; $('after').hidden = !end; $('rows').replaceChildren(...[...match!.units].sort((a, b) => a.team - b.team || b.k - a.k).map(u => { const r = document.createElement('tr'); if (u === me) r.className = 'me'; [u.name, CLASSES[u.cls].name, u.k, u.d].forEach((v, i) => { const d = document.createElement('td'); d.textContent = String(v); if (!i) d.className = 't' + u.team; r.append(d); }); return r; })); $('board').hidden = false; }

// ---- HUD
interface KeyBox { el: HTMLElement; shade: HTMLElement; num: HTMLElement; get: () => [left: number, total: number, ok: boolean] } let boxes: KeyBox[] = [];
function dock() {
  const k = CLASSES[me.cls].kit, slot = (s: 'q' | 'e' | 'r') => () => [me.cd[s], k[s].cd, me.res >= k[s].cost && me.lock <= 0] as [number, number, boolean], defs: [string, string, string, KeyBox['get']][] = [['Q', k.q.name, k.q.text, slot('q')], ['E', k.e.name, k.e.text, slot('e')], ['R', k.r.name, k.r.text, slot('r')], ['C', k.c.name, k.c.text, () => [0, 1, me.ult >= 100]], ['F', 'Parry', '', () => [me.cd.parry, MELEE.parryCd, true]], ['Shift', 'Dash', '', () => [me.cd.dash, 4.5, me.root <= 0]]];
  boxes = defs.map(([key, name, , get]) => { const el = document.createElement('div'), b = document.createElement('b'), t = document.createElement('span'), shade = document.createElement('em'), num = document.createElement('s'); el.className = 'key'; b.textContent = key; t.textContent = name; el.append(b, t, shade, num); return { el, shade, num, get }; }); $('keys').replaceChildren(...boxes.map(b => b.el));
}
const q1 = (s: string) => document.querySelector<HTMLElement>(s)!, sx = (s: string, v: number) => { q1(s).style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`; }, text = (e: HTMLElement, s: string) => { if (e.textContent !== s) e.textContent = s; };
function hud(dt: number) {
  const m = match!, c = CLASSES[me.cls], left = Math.max(0, MATCH - m.time); text($('s0'), String(m.score[0])); text($('s1'), String(m.score[1])); text($('clock'), `${left / 60 | 0}:${String(left % 60 | 0).padStart(2, '0')}`); m.zones.forEach((z, i) => { ($('zones').children[i] as HTMLElement).className = z.owner < 0 ? '' : 't' + z.owner; });
  sx('.sh i', me.sh / 100); sx('.hp i', me.hp / c.hp); sx('.rs i', me.res / 100); text(q1('.hp span'), `${Math.ceil(me.hp)} health`); text(q1('.rs span'), `${Math.floor(me.res)} ${c.resource.toLowerCase()}`);
  boxes.forEach((b, i) => { const [l, t, ok] = b.get(), ult = i === 3; b.shade.style.transform = `scaleY(${ult ? 1 - me.ult / 100 : Math.min(1, l / t)})`; text(b.num, ult ? (me.ult < 100 ? `${Math.floor(me.ult)}%` : '') : l > 0 ? (l < 1 ? l.toFixed(1) : String(Math.ceil(l))) : ''); b.el.classList.toggle('no', !ok && l <= 0 && !ult); b.el.classList.toggle('up', ult && ok); });
  text(q1('#ammo b'), me.reload > 0 ? '…' : String(me.ammo)); text(q1('#ammo span'), me.reload > 0 ? 'reloading' : `of ${c.gun.mag}`);
  $('cast').hidden = !me.cast; if (me.cast) { sx('#cast i', me.cast.t / me.cast.dur); text(q1('#cast span'), c.kit[me.cast.slot].name); }
  if (!me.alive) say(`Back in ${Math.max(1, Math.ceil(me.respawn))}`, 0.1); else if (me.stun > 0) say('Stunned', 0.1); else if (me.hex > 0) say('Hexed', 0.1); else if ((msgT -= dt) <= 0) text($('msg'), '');
}
function events(m: Match) {
  for (const e of m.events) {
    if (attract && e.type !== 'deny') { quiet(() => view.event(e, m, me)); continue; } view.event(e, m, me);
    if (e.type === 'kill') { const d = document.createElement('div'), a = document.createElement('span'), b = document.createElement('span'), k = m.units[e.by]!, v = m.units[e.id]!; a.className = 't' + k.team; a.textContent = k.name; b.className = 't' + v.team; b.textContent = v.name; d.append(a, ' beat ', b); $('feed').append(d); setTimeout(() => d.remove(), 5000); while ($('feed').children.length > 5) $('feed').firstChild!.remove(); }
    else if (e.type === 'deny') say(e.why, 0.8); else if (e.type === 'zone') say(`Zone ${'ABC'[e.i]} ${e.team ? 'lost' : 'captured'}`, 1.4);
    else if (e.type === 'over') { go(false); const [a, b] = m.score; board(a === b ? 'Draw' : a > b ? `Victory, ${a} to ${b}` : `Defeat, ${a} to ${b}`, true); $('again').focus(); }
  }
  m.events = [];
}
/** The match behind the menu plays silently. */
function quiet(f: () => void) { const saved = { ...sfx }; for (const k of Object.keys(sfx) as (keyof typeof sfx)[]) (sfx as Record<string, unknown>)[k] = () => {}; f(); Object.assign(sfx, saved); }

function cards() {
  $('classes').replaceChildren(...ALL.map(c => { const d = CLASSES[c], b = document.createElement('button'), cv = document.createElement('canvas'), n = document.createElement('strong'), r = document.createElement('span'), ul = document.createElement('ul'); b.type = 'button'; b.className = 'cls'; b.dataset.c = c; b.setAttribute('aria-pressed', String(c === pick)); cv.width = 660; cv.height = 340; portrait(cv, c); n.textContent = d.name; r.textContent = `${d.role}. ${d.gun.name}, ${d.resource.toLowerCase()}.`;
    for (const [s, k] of [['q', 'Q'], ['e', 'E'], ['r', 'R'], ['c', 'C']] as [Slot, string][]) { const li = document.createElement('li'), t = document.createElement('b'); t.textContent = `${k} ${d.kit[s].name}: `; li.append(t, d.kit[s].text.replace('Ultimate. ', '')); ul.append(li); } b.append(cv, n, r, ul); b.onclick = () => { pick = c; document.querySelectorAll<HTMLElement>('.cls').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.c === c))); }; return b; }));
}
function portrait(cv: HTMLCanvasElement, c: Cls) { const g = cv.getContext('2d')!, L = looks[c][0], u = view['map'].under, x = { warden: 1210, stalker: 640, weaver: 1700 }[c], y = { warden: 860, stalker: 640, weaver: 480 }[c]; g.drawImage(u.c, (x - 100 + u.ox) * u.s, (y - 52 + u.oy) * u.s, 200 * u.s, 103 * u.s, 0, 0, 660, 340); g.translate(310, 172); g.fillStyle = 'rgba(38,58,66,.4)'; g.beginPath(); g.ellipse(24, 30, 122, 104, 0.3, 0, 7); g.fill(); g.rotate(-0.42); g.scale(3.2, 3.2); const put = (s: Look['body'], a: number, b: number) => g.drawImage(s.c, a - s.ox, b - s.oy, s.c.width / s.s, s.c.height / s.s); put(L.body, 0, 0); put(L.gun, 26, 13); put(L.hand, 18, 16); put(L.hand, 37, 9); put(L.head, 3, 0); }

let last = 0, acc = 0, prev: { x: number; y: number }[] = [];
function frame(now: number) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; const m = match!;
  if (live || attract) { acc += dt; while (acc >= DT) { acc -= DT; prev = m.units.map(u => ({ x: u.x, y: u.y })); m.step(m.units.map((u, i) => brains[i] ? brains[i]!.decide(m, u) : read())); events(m); if (attract && m.over) { setup(false); return; } if (!live && !attract) break; } }
  view.draw(m, me, attract || !live ? { x: innerWidth / 2, y: innerHeight / 2 } : mouse, live || attract ? dt : 0, acc / DT, prev); if (!attract) hud(dt);
}
async function boot() {
  await Promise.all(['500 17px "Alegreya Sans"', '700 17px "Alegreya Sans"', '800 17px "Alegreya Sans"', '800 17px "Alegreya Sans SC"'].map(f => document.fonts.load(f).catch(() => null))); await new Promise(r => setTimeout(r, 30));
  for (const c of ALL) looks[c] = [paintUnit(c, 0), paintUnit(c, 1)]; view = new View($<HTMLCanvasElement>('view'), paintMap(), looks); view.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; cards(); setup(false);
  const p = $<HTMLButtonElement>('play'); p.disabled = false; p.onclick = $('again').onclick = begin; $('swap').onclick = $('back').onclick = lobby; $('resume').onclick = resume; $('mute').onclick = () => { muted = !muted; setMuted(muted); $('mute').textContent = muted ? 'Sound off' : 'Sound on'; }; if (matchMedia('(pointer: coarse) and (hover: none)').matches) $('lead').textContent = 'This prototype needs a mouse and keyboard. You can watch the bots play behind this panel.';
  requestAnimationFrame(frame); Object.assign(window, { game: () => ({ match, me, view }) });
}
boot().catch(e => { console.error(e); $('lead').textContent = 'The arena could not start in this browser. Try a recent version of Chrome, Edge, Firefox or Safari.'; }); void LIMIT; void TEAM;

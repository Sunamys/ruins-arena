import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import '@fontsource/alegreya-sans-sc/latin-800.css';
import './style.css';
import { CLASSES, DT, FLOW, MATCH, Match, PARRY, POWER, SHIELD, idle, level, type Cls, type Input, type Slot, type Unit } from './sim';
import { Brain } from './bots';
import { View, type Look } from './view';
import { setMuted, setVolume, sfx, unlock } from './audio';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T, ALL: Cls[] = ['orc', 'elf', 'goblin'], NAMES = ['Bramble', 'Sorrel', 'Yarrow', 'Thistle', 'Clover', 'Tansy', 'Rook', 'Fennel', 'Burdock', 'Nettle', 'Hazel', 'Moss'];
let match: Match | null = null, me: Unit, brains: (Brain | null)[] = [], view: View, pick: Cls = 'orc', live = false, muted = false, attract = true, msgT = 0;
const held = new Set<string>(), taps = new Set<string>(), look: Look = { yaw: 0, pitch: -0.1 }, mouse = { x: innerWidth / 2 };
const store = { get(k: string, d: number) { try { return +(localStorage.getItem('arena.' + k) ?? d) || d; } catch { return d; } }, set(k: string, v: number) { try { localStorage.setItem('arena.' + k, String(v)); } catch { /* storage blocked: keep playing */ } } };
let speed = store.get('speed', 1), wasLocked = false;
// ---- Mouse look. The pointer is captured when the browser allows it; otherwise the screen edges keep turning the view.
const locked = () => document.pointerLockElement === $('view');
async function capture() { if (locked()) return; try { await $('view').requestPointerLock(); } catch { /* refused: edge turning takes over */ } }
document.addEventListener('pointerlockchange', () => { if (wasLocked && !locked() && live && !match?.over) stop(); wasLocked = locked(); });
function edges(dt: number) { if (locked()) return; const e = innerWidth * 0.12, q = mouse.x < e ? mouse.x / e - 1 : mouse.x > innerWidth - e ? 1 - (innerWidth - mouse.x) / e : 0; look.yaw += q * 3 * dt; }

// ---- Input. A tap shorter than one step still counts, so nothing is dropped at low frame rates.
const down = (k: string) => { held.add(k); taps.add(k); }, on = (...k: string[]) => k.some(q => held.has(q) || taps.has(q));
addEventListener('keydown', e => { if (e.code === 'Escape' && match && !match.over && !attract) { live ? stop() : resume(); return; } if (!live || e.metaKey) return; unlock(); if (e.code === 'Tab') { e.preventDefault(); board('Scores', false); } e.preventDefault(); if (!e.repeat) down(e.code); });
addEventListener('keyup', e => { held.delete(e.code); if (e.code === 'Tab' && match && !match.over) $('board').hidden = true; });
addEventListener('mousemove', e => { mouse.x = e.clientX; if (!live) return; const x = Math.max(-250, Math.min(250, e.movementX)), y = Math.max(-250, Math.min(250, e.movementY)); look.yaw += x * 0.0023 * speed; look.pitch = Math.max(-0.62, Math.min(0.38, look.pitch - y * 0.0019 * speed)); }); $('view').addEventListener('click', () => { if (live) { unlock(); void capture(); } }); addEventListener('mousedown', e => { if (live) { down('M' + e.button); e.preventDefault(); } }); addEventListener('mouseup', e => held.delete('M' + e.button)); addEventListener('contextmenu', e => { if (live) e.preventDefault(); }); addEventListener('blur', () => { held.clear(); if (live && !match?.over) stop(); });
// Crouch is on Control, and no page can stop Ctrl+W from closing its tab. So: ask before closing mid-match, and in full screen take those keys over where the browser allows it.
addEventListener('beforeunload', e => { if (live && !match?.over) e.preventDefault(); });
const keys = (navigator as Navigator & { keyboard?: { lock?: (k: string[]) => Promise<void> } }).keyboard;
async function full() { try { if (document.fullscreenElement) { await document.exitFullscreen(); return; } await document.documentElement.requestFullscreen(); await keys?.lock?.(['ControlLeft', 'ControlRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyR', 'KeyF', 'KeyC', 'KeyV', 'KeyX', 'KeyT', 'KeyN', 'Tab', 'Space', 'ShiftLeft']); } catch { /* not allowed here: the window stays as it is */ } }
function read(): Input {
  const i = idle(), t = view.target(match!, me, look), f = +on('KeyW', 'ArrowUp') - +on('KeyS', 'ArrowDown'), d = +on('KeyD', 'ArrowRight') - +on('KeyA', 'ArrowLeft'), c = Math.cos(look.yaw), n = Math.sin(look.yaw); i.mx = c * f - n * d; i.my = n * f + c * d; i.aim = t.aim; i.tx = t.x; i.ty = t.y; i.slope = t.slope;
  i.fire = on('M0'); i.melee = on('M2', 'KeyQ'); i.parry = on('KeyF'); i.dash = on('ShiftLeft', 'ShiftRight'); i.crouch = on('ControlLeft', 'ControlRight', 'KeyZ'); i.jump = on('Space'); i.reload = on('KeyX'); i.q = on('KeyV'); i.e = on('KeyE'); i.r = on('KeyR'); i.c = on('KeyC'); taps.clear(); return i;
}
const go = (v: boolean) => { live = v; held.clear(); taps.clear(); document.body.classList.toggle('live', v); };
function stop() { go(false); if (locked()) document.exitPointerLock(); $('board').hidden = true; $('pause').hidden = false; $('resume').focus(); } function resume() { $('pause').hidden = true; go(true); void capture(); (document.activeElement as HTMLElement | null)?.blur(); }

function setup(player: boolean) {
  const skill = +$<HTMLSelectElement>('skill').value, m = new Match(1 + Math.floor(Math.random() * 2e9)); brains = []; let n = 0;
  const mates = [...ALL.filter(c => c !== pick), ...ALL]; [pick, ...mates].forEach((c, i) => { const you = player && !i; m.add(0, c, you ? 'You' : NAMES[n++]!, !you); brains.push(you ? null : new Brain(player ? 0.45 : 0.6)); }); [...ALL, ...ALL].forEach(c => { m.add(1, c, NAMES[n++]!, true); brains.push(new Brain(player ? skill : 0.6)); });
  match = m; me = m.units[0]!; prev = []; view.reset(); m.events = []; attract = !player;
}
function begin() { unlock(); setup(true); for (const id of ['lobby', 'board', 'pause']) $(id).hidden = true; $('hud').hidden = false; $('feed').replaceChildren(); dock(); say('Capture the zones', 2); look.yaw = me.aim; look.pitch = -0.1; go(true); void capture(); (document.activeElement as HTMLElement | null)?.blur(); }
function lobby() { go(false); for (const id of ['board', 'pause', 'hud']) $(id).hidden = true; $('lobby').hidden = false; setup(false); }
const say = (s: string, t = 1.1) => { $('msg').textContent = s; msgT = t; };
function board(title: string, end: boolean) { $('result').textContent = title; $('after').hidden = !end; $('rows').replaceChildren(...[...match!.units].sort((a, b) => a.team - b.team || b.k - a.k).map(u => { const r = document.createElement('tr'); if (u === me) r.className = 'me'; [u.name, CLASSES[u.cls].name, u.k, u.d].forEach((v, i) => { const d = document.createElement('td'); d.textContent = String(v); if (!i) d.className = 't' + u.team; r.append(d); }); return r; })); $('board').hidden = false; }

// ---- HUD
interface KeyBox { el: HTMLElement; shade: HTMLElement; num: HTMLElement; get: () => [left: number, total: number, ok: boolean] } let boxes: KeyBox[] = [];
function dock() {
  const k = CLASSES[me.cls].kit, slot = (s: 'q' | 'e' | 'r') => () => [me.cd[s], k[s].cd, me.res >= k[s].cost && me.lock <= 0] as [number, number, boolean], defs: [string, string, string, KeyBox['get']][] = [['V', k.q.name, k.q.text, slot('q')], ['E', k.e.name, k.e.text, slot('e')], ['R', k.r.name, k.r.text, slot('r')], ['C', k.c.name, k.c.text, () => [0, 1, me.ult >= 100]], ['F', 'Shield', '', () => [me.broken, PARRY.stun, !me.air]], ['Shift', 'Dash', '', () => [me.cd.dash, FLOW.dashCd, me.root <= 0]]];
  boxes = defs.map(([key, name, , get]) => { const el = document.createElement('div'), b = document.createElement('b'), t = document.createElement('span'), shade = document.createElement('em'), num = document.createElement('s'); el.className = 'key'; b.textContent = key; t.textContent = name; el.append(b, t, shade, num); return { el, shade, num, get }; }); $('keys').replaceChildren(...boxes.map(b => b.el));
}
const q1 = (s: string) => document.querySelector<HTMLElement>(s)!, sx = (s: string, v: number) => { q1(s).style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`; }, text = (e: HTMLElement, s: string) => { if (e.textContent !== s) e.textContent = s; };
/** One bar for everything that keeps you alive: health, then shield, then the parry charge as a gold overshield. They sit end to end, so its length is how much you can take. */
function life(max: number) {
  const all = max + SHIELD + PARRY.hp, gold = me.alive ? me.stam * PARRY.hp : 0, box = $('life'), put = (s: string, from: number, n: number) => { const e = q1('#life ' + s); e.style.left = `${from / all * 100}%`; e.style.width = `${n / all * 100}%`; };
  put('.h', 0, me.hp); put('.s', me.hp, me.sh); put('.g', me.hp + me.sh, gold); put('u', 0, me.hp + me.sh + gold); q1('#life em').style.backgroundSize = `${50 / all * 100}% 100%`;
  text(q1('#life b'), String(Math.ceil(me.hp + me.sh))); text(q1('#life span'), me.broken > 0 ? 'Broken' : String(Math.ceil(gold))); box.classList.toggle('held', me.parry > 0); box.classList.toggle('broke', me.broken > 0); box.classList.toggle('hurt', me.alive && me.hp < max * 0.35);
}
function hud(dt: number) {
  const m = match!, c = CLASSES[me.cls], left = Math.max(0, MATCH - m.time); text($('s0'), String(m.score[0])); text($('s1'), String(m.score[1])); text($('clock'), `${left / 60 | 0}:${String(left % 60 | 0).padStart(2, '0')}`); m.zones.forEach((z, i) => { ($('zones').children[i] as HTMLElement).className = z.owner < 0 ? '' : 't' + z.owner; });
  life(c.hp); sx('.rs i', me.res / 100); text(q1('.rs span'), `${Math.floor(me.res)} ${c.resource.toLowerCase()}`);
  boxes.forEach((b, i) => { const [l, t, ok] = b.get(), ult = i === 3; b.shade.style.transform = `scaleY(${ult ? 1 - me.ult / 100 : i === 4 ? 1 - me.stam : Math.min(1, l / t)})`; text(b.num, i === 4 ? me.broken > 0 ? String(Math.ceil(me.broken)) : '' : ult ? (me.ult < 100 ? `${Math.floor(me.ult)}%` : '') : l > 0 ? (l < 1 ? l.toFixed(1) : String(Math.ceil(l))) : ''); b.el.classList.toggle('no', !ok && l <= 0 && !ult); b.el.classList.toggle('up', ult && ok); if (i === 4) b.el.classList.toggle('low', me.stam < 0.3); });
  const n = level(me); $('pow').hidden = !n; if (n) { sx('#pow i', me.pow / POWER.time); text(q1('#pow span'), `Power ${n}: deal ${Math.round(n * POWER.dmg * 100)}% more, take ${Math.round(n * POWER.guard * 100)}% less`); }
  text(q1('#ammo b'), me.reload > 0 ? '…' : String(me.ammo)); text(q1('#ammo span'), me.reload > 0 ? 'reloading' : `of ${c.gun.mag}`);
  $('cast').hidden = !me.cast; if (me.cast) { sx('#cast i', me.cast.t / me.cast.dur); text(q1('#cast span'), c.kit[me.cast.slot].name); }
  if (!me.alive) say(`Back in ${Math.max(1, Math.ceil(me.respawn))}`, 0.1); else if (me.broken > 0) say('Shield broken', 0.1); else if (me.trip > 0) say('Knocked down', 0.1); else if (me.stun > 0) say('Stunned', 0.1); else if (me.hex > 0) say('Hexed', 0.1); else if ((msgT -= dt) <= 0) text($('msg'), '');
}
function events(m: Match) {
  for (const e of m.events) {
    if (attract && e.type !== 'deny') { quiet(() => view.event(e, m, me)); continue; } view.event(e, m, me);
    if (e.type === 'kill') { const d = document.createElement('div'), a = document.createElement('span'), b = document.createElement('span'), k = m.units[e.by]!, v = m.units[e.id]!; a.className = 't' + k.team; a.textContent = k.name; b.className = 't' + v.team; b.textContent = v.name; d.append(a, ' beat ', b); $('feed').append(d); setTimeout(() => d.remove(), 5000); while ($('feed').children.length > 5) $('feed').firstChild!.remove(); }
    else if (e.type === 'deny') say(e.why, 0.8); else if (e.type === 'zone') say(`Zone ${'ABC'[e.i]} ${e.team ? 'lost' : 'captured'}`, 1.4);
    else if (e.type === 'over') { go(false); if (locked()) document.exitPointerLock(); const [a, b] = m.score; board(a === b ? 'Draw' : a > b ? `Victory, ${a} to ${b}` : `Defeat, ${a} to ${b}`, true); $('again').focus(); }
  }
  m.events = [];
}
/** The match behind the menu plays silently. */
function quiet(f: () => void) { const saved = { ...sfx }; for (const k of Object.keys(sfx) as (keyof typeof sfx)[]) (sfx as Record<string, unknown>)[k] = () => {}; f(); Object.assign(sfx, saved); }

function cards() {
  $('classes').replaceChildren(...ALL.map(c => { const d = CLASSES[c], b = document.createElement('button'), cv = document.createElement('canvas'), n = document.createElement('strong'), r = document.createElement('span'), ul = document.createElement('ul'); b.type = 'button'; b.className = 'cls'; b.dataset.c = c; b.setAttribute('aria-pressed', String(c === pick)); cv.width = 660; cv.height = 400; view.portrait(cv, c); n.textContent = d.name; r.textContent = `${d.role}. ${d.gun.name}, ${d.resource.toLowerCase()}.`;
    for (const [s, k] of [['q', 'V'], ['e', 'E'], ['r', 'R'], ['c', 'C']] as [Slot, string][]) { const li = document.createElement('li'), t = document.createElement('b'); t.textContent = `${k} ${d.kit[s].name}: `; li.append(t, d.kit[s].text.replace('Ultimate. ', '')); ul.append(li); } b.append(cv, n, r, ul); b.onclick = () => { pick = c; document.querySelectorAll<HTMLElement>('.cls').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.c === c))); }; return b; }));
}
let last = 0, acc = 0, prev: { x: number; y: number; z: number }[] = [];
function frame(now: number) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; const m = match!;
  if (live || attract) { acc += dt; while (acc >= DT) { acc -= DT; prev = m.units.map(u => ({ x: u.x, y: u.y, z: u.z })); m.step(m.units.map((u, i) => brains[i] ? brains[i]!.decide(m, u) : read())); events(m); if (attract && m.over) { setup(false); return; } if (!live && !attract) break; } }
  if (attract) { look.yaw += Math.atan2(Math.sin(me.aim - look.yaw), Math.cos(me.aim - look.yaw)) * (1 - Math.exp(-2 * dt)); look.pitch = -0.16; } else if (live) edges(dt);
  view.draw(m, me, look, live || attract ? dt : 0, acc / DT, prev, attract); if (!attract) hud(dt);
}
async function boot() {
  await Promise.all(['500 17px "Alegreya Sans"', '700 17px "Alegreya Sans"', '800 17px "Alegreya Sans"', '800 17px "Alegreya Sans SC"'].map(f => document.fonts.load(f).catch(() => null))); await new Promise(r => setTimeout(r, 30));
  view = new View($<HTMLCanvasElement>('view'), $<HTMLCanvasElement>('over')); view.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; cards(); setup(false);
  const p = $<HTMLButtonElement>('play'); p.disabled = false; p.onclick = $('again').onclick = begin; $('swap').onclick = $('back').onclick = lobby; $('resume').onclick = resume; $('mute').onclick = () => { muted = !muted; setMuted(muted); $('mute').textContent = muted ? 'Sound off' : 'Sound on'; }; if (matchMedia('(pointer: coarse) and (hover: none)').matches) $('lead').textContent = 'This prototype needs a mouse and keyboard. You can watch the bots play behind this panel.';
  for (const b of document.querySelectorAll<HTMLButtonElement>('.full')) { b.hidden = !document.fullscreenEnabled; b.onclick = () => void full(); } document.addEventListener('fullscreenchange', () => document.querySelectorAll('.full').forEach(b => { b.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; })); const sp = $<HTMLInputElement>('speed'); sp.value = String(speed); sp.oninput = () => { speed = +sp.value; store.set('speed', speed); }; const vols = [...document.querySelectorAll<HTMLInputElement>('.vol')], setVol = (v: number) => { setVolume(v); vols.forEach(o => { o.value = String(v); }); }; /* stored as 1 to 2, since the store treats 0 as missing */ setVol(store.get('volume', 2) - 1); for (const o of vols) { o.oninput = () => { unlock(); if (muted) $('mute').click(); setVol(+o.value); store.set('volume', 1 + +o.value); }; o.onchange = () => sfx.sample(); } const ef = $('effect'), show = () => { ef.textContent = view.paint ? 'Brush effect on' : 'Brush effect off'; }; view.paint = store.get('paint', 1) === 1; ef.onclick = () => { view.paint = !view.paint; store.set('paint', view.paint ? 1 : 2); show(); }; show();
  requestAnimationFrame(frame); Object.assign(window, { game: () => ({ match, me, view, look }) });
}
boot().catch(e => { console.error(e); $('lead').textContent = 'The arena could not start in this browser. Try a recent version of Chrome, Edge, Firefox or Safari.'; });

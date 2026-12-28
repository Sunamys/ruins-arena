import type { Cls, Slot } from './sim';
import { mix, hex, css, reseed, rnd, settle, sheet, smooth, wash, type Pt } from './paint';

/** The abilities as little painted miniatures on a 24 by 24 grid. Each is a ground color and then shapes from back to front: `f` is a filled wash, a number is a brush line that wide. */
type Part = [kind: 'f' | number, color: string, path: string];
type What = Slot | 'block' | 'dash' | 'air' | 'shot' | 'vault';
const round = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const INK = '#2c2430', IRON = '#454050', GOLD = '#eab036', CREAM = '#fff3cf', BLOOD = '#c4281f', STONE = '#a8977c', SHADE = '#786a5c', WOOD = '#7d4c28';
const SLAB: Part[] = [['f', STONE, 'M-1 17.5h26V25H-1z'], ['f', SHADE, 'M-1 21.500h26V25H-1z']];
const ART: Record<Cls, Record<Exclude<What, 'block' | 'dash'>, [string, ...Part[]]>> = {
  orc: {
    q: ['#dd7434', ['f', '#f3b25a', round(15, 12, 9)], [1.7, CREAM, 'M1 7.500h5M0 12.500h5M1 17.500h4.500'], ['f', '#f4e6c0', 'M10 9L8 1.500l6.500 5zM16 8l4.500-6 .5 8z'], ['f', INK, 'M7 19.500C5.500 11 10 6 15 6c5 0 7 5 7 9l-1 4.500z'], [2.3, GOLD, 'M6.500 19.500h15.500'], [1, GOLD, 'M10 15c1-3.500 3-5.500 6-5.500']],
    e: ['#d8b45c', [1.4, CREAM, 'M2.500 12a10 10 0 0 1 4-7.500M21.500 14a10 10 0 0 1-3 5.500'], [2.8, WOOD, 'M5 21L14.500 7'], ['f', IRON, 'M11 3.500c5-2.500 11 .5 11.500 7-3.500-1.500-6-.5-8 1.500L9.500 8z'], [1.3, '#f2ecd8', 'M12.500 3c4.500-1 9 2 9.500 7'], ['f', BLOOD, 'M17 13.500c1.700 2.300 2.400 3.600 2.400 4.900a2.400 2.400 0 0 1-4.800 0c0-1.300.7-2.600 2.400-4.900z']],
    r: ['#79b4c4', ['f', '#f1dfb0', round(18.5, 5.5, 3)], ['f', '#7d9c46', 'M-1 18c8-2 17-2 26 0v7H-1z'], ['f', STONE, 'M7 20.500L7.500 5c1.200-2.500 6-3.500 8-.8L17.500 20.500z'], ['f', SHADE, 'M13 3c1.200 0 2.200.6 2.700 1.500L17.500 20.500H13.500z'], [1.8, '#f0deb4', 'M4 20.500l-2.500-4M7 18.500L5 14.500M20 20.500l2.500-4M18 18l1.500-3.500']],
    c: ['#6d3f86', [1.6, '#ffd97a', 'M12 0v2M2.500 3.500L4 5M21.500 3.500L20 5M1 12h1.500M22.500 12H24'], ['f', GOLD, 'M12 2.500l8.500 3v6.500c0 5-3.500 8.500-8.500 10.500C7 20.500 3.500 17 3.500 12V5.500z'], ['f', '#b83426', 'M12 5.500l5.700 2v4.700c0 3.500-2.400 5.800-5.700 7.300-3.300-1.500-5.700-3.800-5.700-7.300V7.500z'], [1.5, CREAM, 'M12.500 6l-2.300 4.200 3.600 2-2.600 5']],
    air: ['#e0843f', ['f', CREAM, 'M2 21C1.500 9 10 2 22 3 13 6 8.500 11.500 7 21z'], ['f', '#f7c860', 'M5 21C5 12 11 6 18 4.500 12 8 8.500 13 7 21z'], [2.2, INK, 'M9 20.500L18.500 9'], ['f', BLOOD, round(15.5, 18, 1.9)], ['f', BLOOD, round(20.5, 14.5, 1.6)], ['f', BLOOD, round(20, 20, 1.2)]],
    shot: ['#5e6f8e', ['f', '#d8432a', 'M12 5C7 5 5 8 0 6c2 2.500 2 3 1 5.500 2 .5 2 1.500-1 4 5-.5 7 3.500 12 3.500z'], ['f', '#f8b93c', 'M12 8c-4 0-5 1.700-8 1.500 1.500 1.500 1.500 3 0 4.500 3 0 4 2 8 2z'], ['f', INK, round(15.5, 12, 6.5)], ['f', '#8b8798', round(17.2, 9.4, 1.9)]],
    vault: ['#8cc3c2', ...SLAB, ['f', CREAM, 'M1 14.500C5 7.500 17 5.500 23 10.500 16 9.500 7 10.500 1 14.500z'], [2.2, WOOD, 'M9 15.500L17 8'], ['f', IRON, 'M15 3.500c4.500-1 8 2.500 8 7.500l-6.500-1.500z'], ['f', BLOOD, round(6, 15.5, 1.4)]],
  },
  elf: {
    q: ['#4d63a0', ['f', '#8ea2d6', 'M-1 16c8-4 17-1 26-5v14H-1z'], ['f', '#f7efdb', 'M1.500 12S6 5.500 12 5.500 22.500 12 22.500 12 18 18.500 12 18.500 1.500 12 1.500 12z'], ['f', '#37968c', round(12, 12, 4)], ['f', INK, round(12, 12, 1.8)], [2.6, '#cdb6ec', 'M3 21C9 18 16 9 21.500 3']],
    // A poisoned arrow: its broad head is coated in green that runs off it in drops.
    e: ['#5b3a7c', ['f', '#8a64ad', round(12, 12, 10)], [2.2, '#e0a45c', 'M3 21L16 8'], ['f', CREAM, 'M0 17.500L4 13.500l3.500.5L3.500 18zM6.500 24L10.500 20l-.5-3.500L6 20.500z'], ['f', '#143d1e', 'M24 0L20 15 15.700 8.300 9 4z'], ['f', '#4fb832', 'M22.800 1.200L19.300 12.300 16.200 7.800 11.700 4.700z'], ['f', '#d2fa70', 'M21.800 2.200L16.500 7.200 13.200 4.900z'], ['f', '#7fe03c', 'M19.500 14.500c1.500 2.200 2.200 3.300 2.200 4.500a2.200 2.200 0 0 1-4.400 0c0-1.200.7-2.300 2.200-4.500z'], ['f', '#7fe03c', 'M14.200 12c1 1.500 1.500 2.300 1.500 3.100a1.500 1.500 0 0 1-3 0c0-.8.500-1.600 1.500-3.100z']],
    r: ['#2f4a86', ['f', '#f8e7a4', 'M14 1.500a10.500 10.500 0 1 0 8.500 15A9 9 0 0 1 14 1.500z'], [2.6, '#e58f38', 'M12 21v-7.500M12 14L5.500 9.500M12 14l8.500-3'], ['f', '#fff8e0', round(20, 4, 1.1)], ['f', '#e58f38', round(12, 20, 2)]],
    c: ['#40357f', [2.4, '#fff0b8', 'M22.500 1.500L11.500 12.500'], [1.8, '#8fd4ec', 'M15 1.500L8.500 8'], [1.8, '#f49ab4', 'M22.500 9.500L16 16'], ['f', '#ffcf46', 'M8.500 9.500l2.300 4.900 5.400.6-4 3.700 1.100 5.300-4.800-2.700L3.700 24l1.100-5.300-4-3.700 5.400-.6z']],
    air: ['#88c6cd', [1.6, '#3a8494', 'M4.500 2.500v9M20 2.500v5M2 6v4'], ['f', GOLD, 'M8.500 0h7.500v11l5 3.500V19H8.500z'], ['f', '#b97a1e', 'M8.500 9.500h7.500l5 5h-12.500z'], [2, CREAM, 'M4 22h17M4.500 19l-3-2.500M22 21.500l1.500-3']],
    shot: ['#5fa08c', [1.7, WOOD, 'M2 12h15M3 6.500l13-3M3 17.500l13 3'], ['f', GOLD, 'M16 8l7 4-7 4zM14.500.5l7.500 1.700-5.500 5zM16.500 17l5.500 5-7.500 1.500z'], [1.5, '#d8492f', 'M1 10l3 2-3 2M2 5l3 1-2 2.200M2 16l3 1-2 2.200']],
    vault: ['#a6d19a', ...SLAB, [2.2, '#2f8890', 'M2 13c0 5 20 5 20 0'], [1.6, CREAM, 'M5 10.500c0 3 14 3 14 0'], ['f', '#ef9d34', 'M12 0l6.500 7H14.500v7.500h-5V7H5.500z']],
  },
  human: {
    q: ['#6a86c4', [1.6, '#ffe48a', 'M3 3l3 3M21 3l-3 3M1.500 11h4M22.500 11h-4'], ['f', CREAM, 'M12-1L8 5v12h4z'], ['f', '#b8364a', 'M12-1l4 6v12h-4z'], [2.6, GOLD, 'M5.500 17.500h13'], [2.4, WOOD, 'M12 18.500V23']],
    e: ['#f2c55e', ['f', '#fff0b0', round(12, 12, 10)], ['f', '#d8425a', 'M12 21.500S2.500 16 2.500 10.200A5 5 0 0 1 12 8a5 5 0 0 1 9.500 2.200C21.500 16 12 21.500 12 21.500z'], [2.4, CREAM, 'M12 10v7.500M8.700 13h6.600'], [1.5, '#fffbe6', 'M6.500 3.500a5.500 1.700 0 1 0 11 0a5.500 1.700 0 1 0-11 0z']],
    r: ['#5b3a86', [2, '#ee6e38', 'M12 0v4M12 20v4M0 12h4M20 12h4M3.500 3.500L6 6M18 18l2.500 2.500M3.500 20.500L6 18M18 6l2.500-2.500'], ['f', '#f6a548', round(12, 12, 8)], ['f', '#17111f', round(12, 12, 6.3)]],
    c: ['#ee9850', ['f', '#5a86b0', 'M-1 16.500h26V25H-1z'], ['f', '#ffe06a', 'M4.500 16.500a7.500 7.500 0 0 1 15 0z'], [2, '#d64a36', 'M12 1.500v4.500M3.500 5l2.700 3.500M20.500 5l-2.700 3.500'], [2, '#fffbe6', 'M1.500 17a10.500 4.500 0 1 0 21 0a10.500 4.500 0 1 0-21 0z']],
    air: ['#4f7fb8', ['f', '#f6c84e', round(12, 9, 5.5)], ['f', CREAM, 'M11 10C8 3 3 1 .5 2c.5 3 1 4 2 5-1 0-1 0-1.500.3 1 2.500 2 3.500 3.500 4.200-.6.2-1 .3-1.300.6C5.500 15.500 9 15.500 11.200 14zM13 10c3-7 8-9 10.500-8-.5 3-1 4-2 5 1 0 1 0 1.500.3-1 2.500-2 3.500-3.500 4.200.6.2 1 .3 1.300.6C18.500 15.500 15 15.500 12.800 14z'], [1.8, GOLD, 'M12 7v15.500M9.300 11h5.400'], [1.500, '#fff0a8', 'M6 20.500l-2 2M18 20.500l2 2']],
    shot: ['#43598f', ['f', '#eeb23c', 'M-1 7h26v10H-1z'], ['f', '#fff6d0', 'M-1 10h26v4H-1z'], [1.8, '#f08ea4', 'M7 5.500a2.600 6.500 0 1 0 .1 0zM16 5.500a2.600 6.500 0 1 0 .1 0z']],
    vault: ['#97bce2', ...SLAB, [1.8, CREAM, 'M3 15.500a9 4 0 0 1 18 0'], [1.6, '#ffe48a', 'M6.500 15.500a5.500 2.600 0 0 1 11 0'], [2.4, '#dc9524', 'M12 1v16M8.500 5h7']],
  },
};
const BLOCK: [string, ...Part[]] = ['#7fb0bc', ['f', GOLD, 'M12 1.500l9 3.500v7c0 5.500-4 9-9 11-5-2-9-5.500-9-11V5z'], ['f', '#c04a2c', 'M12 4.500l6.300 2.400v5.300c0 4-2.700 6.500-6.300 8.200z'], ['f', '#2f6f96', 'M12 4.500L5.700 6.900v5.300c0 4 2.700 6.500 6.300 8.200z'], [1.4, CREAM, 'M12 5v15M6 11.500h12']];
const DASH: [string, ...Part[]] = ['#b9d17e', [2, CREAM, 'M1 6.500h8M0 12h7M1 17.500h8'], [1.3, '#d8582c', 'M3 9.200h6M3 14.800h6'], ['f', '#2b7499', 'M12.500 3l10.500 9-10.500 9v-5.500H9.500v-7h3z']];

const done: Record<string, HTMLCanvasElement> = {};
/** Paints one miniature: a mottled ground, soft layered shapes with darker rims where the pigment dries, a gold leaf frame and paper grain. Each is painted once. */
function paintIcon(key: string, [ground, ...parts]: [string, ...Part[]]) {
  const S = 4.5, s = sheet(24, 24, 0, 0, S), g = s.g, dark = (c: string, k = 0.45) => mix(hex(c), hex('#2a1a26'), k); reseed([...key].reduce((a, c) => a * 31 + c.charCodeAt(0) & 0xfffff, 7) + 3);
  g.fillStyle = css(mix(hex(ground), [255, 246, 220], 0.12)); g.fillRect(0, 0, 24, 24); for (let i = 0; i < 9; i++) wash(g, Array.from({ length: 9 }, (_, k) => [rnd() * 6 - 3 + 12 + (i % 3 - 1) * 9 + Math.cos(k * 0.7) * 6, 12 + ((i / 3 | 0) - 1) * 9 + Math.sin(k * 0.7) * 6] as Pt), i % 2 ? dark(ground, 0.22) : mix(hex(ground), [255, 250, 225], 0.4), 0.3, 6, 0.4);
  for (const [kind, color, d] of parts) { const p = new Path2D(d), rgb = hex(color); g.save();
    if (kind === 'f') { for (let i = 0; i < 6; i++) { g.save(); g.translate((rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7); g.globalAlpha = 0.5; g.fillStyle = css(mix(rgb, dark(color, 0.2), rnd() * 0.6)); g.fill(p); g.restore(); } g.clip(p); for (let i = 0; i < 4; i++) wash(g, smooth(Array.from({ length: 6 }, (_, k) => [rnd() * 24 + Math.cos(k) * 4, rnd() * 4 + i * 6 + Math.sin(k) * 4] as Pt), 3), i % 2 ? dark(color, 0.25) : mix(rgb, [255, 250, 230], 0.4), 0.34, 5, 0.3); g.strokeStyle = css(dark(color), 0.6); g.lineWidth = 1.1; g.stroke(p); }
    else { for (const [w, c, a] of [[kind + 0.9, css(dark(color, 0.6)), 0.4], [kind, css(rgb), 0.6], [kind * 0.85, css(rgb), 0.8], [kind * 0.35, css(mix(rgb, [255, 252, 235], 0.5)), 0.6]] as const) { g.save(); g.translate((rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.4); g.globalAlpha = a; g.lineWidth = w; g.strokeStyle = c; g.stroke(p); g.restore(); } } g.restore(); }
  settle(s, 0.5); return wobble(s.c, 1.5);
}
/** Lets every edge wander a little, as a hand would. */
export function wobble(c: HTMLCanvasElement, amount: number) {
  const g = c.getContext('2d')!, w = c.width, h = c.height, a = g.getImageData(0, 0, w, h), b = g.createImageData(w, h), from = new Uint32Array(a.data.buffer), to = new Uint32Array(b.data.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.max(0, Math.min(w - 1, Math.round(x + (Math.sin(y * 0.21 + Math.sin(x * 0.07) * 2) + Math.sin(y * 0.53 + x * 0.11) * 0.6) * amount))), v = Math.max(0, Math.min(h - 1, Math.round(y + (Math.sin(x * 0.19 + Math.sin(y * 0.09) * 2) + Math.sin(x * 0.47 - y * 0.13) * 0.6) * amount))); to[y * w + x] = from[v * w + u]!; }
  g.putImageData(b, 0, 0); return c;
}
export function icon(cls: Cls, what: What) {
  const shared = what === 'block' || what === 'dash', key = shared ? what : cls + what, src = done[key] ??= paintIcon(key, what === 'block' ? BLOCK : what === 'dash' ? DASH : ART[cls][what]);
  const c = document.createElement('canvas'); c.className = 'icon'; c.width = src.width; c.height = src.height; c.getContext('2d')!.drawImage(src, 0, 0); c.setAttribute('aria-hidden', 'true'); return c;
}

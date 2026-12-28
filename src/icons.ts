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
    q: ['#6a4682', [1.6, '#f6d98a', 'M0 6h4M0 11h3M0 16.500h4'], ['f', '#e8ddc8', 'M6 24c0-7 1-11 4.500-14L8.500 7l3 .8L12.500 3l2.300 4.500C17.500 8.500 20 11 22 14.500l-1 3.300-3.200.7-4-2.500C13 18.500 14 21 14.500 24z'], ['f', CREAM, 'M8.500 24c0-6 .8-10 3.700-13 2-1.700 4-1.500 5.800.5l2.500 3.500-3 1.200-4.500-1.700c-1.500 3-1 6-.5 9.500z'], [2.2, '#c9b79a', 'M10 9.500C6.500 12 5 16 4.500 21M8.500 9C5 11 3.500 14 2.500 18'], [1.3, GOLD, 'M17.800 11l-2.300 5M12.200 9.500l3.600 6.500M15.500 15.800C12 18 8 18 6 17'], ['f', INK, round(15.6, 11, 0.9)]],
    e: ['#4c97a0', ['f', '#ffe9a0', round(12, 7, 6.5)], [2.6, '#e9eef0', 'M12 12.500V1.500'], [1, '#8d99ab', 'M12 11V2'], [1.7, GOLD, 'M8.500 12.700h7'], [2, '#6c4680', 'M12 13v3.500'], ['f', '#f1cdb0', 'M9.800 14h4.600l-.3 4.500h-4z'], ['f', CREAM, 'M8.700 17.500h6.600l1.700 6H7z'], [1, GOLD, 'M8.700 18h6.600'], ['f', '#1f5f6e', 'M-1 21.500c4-2 8 1.500 13 0s9-1 13 0V25H-1z'], [1.2, '#cfeee4', 'M1 22.500c4-1.300 6 .8 10 0M13 23.500c4-1 6 .6 10-.4']],
    r: ['#8cc3c2', ['f', '#ffe9a0', round(12, 8, 7)], ['f', STONE, 'M3 24.500l1-9 3-3 5-1 5.500 1 3 4 .8 8z'], ['f', SHADE, 'M13 11.700l4.500.8 3 4 .8 8h-6z'], [1.4, GOLD, 'M6 18.500h9M7 21.300h7'], ['f', '#7d9c46', 'M0 22.500c3-1.500 5 .5 8 1l-1 1.500H0z'], [3, '#e9eef0', 'M12 13V8.500'], [2, GOLD, 'M7.500 8.300q4.500-1.500 9 0'], [1.9, '#6c4680', 'M12 7.500V3.800'], ['f', GOLD, round(12, 2.7, 1.7)]],
    c: ['#53306a', ['f', GOLD, round(12, 12, 10.8)], ['f', CREAM, round(12, 12, 9.2)], ['f', '#6c4680', 'M12 12L12 2.800 16.600 4zM12 12l8-4.600L21.200 12zM12 12l8 4.600-3.400 3.400zM12 12v9.200l-4.600-1.200zM12 12l-8 4.600L2.800 12zM12 12L4 7.400 7.400 4z'], [0.9, GOLD, 'M12 2.800v18.400M2.800 12h18.400M4 7.400l16 9.200M4 16.600l16-9.200M7.400 4l9.200 16M16.600 4L7.400 20'], ['f', GOLD, round(12, 12, 4.2)], ['f', '#fff6e0', round(12, 12, 3)], ['f', BLOOD, round(12, 12, 1.5)]],
    air: ['#4b3a78', ['f', '#c98a22', 'M9 13C6 9 2 7.500 0 8c1-3.500 5-6 10-3 1 2 1.500 4 1 7z'], [1, '#ffe08a', 'M9.500 12.500L1 8M9.800 10.500L4 5.500'], ['f', GOLD, 'M5 24.500c0-6 2-9 6-11.500 1.500-1 2-2.500 1.500-5L10.500 5l4 .8L16 2.500l1 4c3 .8 5.500 3 7 5.500l-1.500 1.500-4-.5 2 2.500-2 1-4-2c-.5 3-1 6-1 10z'], [1.1, '#fff1b0', 'M8 23c.5-4 2-6.500 5-9'], ['f', BLOOD, round(17.2, 9.3, 1.1)], ['f', '#ff9a3c', 'M23 15.500c1 1.500 1.500 3 0 5-.5-1.500-1.500-1.500-2-3z']],
    shot: ['#6f8fb4', [1.5, '#ffe9a0', 'M12 6L7.500.5M15.500 8.500l1-7M17.500 11.500l6-1M18 15.500l5 3.500'], [3.4, CREAM, 'M-1 25L12 12'], [1, GOLD, 'M0 21.500l3.500.5M3 18.500l3.500.5M6 15.500l3.500.5'], ['f', GOLD, round(11.2, 12.8, 2.5)], ['f', '#dfe5ea', 'M10.800 9.500L20.500 3.500 14.500 13.200z'], ['f', '#93a0b2', 'M20.500 3.500l-6 9.700-1.800-1.900z']],
    vault: ['#8cc3c2', ...SLAB, ['f', '#ffe08a', 'M1 14.500C5 6.500 17 4.500 23 9.500 16 8.500 7 10 1 14.500z'], ['f', CREAM, 'M3 13C8 8 16 6.500 21 9 15 8.800 8 10 3 13z'], [2.4, '#e9eef0', 'M9 13.500L21 4.500'], [1.7, GOLD, 'M6.800 11.500l3.700 4.500'], [1.8, '#6c4680', 'M8 14.300l-2.500 2']],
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

/** What is on a player for a while, good and bad, as small miniatures of their own. */
const DROP = (x: number, y: number, k: number) => `M${x} ${y - 7 * k}c${2.4 * k} ${3.6 * k} ${4.4 * k} ${5.6 * k} ${4.4 * k} ${8.4 * k}a${4.4 * k} ${4.4 * k} 0 0 1 ${-8.8 * k} 0c0 ${-2.8 * k} ${2 * k} ${-4.8 * k} ${4.4 * k} ${-8.4 * k}z`, WARD = 'M12 2.500l8 3v6.500c0 5-3.500 8.300-8 10-4.500-1.700-8-5-8-10V5.500z';
const MARKS = {
  safe: ['#8fc4d4', [1.8, CREAM, 'M12 1v4M12 19v4M1 12h4M19 12h4M4.200 4.200l3 3M16.800 16.800l3 3M4.200 19.800l3-3M16.800 7.200l3-3'], ['f', GOLD, round(12, 12, 5.6)], ['f', CREAM, round(11, 11, 2.6)]],
  veil: ['#6f74b8', ['f', CREAM, 'M2 12q10-10 20 0-10 10-20 0z'], ['f', '#2f8f86', round(12, 12, 3.8)], ['f', INK, round(12, 12, 1.7)], [2.6, '#d8c6f2', 'M4 20.500L20 3.500']],
  wall: ['#53306a', ['f', GOLD, round(12, 12, 10)], ['f', CREAM, round(12, 12, 8.300)], ['f', '#6c4680', 'M12 12V3.700l5.900 2.400zM12 12h8.300l-2.400 5.900zM12 12v8.300l-5.900-2.400zM12 12H3.700l2.400-5.900z'], ['f', GOLD, round(12, 12, 3)]],
  blade: ['#e2a32c', [1.5, CREAM, 'M12 0v2.500M4 3l2 2.500M20 3l-2 2.500M1.500 10h3M22.500 10h-3'], [3.6, '#f4f6f4', 'M12 15.500V3.500'], [1, '#93a0b2', 'M12 15V5'], [2.3, '#a8641a', 'M7 15.800q5 1.800 10 0'], [2.2, '#6c4680', 'M12 17v4'], ['f', '#a8641a', round(12, 22, 1.800)]],
  pure: ['#e9b84a', ['f', CREAM, WARD], ['f', GOLD, 'M12 6l1.800 4.200 4.200 1.800-4.200 1.800L12 18l-1.800-4.200L6 12l4.200-1.800z']],
  stun: ['#6d4a7e', ['f', GOLD, 'M12 2.500l2.300 6.200 6.700.4-5.200 4.200 1.700 6.500-5.500-3.600-5.500 3.600 1.700-6.500L3 9.100l6.700-.4z'], ['f', CREAM, round(12, 12, 1.9)]],
  crack: ['#8a3a30', ['f', STONE, WARD], [2, INK, 'M13 2.500l-3 6 4.500 3.500-4 4 1.500 6.500']],
  trip: ['#b98a4a', ['f', WOOD, 'M0 19h24v5H0z'], ['f', BLOOD, 'M9 2h6v7.500h4.500L12 18 4.500 9.500H9z']],
  sleep: ['#2f3f78', ['f', CREAM, 'M15 3a9.300 9.300 0 1 0 6 14.500A8.500 8.500 0 0 1 15 3z'], [1.7, GOLD, 'M15.500 7h4.500l-4.500 5h4.500']],
  root: ['#8aa25a', [2.6, WOOD, 'M12 24V13M12 17Q5 17 4 9M12 15q7 0 8-8M12 20q-6 1-9 0M12 20q6 1 9 0M12 13q-1-5 1-10']],
  slow: ['#7fa9c4', ['f', CREAM, 'M6 3h12q0 6-5 9 5 3 5 9H6q0-6 5-9-5-3-5-9z'], ['f', '#d09a3a', 'M8 20q1-4 4-5 3 1 4 5zM8.500 6.500h7Q15 9 12 10.500 9 9 8.500 6.500z'], [2.2, WOOD, 'M4.500 2.500h15M4.500 21.500h15']],
  hex: ['#5a3a72', [1.5, '#e08a3a', 'M12 .5v4M12 19.500v4M.5 12h4M19.500 12h4M3.800 3.800l3 3M17.200 17.200l3 3M3.800 20.200l3-3M17.200 6.800l3-3'], ['f', '#1c1524', round(12, 12, 6.6)]],
  bare: ['#4a3a5c', ['f', '#8a8296', WARD], [3, BLOOD, 'M4 4l16 16M20 4L4 20']],
  venom: ['#54407c', ['f', '#6fbf3a', DROP(12, 12.5, 1.35)], ['f', '#d8f2a0', round(10, 14.5, 1.5)]],
  bleed: ['#e8c9a8', ['f', BLOOD, DROP(9, 10.5, 1.05)], ['f', '#8d1420', DROP(17, 16, 0.75)]],
  deep: ['#e8c9a8', ['f', BLOOD, 'M12 21.500C2 15 1.500 9.500 3 6.500 5 3 10 3 12 7c2-4 7-4 9-.5 1.500 3 1 8.500-9 15z'], [2, INK, 'M12 6.500l-2.500 4 4.500 2.500-3 3.500 1 5']],
} satisfies Record<string, [string, ...Part[]]>;
export type Mark = keyof typeof MARKS;
export const mark = (k: Mark) => copy(done['mark ' + k] ??= paintIcon('mark ' + k, MARKS[k] as [string, ...Part[]]));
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
/** The Human's are little stained glass windows: the same shapes cut from jewel glass and set in lead, with the light behind them. */
function paintGlass(key: string, [ground, ...parts]: [string, ...Part[]]) {
  const S = 4.5, s = sheet(24, 24, 0, 0, S), g = s.g, LEAD = '#2b2018', RIM = '#c08a34'; reseed([...key].reduce((a, c) => a * 31 + c.charCodeAt(0) & 0xfffff, 11) + 5);
  /** Deeper and purer than paint, since light comes through it. */ const jewel = (c: string, k = 0) => { const q = hex(c), m = (q[0] + q[1] + q[2]) / 3, v = q.map(n => Math.max(0, Math.min(255, m + (n - m) * 1.45 + k))) as unknown as ReturnType<typeof hex>; return v; };
  const lead = (p: Path2D, w: number) => { g.lineJoin = g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = LEAD; g.stroke(p); g.lineWidth = w * 0.34; g.strokeStyle = RIM; g.stroke(p); };
  // The ground: rays of glass round a ring, no two panes quite alike.
  const n = 10, a0 = rnd(), at = (i: number, r: number) => [12 + Math.cos(a0 + i / n * 6.283) * r, 12 + Math.sin(a0 + i / n * 6.283) * r] as const, web = new Path2D(); for (let i = 0; i < n; i++) for (const [r0, r1] of [[0, 9.5], [9.5, 24]] as const) { g.beginPath(); for (const [k, r] of [[i, r0], [i, r1], [i + 1, r1], [i + 1, r0]] as const) g.lineTo(...at(k, r)); g.fillStyle = css(mix(jewel(ground, rnd() * 56 - 34), rnd() < 0.3 ? [30, 60, 150] : [255, 226, 150], rnd() * 0.22)); g.fill(); } for (let i = 0; i < n; i++) { web.moveTo(...at(i, 0)); web.lineTo(...at(i, 24)); web.moveTo(...at(i, 9.5)); web.lineTo(...at(i + 1, 9.5)); } lead(web, 0.75);
  for (const [kind, color, d] of parts) { const p = new Path2D(d); g.save();
    if (kind === 'f') { lead(p, 2.5); g.fillStyle = css(jewel(color)); g.fill(p); g.clip(p); const cuts = new Path2D(), q = rnd() * 3; for (let i = 0; i < 3; i++) { const b = q + i * 1.05, x = 12 + (rnd() - 0.5) * 7, y = 12 + (rnd() - 0.5) * 7, c = Math.cos(b), z = Math.sin(b); g.fillStyle = css(i % 2 ? [255, 244, 200] : jewel(color, -60), i % 2 ? 0.26 : 0.34); g.beginPath(); g.moveTo(x - c * 30, y - z * 30); g.lineTo(x + c * 30, y + z * 30); g.lineTo(x + c * 30 - z * 30, y + z * 30 + c * 30); g.lineTo(x - c * 30 - z * 30, y - z * 30 + c * 30); g.fill(); cuts.moveTo(x - c * 30, y - z * 30); cuts.lineTo(x + c * 30, y + z * 30); } lead(cuts, 0.6); }
    else { lead(p, kind + 1.5); g.lineWidth = kind; g.strokeStyle = css(jewel(color)); g.stroke(p); g.lineWidth = kind * 0.35; g.strokeStyle = css([255, 252, 230], 0.6); g.stroke(p); } g.restore(); }
  // Daylight behind the glass, and the unevenness of old panes.
  const sun = g.createRadialGradient(8, 6, 1, 11, 11, 17); sun.addColorStop(0, 'rgba(255,250,215,.5)'); sun.addColorStop(0.5, 'rgba(255,240,190,.12)'); sun.addColorStop(1, 'rgba(30,10,40,.32)'); g.fillStyle = sun; g.fillRect(0, 0, 24, 24); for (let i = 0; i < 10; i++) wash(g, Array.from({ length: 7 }, (_, k) => [rnd() * 24 + Math.cos(k) * 4, rnd() * 3 + i * 2.4 + Math.sin(k) * 3] as Pt), i % 2 ? [255, 250, 225] : [60, 30, 70], 0.1, 4, 0.4);
  settle(s, 0.35); return wobble(s.c, 0.9);
}
/** Lets every edge wander a little, as a hand would. */
export function wobble(c: HTMLCanvasElement, amount: number) {
  const g = c.getContext('2d')!, w = c.width, h = c.height, a = g.getImageData(0, 0, w, h), b = g.createImageData(w, h), from = new Uint32Array(a.data.buffer), to = new Uint32Array(b.data.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.max(0, Math.min(w - 1, Math.round(x + (Math.sin(y * 0.21 + Math.sin(x * 0.07) * 2) + Math.sin(y * 0.53 + x * 0.11) * 0.6) * amount))), v = Math.max(0, Math.min(h - 1, Math.round(y + (Math.sin(x * 0.19 + Math.sin(y * 0.09) * 2) + Math.sin(x * 0.47 - y * 0.13) * 0.6) * amount))); to[y * w + x] = from[v * w + u]!; }
  g.putImageData(b, 0, 0); return c;
}
export function icon(cls: Cls, what: What) {
  const glass = cls === 'human', shared = what === 'block' || what === 'dash', key = shared && !glass ? what : cls + what, src = done[key] ??= (glass ? paintGlass : paintIcon)(key, what === 'block' ? BLOCK : what === 'dash' ? DASH : ART[cls][what]);
  return copy(src);
}
function copy(src: HTMLCanvasElement) { const c = document.createElement('canvas'); c.className = 'icon'; c.width = src.width; c.height = src.height; c.getContext('2d')!.drawImage(src, 0, 0); c.setAttribute('aria-hidden', 'true'); return c; }

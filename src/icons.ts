import type { Cls, Slot } from './sim';
/** Line drawings on a 24 by 24 grid, for the small ability boxes. */
const LINES = {
  orc: { q: 'M3 12h11M9 6l6 6-6 6M15 6l6 6-6 6', e: 'M8 3v8l-2 3v1h13v-2.500L13 10V3zM3 18.500h18M6 21.500h3M15 21.500h3', r: 'M12 3v10M7.500 9l4.500 5 4.500-5M3 18h18M7 18l-2 3M17 18l2 3M12 18v3', c: 'M12 2l2.600 6L21 6.400l-3.800 5.400L21 17l-6.300-.6L12 22l-2.700-5.600L3 17l3.800-5.200L3 6.400 9.400 8z' },
  elf: { q: 'M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM4 20L20 4', e: 'M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3zM9 15a3 3 0 0 0 3 3', r: 'M20 12a8 8 0 1 1-3-6.200M17.500 2v4.500H13', c: 'M21 3L11 13M14 3L8 9M21 10l-6 6M7.500 12.500l1.500 3 3.200.5-2.300 2.300.5 3.200-2.900-1.500-2.900 1.500.5-3.200L2.800 16l3.200-.5z' },
  goblin: { q: 'M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500', e: 'M12 20.500S3 15 3 9.300A4.700 4.700 0 0 1 12 7.500a4.700 4.700 0 0 1 9 1.800c0 5.700-9 11.200-9 11.200zM12 9.500v6M9 12.500h6', r: 'M12 12a2 2 0 0 1 2 2c0 2-2 3-4 3a5 5 0 0 1-5-5 7 7 0 0 1 7-7 8 8 0 0 1 8 8 8 8 0 0 1-4 7', c: 'M7 14a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1 3.600 3.600 0 0 1 0 7M13 9.500L9.500 15H14l-3.500 6' },
} satisfies Record<Cls, Record<Slot, string>>, SHIELD = 'M12 3l8 3v5.500c0 5-3.500 8-8 9.500-4.500-1.500-8-4.500-8-9.500V6z', DASH = 'M4 7h8M2 12h11M4 17h8M14 5l7 7-7 7';
const AIR: Record<Cls, string> = { orc: 'M12 3v13M7 11l5 5 5-5M4 20.500h16', elf: 'M3 5l11 6M3 11l8 4M12 5l9 13M21 12v6h-6', goblin: 'M4 8c4-4 12-4 16 0M20 8v-4M20 8h-4M20 16c-4 4-12 4-16 0M4 16v4M4 16h4M12 10v4M10 12h4' };
export function icon(cls: Cls, what: Slot | 'block' | 'dash' | 'air') {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', what === 'block' ? SHIELD : what === 'dash' ? DASH : what === 'air' ? AIR[cls] : LINES[cls][what]); s.append(p); return s;
}

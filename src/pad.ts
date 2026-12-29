import type { Action } from './keys';
/** Which button of a standard gamepad does what. */
const BUTTONS: readonly (Action | null)[] = ['jump', 'crouch', 'melee', 'c', 'block', 'dash', 'melee', 'fire', 'scores', null, 'crouch', 'info', 'e', 'reload', 'q', 'r'];
export const PAUSE = 9;
export interface Pad { /** Left stick: right and forward. */ x: number; y: number; /** Right stick, as a turning speed in radians a second. */ yaw: number; pitch: number; on: Set<Action>; /** Buttons that went down since last time. */ fresh: number[] }
let before: boolean[] = [];
/** A stick's middle is never quite still, and its edge should reach full speed; between them it answers gently, for fine aim. */
const curve = (x: number, y: number, power: number): [number, number] => { const d = Math.hypot(x, y); if (d < 0.14) return [0, 0]; const k = Math.min(1, (d - 0.14) / 0.8) ** power / d; return [x * k, y * k]; };
/** Reads the first gamepad that is plugged in, or null when nobody touches one. */
export function readPad(): Pad | null {
  const g = navigator.getGamepads?.().find(p => p?.connected && p.mapping === 'standard'); if (!g) { before = []; return null; }
  const now = g.buttons.map(b => b.pressed || b.value > 0.35), fresh = now.flatMap((v, i) => v && !before[i] ? [i] : []); before = now; const [x, y] = curve(g.axes[0] ?? 0, g.axes[1] ?? 0, 1), [a, b] = curve(g.axes[2] ?? 0, g.axes[3] ?? 0, 2.1);
  return { x, y: -y, yaw: a * 4.2, pitch: -b * 2.6, on: new Set(BUTTONS.filter((q, i): q is Action => !!q && !!now[i])), fresh };
}
/** A short knock in the hands. */
export function rumble(strong: number, weak: number, ms: number) { for (const g of navigator.getGamepads?.() ?? []) void g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) })?.catch?.(() => {}); }

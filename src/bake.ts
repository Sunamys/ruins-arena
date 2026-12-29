import { BOOK, plain, take, type Take } from './foley.ts';
// Makes every sound away from the game's own thread, so that nothing stutters while it does. The common ones come first, as they stand in the book.
const say = (name: string, n: number, t: Take) => (self as unknown as { postMessage(m: unknown, move: Transferable[]): void }).postMessage({ name, n, t }, t.map(c => c.buffer as ArrayBuffer));
(async () => { let most = 0; for (const k in BOOK) most = Math.max(most, BOOK[k]![0]); for (let n = 0; n < most; n++) { for (const k in BOOK) if (n < BOOK[k]![0]) say(k, n, take(k, n)); if (!n) say('plain', 0, await plain(async () => {})); } })();

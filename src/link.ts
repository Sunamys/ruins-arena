// Browser-to-browser connections. The free PeerJS service only introduces the players to each other; the match itself then travels directly between them.
import { Peer, type DataConnection, type PeerOptions } from 'peerjs';

/** Text messages always arrive, in order. Packets (snapshots and inputs) may be lost, so that one late packet never holds up the next. */
export interface Wire { id: string; send(m: unknown): void; packet(b: ArrayBuffer): void; close(): void; onMessage: (m: unknown) => void; onPacket: (b: ArrayBuffer) => void; onClose: () => void }
const PRE = 'ruins-arena-', options = (): PeerOptions => (window as Window & { PEER_OPTIONS?: PeerOptions }).PEER_OPTIONS ?? {}; // the check in tools/ points this at its own server
/** Pages on claude.ai may not open connections like these. */
export const canPlay = () => typeof RTCPeerConnection === 'function' && !/claude/.test(location.hostname);
export const newCode = () => { const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; return Array.from(crypto.getRandomValues(new Uint8Array(10)), n => abc[n % abc.length]).join(''); };
export const inviteCode = () => /^#join-([a-z0-9]{6,20})$/.exec(location.hash)?.[1] ?? null;
export const inviteLink = (code: string) => `${location.origin === 'null' || location.protocol === 'file:' ? 'file://' : location.origin}${location.pathname}#join-${code}`;

function wire(c: DataConnection): Wire {
  let fast: RTCDataChannel | null = null, shut = false; const w: Wire = {
    id: c.connectionId, onMessage: () => {}, onPacket: () => {}, onClose: () => {},
    send: m => { if (!shut && c.open) void c.send(m); }, packet: b => { if (fast?.readyState === 'open' && fast.bufferedAmount < 60000) fast.send(b); }, close: () => c.close(),
  }, end = () => { if (shut) return; shut = true; w.onClose(); };
  // Both sides open the second channel under the same number, so it needs no introduction of its own.
  fast = c.peerConnection.createDataChannel('fast', { negotiated: true, id: 500, ordered: false, maxRetransmits: 0 }); fast.binaryType = 'arraybuffer'; fast.onmessage = e => { if (e.data instanceof ArrayBuffer) w.onPacket(e.data); };
  c.on('data', m => w.onMessage(m)); c.on('close', end); c.on('error', end); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') end(); }); return w;
}
const why = (type: string) => ({ 'peer-unavailable': 'That game is no longer open. Ask your friend for a new link.', 'browser-incompatible': 'This browser cannot play online. Try a recent Chrome, Edge or Firefox.' } as Record<string, string>)[type] ?? 'Could not reach the service that connects players. Check your connection and try again.';

/** Open a game that others can join with `code`. */
export function host(code: string, onGuest: (w: Wire) => void): Promise<() => void> {
  return new Promise((ok, no) => {
    const p = new Peer(PRE + code, options()); let open = false, done = false;
    p.on('open', () => { open = true; ok(() => { done = true; p.destroy(); }); }); p.on('connection', c => c.on('open', () => onGuest(wire(c))));
    // Losing the introduction service does not end the match, but nobody new can join until it is back.
    p.on('disconnected', () => { if (open && !done) setTimeout(() => { if (!done && !p.destroyed && p.disconnected) p.reconnect(); }, 3000); }); p.on('error', e => { if (!open) { p.destroy(); no(Error(why(e.type))); } });
  });
}
/** One attempt at the game behind an invite link. `again` on the error says that another attempt may do better. */
function attempt(code: string): Promise<Wire> {
  return new Promise((ok, no) => {
    // The time is counted in turns of the page, so a slow computer that is still painting the arena does not run out of it.
    let open = false, over = false, turns = 0; const p = new Peer(options()), fail = (s: string, again: boolean) => { if (open || over) return; over = true; clearInterval(t); p.destroy(); no(Object.assign(Error(s), { again })); }, t = setInterval(() => { if (++turns > 40) fail('Could not connect to your friend. One of your networks may be blocking direct connections.', true); }, 500);
    p.on('open', () => { if (open || over) return; const c = p.connect(PRE + code, { reliable: true, serialization: 'json' }); c.on('iceStateChanged', s => { if (s === 'failed') fail('Could not connect to your friend. One of your networks may be blocking direct connections.', true); }); c.on('open', () => { if (over) return; open = true; clearInterval(t); const w = wire(c), shut = w.close; w.close = () => { shut(); p.destroy(); }; ok(w); }); }); p.on('error', e => fail(why(e.type), e.type !== 'browser-incompatible'));
  });
}
/** Connect to the game behind an invite link. It tries three times, since the host or the service may only have dropped out for a moment. */
export async function join(code: string, onRetry: (n: number) => void = () => {}): Promise<Wire> {
  for (let n = 1; ; n++) try { return await attempt(code); } catch (e) { if (n >= 3 || !(e as { again?: boolean }).again) throw e; onRetry(n + 1); await new Promise(r => setTimeout(r, 2500)); }
}

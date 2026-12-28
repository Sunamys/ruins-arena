# Ruins arena

A 6v6 arena game for the browser with a watercolor look and a camera behind the player. Three classes (Orc, Elf and Goblin) fight over three zones with guns, abilities, and light, heavy and parry melee. This is a prototype: you play with and against bots.

## Run it

Needs Node.js 22.18 or newer.

- `npm install`
- `npm run dev` to play locally
- `npm test` for the rules tests and bot matches
- `npm run build` to make the single-file page, `dist/index.html`

## Controls

| Key | Action |
| --- | --- |
| WASD | Move |
| Mouse | Look and shoot |
| Q or right mouse | Melee: tap for light, which chains up to three when it lands, or hold for heavy. A rising three-note chime means a heavy is coming |
| F (hold) | Shield: soaks up 300 damage (the gold part of the health bar), recharges only while lowered, blocks for teammates, weak in the back. Blocking melee powers you up: per person blocked, you deal 15% more damage and take 15% less. If it breaks you are stunned and take more damage |
| Shift | Dash, further when already running. Just as your feet leave the ground in a jump: wavedash, and crouch at the end of it to slide on |
| Space | Jump: tap for a short hop, hold for a full hop, press again in the air. Against a wall: wall jump, or climb up if the top is within reach |
| Ctrl or Z (hold) | Crouch: slower, steadier aim. During a dash: slide. While falling: drop fast |
| V, E, R | Abilities |
| C | Ultimate |
| X | Reload |
| Tab | Scores |
| Esc | Pause and settings, with volume and mouse speed |

## Code

- `src/sim.ts`: every rule and number. No graphics, so a server could run it.
- `src/bots.ts`: bots, using the same inputs as players.
- `src/world.ts`, `src/art.ts`, `src/paint.ts`: 3D arena, characters and painted textures.
- `src/view.ts`: camera, effects and radar.
- `src/audio.ts`: sounds, all generated in code.
- `src/main.ts`: menus, HUD and controls.
- `test/`: rules tests and full bot matches.
- `tools/`: checks that need a browser (pictures, sounds, keys) and a balance report.
- `CLAUDE.md`: how to continue this project with Claude Code.
- `topdown/`: files from the earlier top-down view, kept for reference. They are not part of the build.

Ctrl+W closes a browser tab, and a page cannot block that. Play in full screen (Chrome and Edge hand those keys to the game there), or crouch with Z.

The Orc's melee is a headbutt, and its E is a leg sweep that knocks down everyone nearby unless they jump.

Not built yet: online play, gamepad and touch controls.

The map follows the layout of Blade's Edge Arena: teams start in opposite corners, a bridge crosses the middle with a ramp at each end and one on each side, with four clusters of four climbable pillars beside it and two supports under it. Zone B is on the bridge.

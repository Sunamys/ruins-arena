# Ruins arena: working notes for Claude

A third-person 6v6 PvP arena game against bots, for the browser now and Steam later. See `README.md` for controls and the file map. The owner also keeps a private "Ruins arena: game note" document, which holds the play link; ask them for its link if you don't have it.

## What the owner wants

- **The look comes first:** watercolor, like the first edition base set Pokémon cards. They love the brush effect over the whole picture (the painterly filter in `src/view.ts`). Never remove it, and check new art through it.
- **The sounds they love:** the parry clang and the bullet hit "tinks" in `src/audio.ts`. Every other combat sound should be struck metal in the same key (C major pentatonic). No gunpowder booms.
- Weighty, intentional movement. Animation should be subtle and grounded, not cartoonish or exaggerated.
- Dashes stay short and not too fast. There is no air dash, only the wavedash.
- The parry is for jumping in front of allies, with a weak spot in the back.
- A powered-up fighter disturbs the ground around them. No flames or glow on the body.
- Classes are named after their races: Orc, Elf, Goblin. The Goblin is a short, attractive, motherly woman with long wild hair. No apron.
- They like the climbable pillars, which remind them of a karate movie.
- No roguelikes. Ignore match length, timeouts and ties for now.

## After every change

1. `npx tsc --noEmit`, `npm test` and `npm run build`.
2. Look at it and measure it with the scripts below. You cannot hear sounds, so say so and ask the owner to listen.
3. Commit and push to `main`. The owner asked for no pull requests.
4. Update the play link (a private Claude artifact made of the single file `dist/index.html`). It does not follow GitHub by itself.
5. Update the game note without being asked, and tell the owner what changed.

## Checks

Build first. The browser scripts write to `dist/checks/`.

- `node tools/look.cjs classes` and `node tools/look.cjs map`: pictures.
- `node tools/keys.cjs`: volume, melee, ability and pause with real key presses.
- `node tools/sounds.cjs orc-gun goblin-light elf-heavy orc-cue orc-parry`: records sounds and measures them.
- `node tools/balance.ts 0 6`: bot matches. Judge fairness between teams on 40 or more, because a dozen can easily come out 8 to 4. Run several ranges at once.

## How the code works

- `src/sim.ts` is the whole game, stepped 60 times a second from one `Input` per fighter, with seeded randomness and no graphics. Tests import it directly, so `sim.ts` and `bots.ts` need `.ts` in imports and only type syntax that can be stripped.
- Units: 40 = 1 meter. The sim's (x, y) is the ground plane and `z` is height; in three.js they become X, Z and Y.
- The map is point-symmetric: edit `half` in `sim.ts` and the other side follows. Bots walk on a 40-unit grid, so center gaps on odd multiples of 20 and keep them at least 80 wide.
- The bridge makes two floors. Anything that checks distance usually needs to check height too (`level2`, `floorAt`, `roofAt`, `ray`).
- Ability slots are called `q`, `e`, `r` and `c` in code, but slot `q` is on the **V** key. Q is melee.
- `Input.light` is a melee that swings at once. Only bots use it; people tap `melee`.
- `SIZE` in `sim.ts` sets a class's height for both the hitbox and the drawing.
- Fighters are built from simple shapes in `buildFigure` (`src/world.ts`), then merged per material to keep 12 on screen cheap.
- Do not add `preventDefault()` to the canvas's pointerdown: it breaks mouse capture.
- In a slow software browser many game steps run per frame, so time key presses by game steps, not by the clock, when testing something short like a wavedash.

## Known gaps and ideas

- The Goblin dies more than she kills in bot matches (about 0.6 kills per death), and the Orc does best (about 1.25).
- Bots now and then stand still for a few seconds near pillars. They do not climb or wall jump.
- Speed on a real graphics card is untested with 12 fighters.
- Not built: online play, gamepad and touch controls, the Steam version.

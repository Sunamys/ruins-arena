# Ruins arena: working notes for Claude

A third-person 5v5 PvP arena game against bots or online with friends, for the browser now and Steam later. See `README.md` for controls and the file map. The owner also keeps a private "Ruins arena: game note" document, which holds the play link; ask them for its link if you don't have it.

## This is a separate copy

This repository, `ruins-arena-next`, was copied from `Sunamys/ruins-arena` at commit 5316bc4 for a new round of edits. The original is the live game. Until the owner says otherwise, work here must not touch it: do not push to `ruins-arena`, and skip steps 4 to 6 of "After every change", because the web version, the play link and the game note all belong to the original. This copy has its own private play link, https://claude.ai/artifact/1dpvW2ybS31cDyxxhVkL6N, made of `dist/index.html`: update that one after every change.

## What the owner wants

- **The look comes first:** watercolor, like the first edition base set Pokémon cards. They love the brush effect over the whole picture (the painterly filter in `src/view.ts`). Never remove it, and check new art through it.
- **The sounds they love:** the clang of a block and the bullet hit "tinks" in `src/audio.ts`. Every other combat sound should be struck metal in the same key (C major pentatonic). No gunpowder booms. Two exceptions they asked for: the Elf's and Human's shots sound like light physical projectiles cutting the air (the Orc's stays heavy iron), and kills and assists use plucked strings and a drum so they stand apart.
- The match music (`anthem` in `src/music.ts`) is a heroic tune in the spirit of Nintendo at its peak on a 32-bit console, which the owner asked for in place of a Celtic jig. It is our own tune, in the same scale as the combat sounds. It stays under the fight, and the pause menu has its own slider for it.
- Bullets on a raised block make a small ting of the block's steel (`ting`), well under the clang.
- The Orc's melee is an axe in his left hand (the gun is in the right). His 1 (`RAM`) is a shoulder charge, meant to look intimidating: it has no root, it shoves people, who are knocked down if they hit a wall (`crash`), or land after being caught in the air or knocked off something (`flung`). His 2 (`HURL`) is a throwing axe that roots briefly and bleeds, and knocks down people in the air; the owner asked for it in place of a chain. His 3 (`SLAB`) raises a standing stone, which the owner calls brilliant: keep it. `sweep` is still the Elf's leg sweep and the Hellbrute's stomp. There are no traps any more.
- A block can go up again 0.2 s after a proper hold, or 0.4 s after a tap that caught nothing (`again`, `spam`): the owner wants spamming it punished just slightly.
- The Orc's axe makes people bleed (`BLEED`): a share of full health that grows with the charge, with blood dripping from them (`drip` in `src/view.ts`). The owner wants it to stack: `wound` adds each cut to what is left of the others, with no cap.
- The Orc's shotgun fills a round cone and is the only gun that weakens with distance (`fade`).
- The Orc's ultimate is for protecting allies, not for damage: a wide block with double charge (`GREAT`), no damage bonus.
- The Elf's ultimate (`STAR`) is a rapid volley of piercing bolts, a little easier to land than bullets. Its role is the highest burst damage in the game; a test checks that.
- People can change class during a match from the menu (`change` in `src/sim.ts`). It waits for their next return, and costs their ultimate charge.
- Weighty, intentional movement. Animation should be subtle and grounded, not cartoonish or exaggerated.
- The heavy melee is a smash attack from Smash Bros. Melee (`SMASH`): the longer it is held, the further it carries and the longer the recovery. A full charge costs a block double (`crush`), unless the block is perfect; the extra never heals the blocker. It also slams people in the air to the ground (`slam`). It has no auto aim (the owner asked for control like Deadlock's heavy melee, which replaced a little tracking of people in the air): it goes where its owner looks, curves a little as they turn (`steer`), dives or climbs with the look in the air, and people can walk and jump while charging. Light melee still helps with aim. Everyone sees a charge by the little whirlwinds circling the fighter (`whirl` in `src/view.ts`), and the swing leaves ribbons of wind and a gust behind it (`gale`). The owner had everything else about it removed: the marks on the ground for all melee, a crater, pulled-in stones, dust and trembling. Do not bring them back.
- Tapping melee in the air is each class's own air attack (`AERIAL`, `stepSky`): the Orc's falling axe, the Elf's flying kick (the owner's idea) and the Human's healing whirl. The owner wants them good enough to use whenever possible, so landing one gives back the dash and the second jump. They follow the look with no auto aim and can be blocked; bouncing off a block knocks the attacker down for a moment (`BOUNCE`, as the owner asked), but breaking the block does not. The falling axe leaves the deepest bleed, which halves healing (`deep`); the Elf's Venom shot cuts it by a quarter (`VENOM.heal`), and the owner wants it weaker than the axe's. The two healing cuts do not add up. In the air the Orc has no heavy: melee starts the axe at once, and holding hangs him in place while it charges (`hangs`). Its landing is only a gust of wind: no ground marks, dust or shaking.
- Dashes stay short and not too fast. The air dash is as strong as the ground dash and shares its cooldown (the owner changed this from a small one that ignored the cooldown). Only the Elf's air dash has its own cooldown, one second (`cd.air`); it was free once per jump before. The wavedash is separate, costs no cooldown, and only works right as the feet leave the ground, or along a wall (`wallWave`) just after a wall jump or while pressing into it in the air. A wall skid never wraps round a corner: it shoots straight off with the same momentum. A wall jump goes where the keys point; into the wall goes up it and climbs on by itself.
- Using any ability restores a little health and a bit more block charge (`RESTORE` in `src/sim.ts`).
- Everything works in the air: guns, melee, blocking and every ability. Keep it that way for anything new.
- No limits on where people can look and shoot: straight up to straight down. Shots are 3D (`shoot`, `strikes` and `STEEP` in `src/sim.ts`); `target` in `src/view.ts` and the camera in `src/camera.ts` keep the crosshair honest without turning the fighter sideways.
- The camera must stay calm on walls: no snapping in, no hiding the player during wall skids and climbs. `Rig` in `src/camera.ts` has no graphics, and `test/camera.test.ts` measures its jumps.
- Guns do 1.5 times the damage to the head (`HEAD` in `src/sim.ts`). If a class's height or head art changes, check that its head zone still matches.
- A raised shield never turns by itself: the character faces where the camera looks, not what the crosshair touches (`read` in `src/main.ts`).
- There is no regenerating (blue) shield; the owner had it removed. People have health, plus the gold charge of the block.
- Blocking (never call it a parry; the owner renamed it) is for jumping in front of allies, with a weak spot in the back. A teammate standing inside it takes no damage: the block does (`sheltered` in `src/sim.ts`), abilities included. Every ability can be blocked (`stops`), effects and all, except the Elf's poison and Starfall, which go straight to health, and the Human's Hex, which the owner wants to work through a block and drops it; the poison's sleep (long enough to land a fully charged melee, as the owner asked) does not land on someone behind a block, and any damage but the poison's ends it. It heals its holder for what it soaks, and so does the small shield of a climb (the Orc has none, and climbs at half the speed: `MANTLE.slow`). Against bullets it is only 75% effective (a quarter gets through), but reflected bullets keep their damage. A perfect block (`PERFECT`) keeps it up for 0.8 s at no cost with the hands free; so `pOn` means the key holds it, and `block > 0` means it is up.
- A powered-up fighter disturbs the ground around them. No flames or glow on the body.
- Classes are named after their races: Orc, Elf, Human. They stand and move on full skeletons (`src/body.ts`); the owner found the old ones stiff and uncanny, and wants fluid movement that uses the whole body, above all in the walk.
- The Orc wears black armor with gold trim and a black cloak, has a nose that is not bulbous, carries an axe like an ancient demon artifact, and fires a shotgun only an orc would invent (the Skullsplitter).
- The Elf wears gold plate like the Elves in the Lord of the Rings films, a white silk cloak with gold trim and a white collar and sleeves (nothing red on her, so team color shows in the ring and the name), layered hair to the shoulders in one even, very light blonde, almost white (after straight hair and then twin braids), and carries a majestic Elvish bow. Her face is kind, and also follows a photo from the owner: soft level brows, blue-gray eyes, full mauve lips, a small nose ring, and a straight nose with the tip turned up a little (never hooked: check it from the side). Her leggings are cloth and must not look like wood.
- The Human took the Goblin's place: a short, attractive, motherly pale Latina with thick, near-black hair to the shoulder blades in loose waves from a side parting (after straight hair, bangs and tight curls; never like dreadlocks), strong, nearly straight brows, dark almond eyes, a straight nose and full, soft lips, and Byzantine crescent earrings with pearls and a garnet, since the owner wants them true to medieval nobles. The owner gave a photo to work from. No apron. She must look like she belongs with the Orc and Elf: the same belted tunic, cloak and leggings, brushed paint on everything, and a simple face (no big doll eyes or blush). Her description in the game must not mention being a mother.
- Hair lies close to the head and shoulders on both of them: the owner found it too big before. The Human's front strands stop at the shoulders, and the Elf's helm has no cheek guards.
- Cloaks are long and flowing. Nothing should clip: `Motion.solids` keeps guns, cloaks and hair out of the body, and `tools/clip.cjs` measures it.
- A dragon flies in the sky of the henge map, for looks only (`src/dragon.ts`): the jade, feathered one. The owner had it taken off the raid map, and a red western one replaced by this one.
- The reload ring is an ouroboros (`src/ouroboros.ts`): a slim gold snake after an engraving, in watercolor, whose head comes round to its tail. The owner tried one that swallows itself and had it undone.
- The map is a replica of Stonehenge in the game's watercolor style, which the owner asked for in place of the bridge map (commit 3843d3f has the bridge; before 5f67733 is the first map). They once asked for a map selector with all three, then changed that to this. They like climbing, which reminds them of a karate movie. They love all the raised places to maneuver on: keep them, and give any new map plenty of height to fight over.
- The demon raid (`Match.raid`) is the second mode, which the owner asked for: a small raid boss with adds that crowd control can hold, like Gruul's Lair, in a demon theme. Gorrath cannot be controlled; his council can, for long and with no wearing off (`tame` in `FOES`), and damage shortens a hold instead of ending it. Each council member shields him (`RAID.ward`). Demons are `Unit`s on team 1 with `foe` set, who borrow a class's body. Red ground marks are allowed there for the boss's quake and falling fire, since people have to see those to dodge them.
- At half health Gorrath takes to the air (`SOAR`, `fly` in `src/sim.ts`), as the owner asked: something cinematic and threatening that he repeats. He rains fire, marks a ring and dives into it, while a black sun hangs in the sky (`omen` in `src/pit.ts`). The camera stays with the player throughout.
- The raid has its own music (`src/dirge.ts`), which the owner asked for: a demon king's theme on a 32-bit console, inspired by the mood of Dark Souls 3 but our own tune. It is two versions of the same bars playing in step, and the game fades from `calm` to `fury` at half health.
- No roguelikes. Ignore match length, timeouts and ties for now.

## After every change

1. `npx tsc --noEmit`, `npm test` and `npm run build`.
2. Look at it and measure it with the scripts below. You cannot hear sounds, so say so and ask the owner to listen.
3. Commit and push to `main`. The owner asked for no pull requests.
4. The web version, https://sunamys.github.io/ruins-arena/, deploys itself from `main`. Check that the page is about 1 MB; about 5 KB means the raw source was published, because the Pages source was set to a branch instead of GitHub Actions.
5. Update the play link (a private Claude artifact made of the single file `dist/index.html`). It does not follow GitHub by itself.
6. Update the game note without being asked, and tell the owner what changed.

## Checks

Build first. The browser scripts write to `dist/checks/`.

- `node tools/look.cjs classes` and `node tools/look.cjs map`: pictures.
- `node tools/keys.cjs`: volume, melee, ability and pause with real key presses.
- `node tools/raid.ts 0 16 0.45`: raids played by bots alone (0.15 Easy, 0.45 Normal, 0.85 Hard). When it was made they won about 95%, 90% and 50%, in a little over a minute each.
- `node tools/raid-play.cjs`: a raid in real pages, alone and with a friend. `node tools/raid.cjs demons`, `pit`, `fight` or `soar`: pictures.
- `node tools/orc.cjs axe` or `stone`: pictures of the Orc's two abilities.
- `node tools/moves.cjs run heavy elf`: strips of a movement, frame by frame. `node tools/clip.cjs elf`: how much hair, cloak and weapon go through the body. `node tools/dragon.cjs`: the dragon.
- `node tools/online.cjs`: a host and two guests in real browser pages: lobby, teams, joining late, leaving, rematch.
- `node tools/sounds.cjs orc-gun orc-hurl orc-crash human-light elf-heavy orc-cue orc-block orc-kill orc-assist`: records sounds and measures them.
- `node tools/music.cjs`: records the match music and measures it.
- `node tools/balance.ts 0 6`: bot matches. Judge fairness between teams on 100, because even 40 once came out 14 to 26 when 100 gave 49 to 51. Run several ranges at once.

## How the code works

- `src/sim.ts` is the whole game, stepped 60 times a second from one `Input` per fighter, with seeded randomness and no graphics. Tests import it directly, so `sim.ts` and `bots.ts` need `.ts` in imports and only type syntax that can be stripped.
- Online: the host's browser runs the match (`HostGame` in `src/net.ts`). Guests send inputs, step their own copy of the whole match, and on each snapshot go back and replay what the host has not seen. So **every new field on `Unit`, `Shot` or `Field` must be added to the packing in `net.ts`**, and `PROTO` raised when messages or rules change. The snapshot test checks that no unit field is missing.
- `src/link.ts` uses PeerJS. It cannot work inside a claude.ai artifact, so the play link there is solo and points to the web version, which GitHub Pages builds from `main`.
- An online arena match always has ten `Unit`s, and a raid eleven: five people or bots, then `COUNCIL`. An empty slot is one with `out` set: it never lives, and a friend who joins late takes it first.
- Assists (`with` on the `kill` event) go to teammates who hurt or hexed the victim, or mended the killer, in the last 8 seconds. The host works them out; guests get them in the event.
- `me` can be on either team and at any index. Never assume team 0 or unit 0.
- Units: 40 = 1 meter. The sim's (x, y) is the ground plane and `z` is height; in three.js they become X, Z and Y.
- The map is a list of turned boxes, `STONES` in `sim.ts`, mirrored left to right: `put` places one and its reflection. Team 1 is the mirror image of team 0, so anything a bot does to one side (`hand` in `bots.ts`) must flip for team 1, or one team wins more. Bots walk on a 20-unit grid (`CELL`); keep gaps about 70 wide.
- Lintels make a second floor. Anything that checks distance usually needs to check height too (`level2`, `floorAt`, `roofAt`, `ray`).
- A raised slab is a `Field` of kind `slab`. `stand` puts it after the map's own stones in `STONES` (the first `FIXED` of them) on every step, so walls, floors, sight and climbing need no special cases. The bots' walking map leaves slabs out; `skirt` steers them round.
- There are two maps, `henge` and `pit`. `STONES` always holds the one in play: `setMap` refills the same list, and `Match` calls it on every step. Use `def(u)`, not `CLASSES[u.cls]`, for anything a demon might be, and `girth(u)` for how wide a body is.
- `src/raid.ts` is the demons' brain. Our own bots' raid sense (`prey`, `heed`, `control`) is in `bots.ts`.
- Ability slots are called `q`, `e`, `r` and `c` in code, but they start on the **1, 2, 3 and 4** keys. Q is melee and R is reload. Players can change every key (`src/keys.ts`), so never write a key name into the page: use `data-k` or `data-ks` and `relabel()` fills it in.
- `Input.light` is a melee that swings at once. Only bots use it; people tap `melee`.
- `SIZE` in `sim.ts` sets a class's height for both the hitbox and the drawing.
- Fighters are built from simple shapes in `buildFigure` (`src/world.ts`), then merged into one skinned mesh per material to keep 10 on screen cheap. `src/body.ts` moves the bones and has no graphics, so `test/body.test.ts` checks that feet do not slip and joints do not jump. Demons borrow these bodies, so changes to one reach the raid too: guard looks with `foe`.
- Do not add `preventDefault()` to the canvas's pointerdown: it breaks mouse capture.
- In a slow software browser many game steps run per frame, so time key presses by game steps, not by the clock, when testing something short like a wavedash.

## Known gaps and ideas

- The Human dies more than she kills in bot matches (about 0.48 kills per death), even though her bots now heal allies in fights; her gun does about half the damage of the others' guns, and the Elf (about 1.21) and the Orc (about 1.06) are close.
- Bots climb stones and lintels to chase people or to shoot from (`heights` in `src/bots.ts`), and spend about 9% of a match up there. They hold a spot for five seconds about four times a match, nearly always on top of a stone.
- Speed on a real graphics card is untested with 10 fighters.
- Online play is tested between browsers on one machine and over simulated lag, not yet between real homes. If the host leaves, the match ends.
- Not built: matchmaking, gamepad and touch controls, the Steam version.

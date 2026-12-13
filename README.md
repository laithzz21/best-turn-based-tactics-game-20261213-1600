# Emberfall Vale — Banner of the Hollow King

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/laithzz21/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600/leaderboard)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/laithzz21/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600/leaderboard)

The Hollow King has raised his dead across the river. Lead five heroes of
the Vale company — Ser Branna the Warden, Tomas the Lancer, Wren the
Longbow, Ilya the Embermage and Sister Odal the Mender — over two narrow
bridges, turn by turn, and break his host of husks, stalkers, a brute, a
hexer and Malachar himself.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). It plays fully offline: one self-contained file, no network, no
build step.

- **Click a hero** — blue tiles are reachable ground, the red wash beyond
  them is where their weapon could strike
- **Click a blue tile** to move (emberwood and hills cost 2 movement;
  the river and ruined walls cannot be crossed)
- **Click a red foe** to strike — hover first and the side panel previews
  damage, hit chance, critical chance and the counterattack before you
  commit. Sister Odal instead mends a green ally for 10 HP
- **Click the hero again / Wait** — hold position and end their action
- **End Turn button or E** — hand the field to the Hollow host

Keyboard: **arrows/WASD** move the cursor, **Enter/Space** confirm,
**Tab** cycle ready heroes, **D** toggle the enemy threat range,
**Esc** cancel, **H** help, **M** sound, **R** restart.

## The tactics

Five hero classes and five enemy kinds, each with its own movement,
weapon range, health, attack and defence. Terrain is a weapon:
emberwood grants +2 defence, hills +1 defence and +1 bow range, and the
old fort +3 defence while mending its holder 4 HP each dawn — but
ember-fire and hexes ignore ground cover entirely. Defenders counterattack
when their weapon reaches back, critical blows deal half again as much,
and the enemy AI weighs expected damage, kill shots, wounded prey and the
counter it would eat before choosing where to stand and strike. Fell
Malachar or rout the whole host to win; lose all five heroes and the
vale goes dark.

Runs are seeded (`?seed=7` fixes every die roll), and screenshots are
staged deterministically with `?shot=cover|battle|enemy|victory&seed=7`
(see `shots.json`).

## Entry note

Built for the make.fun competition
**best-turn-based-tactics-game-20261213-1600** ("Make the best turn-based
tactics game"). `main.ts` (Node 22, standard library only) copies `game/`
and `screenshots/` into the output directory and writes `dossier.json`
with `buildDossier` from the vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Original idea, art, names and WebAudio bleeps; MIT licensed.

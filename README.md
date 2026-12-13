# Duskwater: One Last Cast

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/lycann666/duskwater-one-last-cast/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/lycann666/duskwater-one-last-cast/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

![Duskwater cover — a Moon Koi leaps on a taut line at dusk](screenshots/1-cover.jpg)

A complete sunset fishing game in plain canvas JavaScript. No build step, no
network requests, no external assets — every fish, ripple and sound is
procedural. Open `game/index.html` in a desktop browser, or run
`node serve.ts` and play at http://localhost:8080.

## How to play

1. **Pick a spot** — keys `1/2/3` or click a tab: The Reeds (quick small
   fish), Old Dock (steady all-rounders), Deep Hole (monsters that fight).
2. **Cast** — hold Space or the mouse to charge, release in the gold sweet
   spot. Wind pushes the cast; watch the arrow in the HUD.
3. **Read the bobber** — small dips are nibbles, a fake-out. When it plunges
   with a "!" and a splash, strike at once. Strike early and you scare it.
4. **Fight** — hold to reel, ease off in the red or the line snaps. Lean
   with `A`/`D` toward the running fish to tire it faster. Loaded fish leap.
5. **Spend the day** — `B` tackle shop, `L` log book, `H` help, `M` mute,
   `P` pause. Dawn, midday, dusk and night each bring different species.
   Earn 250 coins before dark to beat the day goal; gear and coins carry
   into the next dawn.

## Features

- 12 original species (Ember Perch, Moon Koi, Lantern Eel, Old Grandmother…)
  with their own silhouettes, patterns, weights, prices and fight strength,
  gated by spot and time of day.
- A full day cycle: sky, sun, hills, mist and water glitter shift from dawn
  through noon and dusk to a starlit night, and the fish change with it.
- Tackle shop: 3 rods (cast distance), 3 lines (tension tolerance) and
  4 baits (which rarities bite), bought with coins from sold catches.
- Catch log rail, species log book, day goal and day summary.
- Original WebAudio synth: cast whoosh, bobber plip, bite splash, reel
  clicks, catch chime, lake ambience and birdsong. Starts on first input.

## Structure

`game/src/` splits the game into one-job files: `config.js`,
`species-table.js`, `sky-and-water.js`, `lake-world.js`, `angler-and-rod.js`,
`fish-painter.js`, `cast-and-bite.js`, `fight-tension.js`, `shop-and-log.js`,
`hud-panels.js`, `sound-synth.js`, `input-controls.js`, `shot-states.js`
(deterministic `?shot=` screenshot states) and `main.js`.

## License

MIT — see [LICENSE](LICENSE).

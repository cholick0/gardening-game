[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/cholick0/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/cholick0/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpatch Hollow

A complete, original gardening game for the make.fun "best gardening game" bounty. Tend 24 soil beds in a sunny valley across a 28-day year of four seasons: plant six original crops (Pebble Pea, Ember Pepper, Moonroot, Cloudberry, Frostmint, Goldwheat), water them with the can in your gardener's hand, work in compost, and harvest at the right moment. Soil moisture and fertility carry between days, weather rolls in daily (rain, heatwaves, snow), and the market pays a demand bonus for in-season crops — so *what* you plant and *when* you sell is the real strategy. The season calendar, seed & harvest inventory, shop and day-end summary are always on screen.

## How to play

- **Mouse:** click a bed to use the held tool (plant / water / harvest / compost / shovel).
- **Keyboard:** arrows or WASD move the bed cursor, `1`–`5` pick tools, `Q`/`E` cycle seeds, `Space` applies the tool, `Enter` sleeps to end the day.
- Each day you have 24 energy. Sleep to grow overnight: crops grow faster when watered, in fertile soil, and in their favourite season. Sell your basket before the season turns!
- Screenshot presets: `?shot=cover`, `?shot=plant`, `?shot=harvest`, `?shot=winter`.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

The game is plain static files under `game/` (vanilla canvas + DOM, no libraries, no network) and plays offline in desktop Chrome. `main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.

# Sunpatch Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/breket29/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/breket29/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original gardening game for the make.fun bounty
**best-gardening-game-20261201-2200** — "Make the best gardening game".

## The game

You run a small garden for 28 days across four seasons — Spring, Summer,
Autumn, Winter, seven days each. Four beds hold 24 plots. Plant seeds, water
the soil, squash the grubs, and harvest ripe crops to sell for coins.

- **Four original crops** on different schedules: Sunpetal (2 days, cheap),
  Ember Pepper (3 days), Frostberry (4 days), Moonmelon (5 days, precious).
  Each crop pays **double in its favourite season**, so what you plant now
  is a real choice against what the season rewards.
- **Water and soil carry between days**: a watered plot stays moist; a dry
  crop does not grow. Rain days water everything for free.
- **Grubs** appear on planted plots — click them to squash them, or they eat
  the crop overnight.
- **Energy** (12 a day) is spent on every action and refills each morning;
  the watering can refills too. End the day when you are done.
- **Score** is your coins, shown at the top. After day 28 the season ends
  and the game-over screen shows your final score and season stats.

## How to play

- **Mouse:** click a tool, then click a plot. Click a seed packet to plant
  it; click its `+` badge to buy one.
- **Keyboard:** `1–4` pick a seed, `W` watering can, `H` harvest glove,
  `X` shovel, `B` buy the selected seed, `E` end day, `M` mute, arrow keys
  move the plot cursor, `Space`/`Enter` acts on it, `R` restarts after the
  season ends.

## Files

- `game/index.html` — opens in desktop Chrome and plays; no network request.
- `game/src/crops.js` — the four crops and the four seasons.
- `game/src/state.js` — game state, tools, and the day cycle.
- `game/src/render.js` — all canvas drawing (beds, plants, HUD, calendar).
- `game/src/input.js` — mouse and keyboard play.
- `game/src/audio.js` — sounds and music, synthesized live with WebAudio.
- `game/src/shots.js` — four showcase gardens (`?garden=1..4`), real states
  of the game used for the screenshots.
- `game/src/main.js` — boot and frame loop.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code.

## Play-test

Serve `game/` with any static server and open `index.html` in desktop
Chrome. To see a showcase garden, open `index.html?garden=1` (or 2, 3, 4).

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=5xh1y1g0&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

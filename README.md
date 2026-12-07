# Warung Senja

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/KyoruuR/warung-senja-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/KyoruuR/warung-senja-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Warung Senja** is an original point-and-click adventure in Indonesian, painted entirely with canvas vector art — no image or audio files, no network requests. The night bus has left you on a quiet road. One little stall is still open, and Mbah Sari is waiting for someone willing to brew the legendary *Kopi Senja* with her.

## How to play

- **Click** anything in the scene to look at it, talk to it, or use it. Hotspots glow and name themselves when you hover.
- **Click an item in your bag** (the TAS strip) to select it, then click somewhere in the scene to use it there.
- **Five steps** stand between you and the coffee: find the matches in the wooden drawer, light the lantern, trade your copper coin for Mbah's coffee beans, take the palm sugar from the now-lit shelf, brew it all in the copper kettle — and serve the Kopi Senja to Mbah Sari.
- Mbah Sari **remembers what you did**: her lines change with every step, and the orange cat keeps watch from the road.
- **R** restarts. Synthesised WebAudio sounds only — clicks, chimes, a kettle pour, a meow.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

Or open `game/index.html` through any static server. Screenshots are deterministic scenes of real play: `?shot=start|dialogue|play|end&seed=1` (see `shots.json`).

## Layout

- `game/index.html` — the page, one canvas
- `game/src/config.js` — tuning, palette, hotspots, dialogue, items
- `game/src/world.js` — scene state and the five-step puzzle logic
- `game/src/render.js` — all the painting: night sky, stall, Mbah Sari, cat, kettle
- `game/src/input.js` — pointer and keyboard input in logical coordinates
- `game/src/audio.js` — WebAudio synth sounds, no audio files
- `game/src/shots.js` — deterministic screenshot scenes of real play
- `game/src/random.js` — seeded RNG so the sky repeats
- `game/src/main.js` — the fixed-step loop and state machine
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

## The story

Raka carries two things: a copper coin and a letter from his mother — *"Mampirlah ke Warung Senja bila malam menjemputmu."* The stall, the grandmother, the cat, the coffee: all original, drawn and written for this game.

---

<sub>Entered on [make.fun](https://make.fun/?ref=v0h9d5k6&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

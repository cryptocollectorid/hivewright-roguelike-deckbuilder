# hivewright-roguelike-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cryptocollectorid/hivewright-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cryptocollectorid/hivewright-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**HIVEWRIGHT** — a complete roguelike deckbuilder of the drowned apiary. You are the keeper climbing a
branching road of 13 floors to dethrone the Hollow Queen. Read enemy **intent bubbles**, spend **Honey**
(energy) on a hand of cards, stack Venom, Exposed and Fervor, draft new cards after every fight, collect
relics and potions, rest, shop, gamble on events — and when you fall, the run ends. Every run is seeded:
share a seed word to replay the exact same road.

![Combat: hand of cards, Honey orb, three enemies with intents](screenshots/1-combat.jpg)
![The branching map of rooms](screenshots/2-map.jpg)
![Elite reward: choose a card, gain a relic](screenshots/3-reward.jpg)
![Boss: the Hollow Queen](screenshots/4-boss.jpg)

## How to play

- Pick a glowing room on the map: ⚔ combat, ★ elite, ? event, ☾ rest, ◈ shop, ♛ boss.
- In combat, click a card (or press **1–9**), then click an enemy to strike it. **Space/E** ends the turn.
- The bubble over each enemy is its next move — block the big hits, race the buffs.
- Block fades each turn; Venom ticks and fades; Exposed takes +50% damage; Dulled deals −25%;
  Fervor adds damage to every hit; Grace adds Block. Powers stay in play all combat.
- After fights, draft 1 of 3 cards (or skip). Elites and the boss drop relics. Shops sell cards,
  relics and potions — and will eat a card from your deck for coin. Rest to heal or upgrade a card (+).
- 36 cards, 12 relics, 4 potions, 11 enemy kinds, 5 story events, synthesized WebAudio sound,
  original vector art drawn in code. No network, no assets, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static file server and open `game/index.html`. Screenshot scenes are staged
deterministically at `?shot=combat|map|reward|boss`, and `?seed=<word>` fixes a run.

The hand-in program copies `game/` and `screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/src/cards.js` — card pool, relics, potions, rules text generated from effect numbers
- `game/src/enemies.js` — bestiary and readable intent patterns
- `game/src/map.js` — branching room map generation
- `game/src/combat.js` — turn-based combat engine (piles, statuses, powers)
- `game/src/run.js` — run state, rewards, shop, rest and events
- `game/src/art.js` — original SVG creatures, keeper and card icons
- `game/src/render.js` — every screen as HTML over the amber stage
- `game/src/main.js` — input, screen flow, sound cues
- `game/src/audio.js` — synthesized WebAudio effects, no audio files
- `game/src/rng.js` — seeded RNG; `game/src/shots.js` — deterministic screenshot scenes

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

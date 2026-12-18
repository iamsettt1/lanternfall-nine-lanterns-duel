# lanternfall-nine-lanterns-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/iamsettt1/lanternfall-nine-lanterns-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/iamsettt1/lanternfall-nine-lanterns-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**LANTERNFALL — Nine Lanterns Duel**: a complete original card game for desktop Chrome. Two lantern-keepers duel across a flooded shrine table, each guarding 20 lanterns, playing creature and rite cards into three lanes — Dawn Steps, Mirror Pool, Bell Tower — each with its own rule. **12 named rivals, 72 distinct cards (18 per suit), 6 modes** (Campaign ladder, Quick Duel, Draft pick-1-of-3, 6 lethal Puzzles, Endless Siege, and Mirror Match — the AI pilots an exact copy of your own deck). Four suits told apart by colour *and* shape — Ember ▲, Tide ●, Grove ◆, Star ✦ — with Guard, Pierce, Splash, Bloom, Spark, Surge combos, Ward, Echo (returns to hand on death) and Snare (the strongest rival cannot strike next turn), plus rites that kindle light, call the tide, veil your board in Ward, shatter a lane, or snare a rival outright. Every rival telegraphs an INTENT banner each turn, so you can read and counter their plan: block the open lane, spread power against a rite, bring Pierce for their Guard. Mulligan, light that ramps 1→6, fatigue, lane-control tiebreaks, procedural card art and WebAudio sound, particles, floating damage — no libraries, no network, plain static files under `game/`.

How to play: click a hand card (or keys 1–7), then click a lane (Q/W/E). Space ends your turn: your creatures strike lane-opposite (Guard first, Pierce spills to lanterns), then the rival plays visibly card by card and strikes back. Reduce the rival's lanterns to 0 before yours go dark. H = help, M = mute, R = restart.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand in / verify the dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=9j3w1sg2&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>

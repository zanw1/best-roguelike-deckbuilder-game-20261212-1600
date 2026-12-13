# STEAL THEIR MOVE

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zanw1/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zanw1/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder heist for the browser. **Steal their next
move. Play it for free.** Enemies telegraph their next attack as an
oversized crimson intent card — and you can **steal it**: pay
1 Energy, their move is cancelled on the spot (the original card stays
on display, stamped CANCELLED), and that very card — same name, same
icon, now turquoise — lands in your hand to play back for 0 and keep
between turns. Hit an enemy with its own move for a RETURN TO SENDER
bounty. Crimson is danger, turquoise is theft, brass is the vault.

## Play

Serve `game/` with any static file server and open it in desktop Chrome:

```
python3 -m http.server -d game 8080
# then open http://localhost:8080
```

No build step, no network requests, no external assets — all art is
original inline SVG/CSS. Add `?seed=12345` for a reproducible run.

## How it plays

- Climb a branching 18-node vault map: battles, elites (relic drops),
  rest sites (heal or upgrade), shops (buy cards/relics, remove cards),
  events, treasure — and the Vault King at the top.
- Combat: 3 Energy, draw 5, Block expires each turn. Statuses: Poison,
  Weak, Vulnerable, Strength. Click cards to play, click an enemy to
  target it. Keys: 1–9 play a card, S steal, Enter end turn.
- **STEAL · 1⚡** (once per turn) cancels the enemy's telegraphed move
  and puts it in your hand, free for the rest of the combat. The steal
  button previews the trade ("Cancel INFERNO. Take it as a 0-cost
  card."), the banner names the theft ("INFERNO STOLEN"), a red-to-
  turquoise trail traces the move from the cancelled intent card into
  your raised stolen card, and the incoming-damage indicator drops
  to 0 the moment you steal. Single foes loom as colossal centerpiece
  busts with their intent card at their shoulder.
- 21 player cards, 8 enemies, 19 stealable enemy moves, 8 relics
  (first theft free, stolen attacks +4, stealing grants Block…),
  4 two-choice events, card rewards after every battle.
- The map shows your taken trail, reachable routes with their rewards
  and your build (relic effects, deck composition); combat nodes wear
  enemy portrait medallions (iron frames for regulars, gold for
  elites, an oversized crown frame for the Vault King), cleared nodes
  are checked off and your position rings turquoise. Victory prints a
  heist receipt beside the defeated boss — the actual finishing blow,
  RETURN TO SENDER gold and the run's real statistics.

## Layout

- `game/index.html`, `game/style.css` — page shell and styling
- `game/src/data.js` — cards, enemy moves, enemies, relics, events
- `game/src/engine.js` — run state, map generation, combat, shop/rest/events
- `game/src/ui.js` — all screens (battle, map, reward, shop, endings)
- `game/src/art.js` — original SVG portraits and card icons
- `game/src/rng.js` — seeded randomness (a seed is a whole run)
- `game/src/shots.js` — `?shot=cover|trick|mastery|payoff` staged
  states for screenshots, `?autotest=1` scripted full-run self-test
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — 1-cover, 2-trick, 3-mastery, 4-payoff (1280×720)

## Verify

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Then open `game/index.html?autotest=1` in a browser: it plays a full
run through the real engine and reports PASS/FAIL per check.

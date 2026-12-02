[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Itachidor1/word-game-janzen-2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Itachidor1/word-game-janzen-2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# LIPOGRAM — The Forbidden Letter

A word game with one cruel rule: **every round bans a letter**. Build the longest words you can — without ever touching it.

Entry for the make.fun bounty [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## How to play

1. **Each round bans one letter** — Q, then L, T, A, and finally E. It is stamped in red; the on-screen key for it is crossed out.
2. **Type a word and press Enter.** It scores only if it is in the 2,670-word book, has 3+ letters, and avoids the banned letter. No repeats across the game.
3. **Longer words pay more:** 3 letters = 6 pts, 5 = 20, 8 = 56 (length × (length − 1)). Valid words in a row add a streak bonus up to +10.
4. **Beat the round target** (40 → 80 pts) before the 60-second clock runs out. Five rounds — clear them all and earn the title *Lipogram Laureate*.

**Controls:** type on your keyboard (A–Z, Backspace, Enter, Esc to clear) or tap the on-screen keys.

**The twist:** the last round bans E, the most common letter in English. Every guess is judged out loud — banned letter, not in the book, already used, or points with the streak bonus — so the feedback is the game.

## Play it

Static files, no build step, no network:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Open `game/index.html` in desktop Chrome and play. Screenshot states for the dossier: `?shot=start`, `?shot=play`, `?shot=end`.

## Layout

- `game/index.html` — page shell
- `game/styles.css` — ink, paper and one red stamp
- `game/src/main.js` — boot + round clock
- `game/src/state.js` — state machine: title, playing, round-end, game-over
- `game/src/scoring.js` — points, streaks, round targets, rank titles
- `game/src/words.js` — the 2,670-word book + lookups
- `game/src/render.js` — draws every screen into `#app`
- `game/src/input.js` — keyboard + on-screen-key input
- `game/src/shots.js` — canned demo states for screenshots
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).

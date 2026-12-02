// state.js — the game's state machine: title, playing, round-end, game-over.
// State is plain data; render.js draws it, input.js changes it. Nothing here
// touches the DOM, so the rules can be tested without a browser.

import { ROUNDS, ROUND_SECONDS, basePoints, pointsFor } from './scoring.js';
import { avoidsBanned, countAvoiding, isKnownWord } from './words.js';

/** A fresh game: title screen, no round started yet. */
export function newGame() {
  return {
    screen: 'title', // title | playing | roundEnd | over
    roundIndex: 0,
    secondsLeft: ROUND_SECONDS,
    score: 0,
    roundScore: 0,
    current: '',
    found: [], // words found this round, in order
    used: new Set(), // every word found this game, so repeats are caught
    verdict: null, // { kind: 'good'|'banned'|'unknown'|'used'|'short', text }
    streak: 0,
    bestWord: '',
    bestPoints: 0,
    rounds: [], // finished rounds: { banned, score, target, cleared, words }
    totalWords: 0,
  };
}

/** Start round i (0-based): fresh timer, empty word list, fresh streak. */
export function startRound(state, i) {
  state.screen = 'playing';
  state.roundIndex = i;
  state.secondsLeft = ROUND_SECONDS;
  state.roundScore = 0;
  state.current = '';
  state.found = [];
  state.verdict = null;
  state.streak = 0;
}

export function roundOf(state) {
  return ROUNDS[state.roundIndex];
}

/** Judge one submitted word. Returns the verdict and mutates the state. */
export function submitWord(state, raw) {
  const word = raw.trim().toLowerCase();
  const round = roundOf(state);
  if (word.length < 3) {
    state.verdict = { kind: 'short', text: `"${word.toUpperCase() || '…'}" is too short — words need 3+ letters.` };
    state.streak = 0;
    return state.verdict;
  }
  if (!avoidsBanned(word, round.banned)) {
    state.verdict = { kind: 'banned', text: `"${word.toUpperCase()}" uses the banned letter ${round.banned} — no points.` };
    state.streak = 0;
    return state.verdict;
  }
  if (state.used.has(word)) {
    state.verdict = { kind: 'used', text: `"${word.toUpperCase()}" was already found — no repeats.` };
    state.streak = 0;
    return state.verdict;
  }
  if (!isKnownWord(word)) {
    state.verdict = { kind: 'unknown', text: `"${word.toUpperCase()}" is not in the word book — try another.` };
    state.streak = 0;
    return state.verdict;
  }
  const streak = state.streak + 1;
  const pts = pointsFor(word, streak);
  state.streak = streak;
  state.found.push(word);
  state.used.add(word);
  state.roundScore += pts;
  state.score += pts;
  state.totalWords++;
  if (pts > state.bestPoints) { state.bestPoints = pts; state.bestWord = word; }
  const bonus = pts - basePoints(word);
  state.verdict = {
    kind: 'good',
    text: bonus > 0
      ? `✓ ${word.toUpperCase()} — +${pts} pts (incl. +${bonus} streak bonus)`
      : `✓ ${word.toUpperCase()} — +${pts} pts`,
  };
  return state.verdict;
}

/** One timer tick. Returns true when the round just ended. */
export function tick(state) {
  if (state.screen !== 'playing') return false;
  state.secondsLeft -= 1;
  if (state.secondsLeft > 0) return false;
  endRound(state);
  return true;
}

/** Close the current round and move to the round-end screen (or game over). */
export function endRound(state) {
  const round = roundOf(state);
  const cleared = state.roundScore >= round.target;
  state.rounds.push({
    banned: round.banned, score: state.roundScore, target: round.target,
    cleared, words: state.found.length,
  });
  state.current = '';
  state.verdict = null;
  if (state.roundIndex + 1 >= ROUNDS.length) {
    state.screen = 'over';
  } else {
    state.screen = 'roundEnd';
  }
}

/** How many book words avoid this round's banned letter (shown on the card). */
export function safeWordCount(state) {
  return countAvoiding(roundOf(state).banned);
}

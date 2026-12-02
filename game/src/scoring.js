// scoring.js — points, streaks, round targets and rank titles for LIPOGRAM.
// One rule, shown on screen: longer words pay quadratically, so reaching
// for a 7-letter word beats spamming 3-letter ones. Streaks pay a bonus.

/** Base points for a word: length * (length - 1). 3 -> 6, 5 -> 20, 8 -> 56. */
export function basePoints(word) {
  const n = word.length;
  return n * (n - 1);
}

/** Streak bonus: +2 for each step of the current streak past the first, capped at +10. */
export function streakBonus(streak) {
  return Math.min(Math.max(streak - 1, 0) * 2, 10);
}

/** Points for a word at the given streak (streak counts this word). */
export function pointsFor(word, streak) {
  return basePoints(word) + streakBonus(streak);
}

/** The five rounds: banned letter, difficulty label, target score, round tip. */
export const ROUNDS = [
  { banned: 'Q', label: 'WARM-UP', target: 40, tip: 'Q is rare — almost every word is safe. Find your rhythm.' },
  { banned: 'L', label: 'EASY', target: 50, tip: 'L hides in small words like "ball" and "small". Reach for short ones.' },
  { banned: 'T', label: 'TRICKY', target: 60, tip: 'T ends half the words you know. Try -ing and -er endings instead.' },
  { banned: 'A', label: 'HARD', target: 70, tip: 'No A at all. Short words like "win", "dog", "cup" are your friends.' },
  { banned: 'E', label: 'BRUTAL', target: 80, tip: 'E is the most common letter in English. This round is the real test.' },
];

/** Seconds per round. */
export const ROUND_SECONDS = 60;

/** A title for the final total, so the end screen reads like a verdict. */
export function rankTitle(total) {
  if (total >= 340) return 'LIPOGRAM LAUREATE';
  if (total >= 260) return 'FORBIDDEN-LETTER MASTER';
  if (total >= 180) return 'WORDSMITH';
  if (total >= 110) return 'LETTER DODGER';
  return 'APPRENTICE OF THE BAN';
}

// shots.js — canned demo states for the screenshots, driven by ?shot=.
// ?shot=start shows the title screen, ?shot=play a round in progress with
// words found and live feedback, ?shot=end the game-over screen. The states
// are built from the real game logic (submitWord), never faked pixels, and
// the timer is frozen so the shot is stable.

import { endRound, newGame, startRound, submitWord } from './state.js';

/** Build the state a ?shot= value asks for. Returns null for no shot. */
export function demoState(shot) {
  if (shot === 'start') {
    return newGame();
  }
  if (shot === 'play') {
    const state = newGame();
    startRound(state, 2); // round 3: banned T, the tricky middle round
    state.secondsLeft = 37;
    for (const word of ['shine', 'gold', 'river', 'moon', 'glass']) {
      submitWord(state, word);
      state.current = '';
    }
    // Keep the real verdict of the last word (GLASS, +28 with streak bonus),
    // and leave a fresh word half-typed to show the tiles in use.
    state.current = 'brigh';
    return state;
  }
  if (shot === 'end') {
    const state = newGame();
    // Play five rounds out through the real logic, then freeze on game over.
    const plays = [
      ['apple', 'grape', 'lime', 'fig', 'kiwi', 'lemon'],
      ['dog', 'cat', 'bird', 'fish', 'wolf', 'bear'],
      ['shine', 'gold', 'river', 'moon', 'glass'],
      ['win', 'dog', 'cup', 'sun', 'run', 'jump'],
      ['hawk', 'moon', 'golf', 'king', 'frog'],
    ];
    for (let i = 0; i < 5; i++) {
      startRound(state, i);
      for (const word of plays[i]) {
        submitWord(state, word);
        state.current = '';
      }
      endRound(state);
    }
    return state;
  }
  return null;
}

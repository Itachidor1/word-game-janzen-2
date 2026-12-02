// main.js — boots LIPOGRAM: state, rendering, input and the round clock.
// ?shot=start|play|end renders a frozen demo state for screenshots instead
// of starting the live game.

import { bindInput } from './input.js';
import { render } from './render.js';
import { demoState } from './shots.js';
import { newGame, tick } from './state.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = demoState(shot) ?? newGame();

let timerId = null;

function redraw() {
  render(state);
}

/** The one-second round clock; stops itself when the round ends. */
function startClock() {
  stopClock();
  timerId = setInterval(() => {
    if (tick(state)) stopClock();
    redraw();
  }, 1000);
}

function stopClock() {
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
}

// The clock follows the screen: it runs only while a round is being played.
const observer = new MutationObserver(() => {
  if (state.screen === 'playing' && !timerId && !shot) startClock();
  if (state.screen !== 'playing') stopClock();
});
observer.observe(document.getElementById('app'), { childList: true });

bindInput(state, redraw);
redraw();

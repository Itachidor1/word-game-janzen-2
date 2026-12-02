// input.js — keyboard and on-screen-key input for LIPOGRAM.
// One entry point: bindInput(state, redraw). Typing letters appends them,
// Backspace deletes, Enter submits, Escape clears. Clicks on the on-screen
// keyboard and the action buttons do the same, by event delegation on #app.

import { endRound, startRound, submitWord } from './state.js';

function typeLetter(state, letter) {
  if (state.screen !== 'playing') return;
  if (state.current.length >= 12) return;
  state.current += letter.toLowerCase();
}

function submit(state) {
  if (state.screen !== 'playing' || !state.current) return;
  submitWord(state, state.current);
  state.current = '';
}

/** Wire keyboard + click handling once; redraw() repaints after every change. */
export function bindInput(state, redraw) {
  document.addEventListener('keydown', (event) => {
    if (state.screen !== 'playing') return;
    if (/^[a-zA-Z]$/.test(event.key)) {
      typeLetter(state, event.key);
      redraw();
    } else if (event.key === 'Backspace') {
      state.current = state.current.slice(0, -1);
      redraw();
    } else if (event.key === 'Enter') {
      submit(state);
      redraw();
    } else if (event.key === 'Escape') {
      state.current = '';
      redraw();
    }
  });

  document.getElementById('app').addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.id === 'startBtn') {
      startRound(state, 0);
      redraw();
    } else if (target.id === 'nextBtn') {
      startRound(state, state.roundIndex + 1);
      redraw();
    } else if (target.id === 'againBtn') {
      location.reload();
    } else if (target.id === 'submitBtn') {
      submit(state);
      redraw();
    } else if (target.id === 'clearBtn') {
      state.current = '';
      redraw();
    } else if (target.id === 'endBtn') {
      endRound(state);
      redraw();
    } else if (target.dataset.key) {
      typeLetter(state, target.dataset.key);
      redraw();
    }
  });
}

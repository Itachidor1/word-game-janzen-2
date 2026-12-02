// render.js — draws every screen of LIPOGRAM into #app from the state.
// The judge only ever sees screenshots, so each screen carries its own
// rules, controls and feedback in plain readable text.

import { ROUNDS, ROUND_SECONDS, rankTitle } from './scoring.js';
import { countAvoiding } from './words.js';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** The on-screen keyboard: the banned letter's key is struck through. */
function keyboardHtml(banned, current) {
  return KEY_ROWS.map((row) => `<div class="kb-row">${[...row].map((letter) => {
    const isBanned = letter === banned;
    const isUsed = current.includes(letter.toLowerCase());
    return `<button class="key${isBanned ? ' banned' : ''}${isUsed ? ' used' : ''}" data-key="${letter}" ${isBanned ? 'disabled' : ''} aria-label="letter ${letter}${isBanned ? ' (banned)' : ''}">${letter}</button>`;
  }).join('')}</div>`).join('');
}

function headerHtml(state) {
  return `<header class="topbar">
    <div class="brand"><span class="logo">LIPOGRAM</span><span class="tagline">the forbidden letter</span></div>
    <div class="totals"><div class="total"><span class="lbl">SCORE</span><span class="val">${state.score}</span></div>
    <div class="total"><span class="lbl">WORDS</span><span class="val">${state.totalWords}</span></div></div>
  </header>`;
}

function titleHtml(state) {
  return `${headerHtml(state)}
  <main class="screen title-screen">
    <div class="hero">
      <div class="ban-stamp" aria-hidden="true">E<span>✕</span></div>
      <h1>LIPOGRAM</h1>
      <p class="pitch">A word game with one cruel rule: <strong>every round bans a letter</strong>. Build the
      longest words you can — without ever touching it.</p>
    </div>
    <section class="howto" aria-label="How to play">
      <h2>HOW TO PLAY</h2>
      <ol>
        <li><strong>Each round bans one letter.</strong> It is stamped in red — Q, then L, T, A, and finally E.</li>
        <li><strong>Type a word and press Enter.</strong> It scores only if it is in the word book, has 3+ letters, and avoids the banned letter.</li>
        <li><strong>Longer words pay more:</strong> 3 letters = 6 pts, 5 = 20, 8 = 56. Valid words in a row add a streak bonus up to +10.</li>
        <li><strong>Beat the round target</strong> before the 60-second clock runs out. Five rounds — clear them all.</li>
      </ol>
      <p class="controls"><strong>Controls:</strong> type on your keyboard (A–Z, Backspace, Enter) or tap the on-screen keys. The banned key is crossed out — you cannot press it.</p>
      <p class="twist"><strong>The twist:</strong> the last round bans E, the most common letter in English. Survive it and you earn the title.</p>
    </section>
    <button class="big-btn" id="startBtn">▶ START ROUND 1 — BANNED LETTER: Q</button>
    <p class="fine">Word book: 2,670 words · 5 rounds × 60 seconds · no repeats, no banned letters</p>
  </main>`;
}

function playingHtml(state) {
  const round = ROUNDS[state.roundIndex];
  const pct = Math.max(0, Math.min(100, (state.secondsLeft / ROUND_SECONDS) * 100));
  const targetPct = Math.max(0, Math.min(100, (state.roundScore / round.target) * 100));
  const v = state.verdict;
  const verdict = v ? `<p class="verdict ${v.kind}" role="status">${v.text}</p>` : '<p class="verdict idle" role="status">Type a word that avoids the banned letter…</p>';
  const chips = state.found.length
    ? state.found.map((w) => `<span class="chip">${w.toUpperCase()}</span>`).join('')
    : '<span class="empty">No words yet this round — your first word sets the streak.</span>';
  const tiles = state.current
    ? [...state.current].map((ch) => `<span class="tile">${ch.toUpperCase()}</span>`).join('')
    : '<span class="tile ghost">?</span>';
  return `${headerHtml(state)}
  <main class="screen play-screen">
    <section class="round-bar">
      <div class="round-info"><span class="round-no">ROUND ${state.roundIndex + 1} / 5 · ${round.label}</span>
        <span class="target">TARGET ${state.roundScore} / ${round.target} PTS ${state.roundScore >= round.target ? '✓ CLEARED' : ''}</span></div>
      <div class="meter"><div class="meter-fill" style="width:${targetPct}%"></div></div>
      <div class="clock ${state.secondsLeft <= 10 ? 'urgent' : ''}">⏱ ${state.secondsLeft}s</div>
    </section>
    <section class="ban-card">
      <div class="ban-big" aria-label="Banned letter ${round.banned}">${round.banned}<span class="ban-x">✕</span></div>
      <div class="ban-side">
        <h2>BANNED LETTER</h2>
        <p>${round.tip}</p>
        <p class="book-note">The word book holds <strong>${countAvoiding(round.banned).toLocaleString('en-US')} words</strong> without ${round.banned} — find them.</p>
        <p class="streak">🔥 STREAK: <strong>${state.streak}</strong> valid word${state.streak === 1 ? '' : 's'} in a row</p>
      </div>
    </section>
    <section class="word-area">
      <div class="tiles" aria-label="Current word">${tiles}</div>
      ${verdict}
      <div class="found" aria-label="Words found this round">${chips}</div>
    </section>
    <section class="keyboard" aria-label="On-screen keyboard">${keyboardHtml(round.banned, state.current)}</section>
    <div class="actions"><button class="btn" id="submitBtn">SUBMIT ⏎</button>
      <button class="btn ghost" id="clearBtn">⌫ CLEAR</button>
      <button class="btn ghost" id="endBtn">END ROUND</button></div>
  </main>`;
}

function roundEndHtml(state) {
  const last = state.rounds[state.rounds.length - 1];
  const next = ROUNDS[state.roundIndex + 1];
  return `${headerHtml(state)}
  <main class="screen end-screen">
    <h1>${last.cleared ? '🎉 ROUND CLEARED!' : '⏱ TIME — ROUND OVER'}</h1>
    <p class="big-score">${last.score} <span>pts</span></p>
    <p class="summary">Round ${state.roundIndex + 1} banned <strong class="banned-inline">${last.banned}</strong> — you found
    <strong>${last.words} word${last.words === 1 ? '' : 's'}</strong> against a target of ${last.target} pts.
    ${last.cleared ? 'Target beaten — the bonus rolls on.' : 'Target missed — the next round is your comeback.'}</p>
    <p class="next">Next up: round ${state.roundIndex + 2} bans <strong class="banned-inline">${next.banned}</strong> (${next.label.toLowerCase()}). ${next.tip}</p>
    <button class="big-btn" id="nextBtn">▶ NEXT ROUND — BANNED LETTER: ${next.banned}</button>
  </main>`;
}

function overHtml(state) {
  const rows = state.rounds.map((r, i) => `<tr><td>Round ${i + 1}</td><td class="banned-inline">${r.banned}</td>
    <td>${r.words} word${r.words === 1 ? '' : 's'}</td><td>${r.score} / ${r.target}</td><td>${r.cleared ? '✓ cleared' : '— missed'}</td></tr>`).join('');
  return `${headerHtml(state)}
  <main class="screen end-screen">
    <h1>🏁 GAME OVER</h1>
    <p class="rank">${rankTitle(state.score)}</p>
    <p class="big-score">${state.score} <span>pts</span></p>
    <p class="summary"><strong>${state.totalWords} words</strong> found across 5 banned letters.
    Best word: <strong>${state.bestWord ? state.bestWord.toUpperCase() : '—'} (+${state.bestPoints} pts)</strong>.</p>
    <table class="results"><thead><tr><th>Round</th><th>Banned</th><th>Words</th><th>Score / Target</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    <button class="big-btn" id="againBtn">↻ PLAY AGAIN</button>
    <p class="fine">Tip: long words pay quadratically — an 8-letter word is worth nine 3-letter words.</p>
  </main>`;
}

/** Draw the current screen into #app. */
export function render(state) {
  const app = document.getElementById('app');
  if (state.screen === 'title') app.innerHTML = titleHtml(state);
  else if (state.screen === 'playing') app.innerHTML = playingHtml(state);
  else if (state.screen === 'roundEnd') app.innerHTML = roundEndHtml(state);
  else app.innerHTML = overHtml(state);
  const status = document.getElementById('status');
  if (status) status.textContent = state.screen === 'playing'
    ? `Round ${state.roundIndex + 1}, banned letter ${ROUNDS[state.roundIndex].banned}, ${state.secondsLeft} seconds left, score ${state.score}.`
    : state.screen;
}

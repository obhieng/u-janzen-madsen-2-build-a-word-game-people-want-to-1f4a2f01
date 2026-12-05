// Bootstrap: wires the game to clicks and keys, runs the clock, and stages the
// ?shot= scenes the screenshots are taken from.
import { ChainwordGame } from './state.js';
import { ChainwordView } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

const game = new ChainwordGame(seed);
const view = new ChainwordView(game);

if (shot !== null) {
  // Screenshot mode: a fixed scene, no clock, no interaction.
  const staged = stageShot(shot, game);
  view.render();
  document.title = `Chainword — ${staged}`;
} else {
  document.getElementById('btn-start').addEventListener('click', () => {
    game.startRound();
    view.render();
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    game.startRound();
    view.render();
  });
  document.getElementById('btn-submit').addEventListener('click', () => {
    const before = game.selected.length;
    const result = game.submit();
    if (!result.ok && before > 0) view.shakeSelection();
    view.render();
  });
  document.getElementById('btn-clear').addEventListener('click', () => {
    game.clearSelection();
    view.render();
  });
  document.getElementById('btn-shuffle').addEventListener('click', () => {
    game.reshuffle();
    view.render();
  });
  view.el.board.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile === null) return;
    game.select({ r: Number(tile.dataset.r), c: Number(tile.dataset.c) });
    view.render();
  });
  document.addEventListener('keydown', (event) => {
    if (game.screen !== 'play') {
      if (event.key === 'Enter' && game.screen === 'title') game.startRound();
      view.render();
      return;
    }
    if (event.key === 'Enter') {
      const before = game.selected.length;
      const result = game.submit();
      if (!result.ok && before > 0) view.shakeSelection();
    } else if (event.key === 'Escape' || event.key === 'Backspace') {
      game.clearSelection();
    } else if (event.key === 'r' || event.key === 'R') {
      game.reshuffle();
    } else if (event.key === 'h' || event.key === 'H') {
      game.screen = 'title';
    }
    view.render();
  });
  // One-second clock while a round is running.
  window.setInterval(() => {
    if (game.screen === 'play') {
      game.tick(1);
      view.render();
    }
  }, 1000);
  view.render();
}

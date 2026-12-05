// Draws a ChainwordGame into the page's DOM: the board, the header stats, the screens.
import { BOARD_SIZE, TARGET_SCORE } from './state.js';
import { letterPoints } from './letters.js';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export class ChainwordView {
  constructor(game) {
    this.game = game;
    this.el = {
      score: document.getElementById('score'),
      time: document.getElementById('time'),
      chain: document.getElementById('chain'),
      chainNote: document.getElementById('chain-note'),
      chainLetter: document.getElementById('chain-letter'),
      board: document.getElementById('board'),
      currentWord: document.getElementById('current-word'),
      message: document.getElementById('message'),
      playedList: document.getElementById('played-list'),
      status: document.getElementById('status'),
      title: document.getElementById('screen-title'),
      play: document.getElementById('screen-play'),
      end: document.getElementById('screen-end'),
      endTitle: document.getElementById('end-title'),
      endLine: document.getElementById('end-line'),
      endScore: document.getElementById('end-score'),
      endBest: document.getElementById('end-best'),
      endChain: document.getElementById('end-chain'),
      endCount: document.getElementById('end-count'),
      shuffle: document.getElementById('btn-shuffle'),
    };
    this.buildBoard();
  }

  buildBoard() {
    this.el.board.innerHTML = '';
    this.tiles = [];
    for (let r = 0; r < BOARD_SIZE; r += 1) {
      for (let c = 0; c < BOARD_SIZE; c += 1) {
        const tile = document.createElement('button');
        tile.className = 'tile';
        tile.dataset.r = String(r);
        tile.dataset.c = String(c);
        tile.setAttribute('aria-label', `row ${r + 1} column ${c + 1}`);
        this.el.board.appendChild(tile);
        this.tiles.push(tile);
      }
    }
  }

  tileAt(r, c) {
    return this.tiles[r * BOARD_SIZE + c];
  }

  /** Redraw everything from the game state. */
  render() {
    const g = this.game;
    this.el.score.textContent = String(g.score);
    this.el.time.textContent = formatTime(g.timeLeft);
    this.el.chain.textContent = `x${g.multiplier}`;
    this.el.chainNote.textContent = g.chainLetter === null
      ? 'first word free'
      : `${g.chainStreak} in a row`;
    this.el.chainLetter.textContent = g.chainLetter === null ? 'ANY LETTER' : g.chainLetter;
    this.el.title.classList.toggle('hidden', g.screen !== 'title');
    this.el.play.classList.toggle('hidden', g.screen !== 'play');
    this.el.end.classList.toggle('hidden', g.screen !== 'end');
    for (let r = 0; r < BOARD_SIZE; r += 1) {
      for (let c = 0; c < BOARD_SIZE; c += 1) {
        const tile = this.tileAt(r, c);
        const letter = g.board[r][c];
        tile.innerHTML = '';
        tile.appendChild(document.createTextNode(letter));
        const pts = document.createElement('span');
        pts.className = 'pts';
        pts.textContent = String(letterPoints(letter));
        tile.appendChild(pts);
        tile.classList.toggle('selected', g.selected.some((s) => s.r === r && s.c === c));
        const last = g.selected[g.selected.length - 1];
        tile.classList.toggle('last', last !== undefined && last.r === r && last.c === c);
      }
    }
    this.el.currentWord.textContent = g.currentWord || '\u00a0';
    this.el.shuffle.textContent = `RESHUFFLE (R) · ${g.reshufflesLeft} left`;
    this.el.shuffle.disabled = g.reshufflesLeft <= 0;
    this.el.message.textContent = g.message;
    this.el.message.className = `message${g.messageKind ? ` ${g.messageKind}` : ''}`;
    this.el.playedList.textContent = g.played.length === 0
      ? '—'
      : g.played.map((p) => `${p.word} (+${p.points})`).join(' · ');
    this.el.status.textContent = `${g.message} Score ${g.score} of ${TARGET_SCORE}. ${formatTime(g.timeLeft)} left.`;
    if (g.screen === 'end') {
      this.el.endTitle.textContent = g.won ? 'YOU WIN!' : 'TIME UP';
      this.el.endLine.textContent = g.message;
      this.el.endScore.textContent = `${g.score} / ${TARGET_SCORE}`;
      this.el.endBest.textContent = g.bestWord === null ? '—' : `${g.bestWord} (+${g.bestWordPoints})`;
      this.el.endChain.textContent = String(g.longestChain);
      this.el.endCount.textContent = String(g.played.length);
    }
  }

  /** Jolt the selected tiles when a word is rejected. */
  shakeSelection() {
    for (const { r, c } of this.game.selected) {
      const tile = this.tileAt(r, c);
      tile.classList.remove('shake');
      void tile.offsetWidth;
      tile.classList.add('shake');
    }
  }
}

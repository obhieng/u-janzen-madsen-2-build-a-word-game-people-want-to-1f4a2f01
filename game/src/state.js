// The rules of Chainword: a 6x6 board, a chain rule, points, a timer, and a target score.
// Pure logic, no DOM here, so the tests can drive it directly.
import { drawLetter, letterPoints, makeRng } from './letters.js';
import { PREFIX_SET, WORD_SET } from './words.js';

export const BOARD_SIZE = 6;
export const ROUND_SECONDS = 120;
export const TARGET_SCORE = 150;
export const MIN_WORD = 3;
export const MAX_CHAIN_MULTIPLIER = 5;
export const LONG_WORD_BONUS = 15;
export const LONG_WORD_MIN = 6;

/** Points a word earns at a chain multiplier, before the word is banked. */
export function wordPoints(word, multiplier) {
  let sum = 0;
  for (const letter of word) sum += letterPoints(letter);
  if (word.length >= LONG_WORD_MIN) sum += LONG_WORD_BONUS;
  return sum * multiplier;
}

/** Is `cell` next to `other` (side or corner), and not the same cell? */
export function isAdjacent(cell, other) {
  const dr = Math.abs(cell.r - other.r);
  const dc = Math.abs(cell.c - other.c);
  return dr <= 1 && dc <= 1 && (dr !== 0 || dc !== 0);
}

export class ChainwordGame {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.reset();
  }

  reset() {
    this.board = [];
    for (let r = 0; r < BOARD_SIZE; r += 1) {
      const row = [];
      for (let c = 0; c < BOARD_SIZE; c += 1) row.push(drawLetter(this.rng));
      this.board.push(row);
    }
    this.screen = 'title';
    this.score = 0;
    this.timeLeft = ROUND_SECONDS;
    this.chainStreak = 0;
    this.longestChain = 0;
    this.chainLetter = null;
    this.selected = [];
    this.played = [];
    this.message = 'Spell a word of 3+ letters. First word can start anywhere.';
    this.messageKind = '';
    this.bestWord = null;
    this.bestWordPoints = 0;
    this.won = false;
    this.reshufflesLeft = 3;
  }

  /** The multiplier the next word earns: x1, then +1 per chained word, capped at x5. */
  get multiplier() {
    return 1 + Math.min(this.chainStreak, MAX_CHAIN_MULTIPLIER - 1);
  }

  /** The word the player has selected so far. */
  get currentWord() {
    return this.selected.map(({ r, c }) => this.board[r][c]).join('');
  }

  /** Can `cell` be added to the current selection? */
  canSelect(cell) {
    if (this.screen !== 'play') return false;
    if (this.selected.some((s) => s.r === cell.r && s.c === cell.c)) return false;
    if (this.selected.length === 0) return true;
    return isAdjacent(cell, this.selected[this.selected.length - 1]);
  }

  select(cell) {
    if (!this.canSelect(cell)) return false;
    this.selected.push(cell);
    return true;
  }

  clearSelection() {
    this.selected = [];
  }

  /** Re-deal every tile (3 per round). The escape hatch when the board spells no word
   * starting with the chain letter: the chain itself survives the reshuffle. */
  reshuffle() {
    if (this.screen !== 'play' || this.reshufflesLeft <= 0) return false;
    this.reshufflesLeft -= 1;
    for (let r = 0; r < BOARD_SIZE; r += 1) {
      for (let c = 0; c < BOARD_SIZE; c += 1) this.board[r][c] = drawLetter(this.rng);
    }
    this.clearSelection();
    this.message = `Board reshuffled (${this.reshufflesLeft} left). Still hunting a word starting with ${this.chainLetter ?? 'any letter'}.`;
    this.messageKind = '';
    return true;
  }

  startRound() {
    this.reset();
    this.screen = 'play';
  }

  /** Check the selected word and, when valid, bank it. Returns a result object. */
  submit() {
    const word = this.currentWord;
    if (this.screen !== 'play') return { ok: false, reason: 'not playing' };
    if (word.length < MIN_WORD) {
      return this.reject(`"${word || '—'}" is too short — words need ${MIN_WORD}+ letters.`);
    }
    if (this.chainLetter !== null && word[0] !== this.chainLetter) {
      this.chainStreak = 0;
      this.clearSelection();
      this.message = `Chain broken! The next word must start with ${this.chainLetter}. Multiplier back to x1.`;
      this.messageKind = 'bad';
      return { ok: false, reason: 'chain' };
    }
    if (!WORD_SET.has(word.toLowerCase())) {
      return this.reject(`"${word}" is not in the word list.`);
    }
    const points = wordPoints(word, this.multiplier);
    this.score += points;
    this.played.push({ word, points });
    if (points > this.bestWordPoints) {
      this.bestWordPoints = points;
      this.bestWord = word;
    }
    this.chainStreak += 1;
    this.longestChain = Math.max(this.longestChain, this.chainStreak);
    this.chainLetter = word[word.length - 1];
    for (const { r, c } of this.selected) this.board[r][c] = drawLetter(this.rng);
    this.clearSelection();
    this.message = `+${points} for ${word}! Next word must start with ${this.chainLetter}.`;
    this.messageKind = 'good';
    return { ok: true, word, points };
  }

  reject(text) {
    this.clearSelection();
    this.message = text;
    this.messageKind = 'bad';
    return { ok: false, reason: 'invalid' };
  }

  /** Advance the clock by `seconds`; at zero the round ends. */
  tick(seconds) {
    if (this.screen !== 'play') return;
    this.timeLeft = Math.max(0, this.timeLeft - seconds);
    if (this.timeLeft === 0) this.endRound();
  }

  endRound() {
    this.screen = 'end';
    this.won = this.score >= TARGET_SCORE;
    this.message = this.won
      ? `You win! ${this.score} points — past the ${TARGET_SCORE} target.`
      : `Time up — ${this.score} of ${TARGET_SCORE} points. Play again to beat it!`;
  }

  /** Every word (as a path of cells) the board currently spells, for the autopilot. */
  findWords() {
    const found = [];
    const seen = new Set();
    const path = [];
    const used = new Set();
    const walk = (r, c, prefix) => {
      const key = `${r},${c}`;
      if (used.has(key)) return;
      const next = prefix + this.board[r][c].toLowerCase();
      if (!PREFIX_SET.has(next)) return;
      used.add(key);
      path.push({ r, c });
      if (next.length >= MIN_WORD && WORD_SET.has(next) &&
        (this.chainLetter === null || next[0] === this.chainLetter.toLowerCase())) {
        if (!seen.has(next)) {
          seen.add(next);
          found.push({ word: next.toUpperCase(), path: [...path] });
        }
      }
      if (next.length < 7) {
        for (let dr = -1; dr <= 1; dr += 1) {
          for (let dc = -1; dc <= 1; dc += 1) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) walk(nr, nc, next);
          }
        }
      }
      path.pop();
      used.delete(key);
    };
    for (let r = 0; r < BOARD_SIZE; r += 1) {
      for (let c = 0; c < BOARD_SIZE; c += 1) walk(r, c, '');
    }
    return found;
  }
}

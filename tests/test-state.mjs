// Tests for Chainword's rules (node, standard library only). Run: node tests/test-state.mjs
import { strict as assert } from 'node:assert';
import { ChainwordGame, wordPoints, isAdjacent, BOARD_SIZE, TARGET_SCORE } from '../game/src/state.js';
import { WORDS, WORD_SET } from '../game/src/words.js';
import { letterPoints } from '../game/src/letters.js';
import { stageShot } from '../game/src/shots.js';

let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log(`ok ${passed} - ${name}`); };

check('letter points: E=1, Q=10, J=8', () => {
  assert.equal(letterPoints('E'), 1);
  assert.equal(letterPoints('Q'), 10);
  assert.equal(letterPoints('J'), 8);
  assert.equal(letterPoints('Z'), 10);
});

check('wordPoints: CAT x1 = 5, multiplier applies, long-word bonus', () => {
  assert.equal(wordPoints('CAT', 1), 5);
  assert.equal(wordPoints('CAT', 3), 15);
  // RAINBOW is 7 letters: R1+A1+I1+N1+B3+O1+W4 = 12, +15 long bonus = 27
  assert.equal(wordPoints('RAINBOW', 1), 27);
});

check('word list: only lowercase a-z, 3-7 letters, unique, 500+ words', () => {
  assert.ok(WORDS.length >= 500, `only ${WORDS.length} words`);
  assert.equal(new Set(WORDS).size, WORDS.length, 'duplicate words');
  for (const w of WORDS) {
    assert.match(w, /^[a-z]{3,7}$/, w);
    assert.ok(WORD_SET.has(w));
  }
});

check('determinism: same seed deals the same board', () => {
  const a = new ChainwordGame(7);
  const b = new ChainwordGame(7);
  assert.deepEqual(a.board, b.board);
  const c = new ChainwordGame(8);
  assert.notDeepEqual(a.board, c.board);
});

check('adjacency: 8 directions, no self, no reuse', () => {
  assert.ok(isAdjacent({ r: 2, c: 2 }, { r: 3, c: 3 }));
  assert.ok(isAdjacent({ r: 2, c: 2 }, { r: 2, c: 3 }));
  assert.ok(!isAdjacent({ r: 2, c: 2 }, { r: 2, c: 2 }));
  assert.ok(!isAdjacent({ r: 2, c: 2 }, { r: 4, c: 2 }));
  const g = new ChainwordGame(7);
  g.startRound();
  assert.ok(g.select({ r: 0, c: 0 }));
  assert.ok(!g.select({ r: 0, c: 0 }), 'same tile twice');
  assert.ok(!g.select({ r: 0, c: 2 }), 'not adjacent');
  assert.ok(g.select({ r: 0, c: 1 }));
});

check('submit: word too short is rejected and clears selection', () => {
  const g = new ChainwordGame(7);
  g.startRound();
  g.select({ r: 0, c: 0 });
  g.select({ r: 0, c: 1 });
  const res = g.submit();
  assert.equal(res.ok, false);
  assert.equal(g.selected.length, 0);
  assert.equal(g.score, 0);
});

check('submit: a real word from findWords banks points and sets the chain letter', () => {
  const g = new ChainwordGame(7);
  g.startRound();
  const found = g.findWords();
  assert.ok(found.length > 0, 'seed 7 board spells nothing');
  const pick = found[0];
  g.selected = pick.path.map((cell) => ({ ...cell }));
  const before = g.score;
  const res = g.submit();
  assert.equal(res.ok, true);
  assert.equal(res.word, pick.word);
  assert.ok(g.score > before);
  assert.equal(g.chainLetter, pick.word[pick.word.length - 1]);
  assert.equal(g.multiplier, 2, 'second word earns x2');
  assert.equal(g.board.length, BOARD_SIZE);
  assert.equal(g.board[0].length, BOARD_SIZE);
});

check('chain rule: a word starting with another letter breaks the chain', () => {
  const g = new ChainwordGame(7);
  g.startRound();
  const first = g.findWords()[0];
  g.selected = first.path.map((cell) => ({ ...cell }));
  g.submit();
  assert.equal(g.chainStreak, 1);
  // Force a valid word that starts with the wrong letter by editing the board.
  g.board[0] = ['C', 'A', 'T', 'X', 'X', 'X'];
  g.board[1] = ['X', 'X', 'X', 'X', 'X', 'X'];
  g.selected = [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }];
  const res = g.submit();
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'chain');
  assert.equal(g.chainStreak, 0);
  assert.equal(g.multiplier, 1);
});

check('chain rule: the next word must start with the chain letter', () => {
  const g = new ChainwordGame(7);
  g.startRound();
  let played = 0;
  for (let i = 0; i < 10 && played < 3; i += 1) {
    const found = g.findWords();
    if (found.length === 0) break;
    g.selected = found[0].path.map((cell) => ({ ...cell }));
    const res = g.submit();
    assert.equal(res.ok, true, `word ${found[0].word} rejected`);
    played += 1;
  }
  assert.ok(played >= 2, 'could not chain 2 words');
  assert.equal(g.chainStreak, played);
});

check('findWords honours the chain letter', () => {
  const g = new ChainwordGame(7);
  g.startRound();
  const first = g.findWords()[0];
  g.selected = first.path.map((cell) => ({ ...cell }));
  g.submit();
  const next = g.findWords();
  assert.ok(next.length > 0);
  for (const w of next) assert.equal(w.word[0], g.chainLetter);
});

check('timer: tick to zero ends the round; 150+ wins', () => {
  const g = new ChainwordGame(7);
  g.startRound();
  g.score = TARGET_SCORE;
  g.tick(120);
  assert.equal(g.screen, 'end');
  assert.equal(g.won, true);
  const h = new ChainwordGame(7);
  h.startRound();
  h.tick(119);
  assert.equal(h.screen, 'play');
  h.tick(1);
  assert.equal(h.screen, 'end');
  assert.equal(h.won, false);
});

check('reshuffle: re-deals the board, keeps the chain, 3 per round', () => {
  const g = new ChainwordGame(7);
  g.startRound();
  const before = g.board.map((row) => [...row]);
  assert.equal(g.reshuffle(), true);
  assert.equal(g.reshufflesLeft, 2);
  assert.notDeepEqual(g.board, before);
  assert.equal(g.reshuffle(), true);
  assert.equal(g.reshuffle(), true);
  assert.equal(g.reshufflesLeft, 0);
  assert.equal(g.reshuffle(), false, 'a 4th reshuffle is refused');
  const h = new ChainwordGame(7);
  h.startRound();
  const first = h.findWords()[0];
  h.selected = first.path.map((cell) => ({ ...cell }));
  h.submit();
  const letter = h.chainLetter;
  h.reshuffle();
  assert.equal(h.chainLetter, letter, 'chain survives the reshuffle');
  assert.equal(h.score > 0, true);
});

check('autopilot end scene: seed 7 reaches the 150 target and wins', () => {
  const g = new ChainwordGame(7);
  const label = stageShot('end', g);
  assert.equal(g.screen, 'end');
  assert.equal(label, 'you win');
  assert.equal(g.won, true);
  assert.ok(g.score >= TARGET_SCORE, `score ${g.score}`);
  assert.ok(g.played.length >= 5);
});

check('autopilot play scene: mid-round with a word half-selected', () => {
  const g = new ChainwordGame(7);
  stageShot('play', g);
  assert.equal(g.screen, 'play');
  assert.ok(g.played.length >= 4);
  assert.ok(g.selected.length >= 1, 'a word is half-selected for the frame');
  assert.ok(g.timeLeft > 0 && g.timeLeft < 120);
});
check('invalid word (not in list) is rejected', () => {
  const g = new ChainwordGame(7);
  g.startRound();
  g.board[0] = ['Z', 'Z', 'Z', 'X', 'X', 'X'];
  g.selected = [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }];
  const res = g.submit();
  assert.equal(res.ok, false);
  assert.equal(g.score, 0);
});

console.log(`\n${passed} tests passed`);

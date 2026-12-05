// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh board with a fixed seed, steered by an autopilot that picks the best word the
// board currently spells (longest first, then most points), so every frame is what a real
// game looks like and the same seed always gives the same frame.
import { TARGET_SCORE } from './state.js';
import { wordPoints } from './state.js';

/** The best word on the board right now, or null when the board spells nothing. */
function bestWord(game) {
  const words = game.findWords();
  if (words.length === 0) return null;
  let best = words[0];
  let bestScore = -1;
  for (const candidate of words) {
    const score = wordPoints(candidate.word, game.multiplier) * 10 + candidate.word.length;
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

/** Play one autopilot word: select its path, submit it. */
function playWord(game, found) {
  game.selected = found.path.map((cell) => ({ ...cell }));
  return game.submit();
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start) and return a
 * short label for the page title.
 */
export function stageShot(name, game) {
  game.reset();
  if (name !== 'play' && name !== 'end') {
    return 'how to play';
  }
  game.startRound();
  // Play up to 120 autopilot words, reshuffling when the board spells nothing for the
  // chain letter; stop early when the end scene has won.
  for (let i = 0; i < 120; i += 1) {
    let found = bestWord(game);
    if (found === null && game.reshuffle()) found = bestWord(game);
    if (found === null) break;
    playWord(game, found);
    if (name === 'end' && game.score >= TARGET_SCORE) break;
    // A mid-game frame: a few words banked, most of the clock left.
    if (name === 'play' && game.played.length >= 4) break;
  }
  if (name === 'play') {
    // Mid-round: leave a word half-selected so the board shows the chain in action.
    let found = bestWord(game);
    if (found === null && game.reshuffle()) found = bestWord(game);
    if (found !== null) {
      game.selected = found.path.slice(0, 2).map((cell) => ({ ...cell }));
      game.message = `Spell a word starting with ${game.chainLetter} — try ${found.word}!`;
      game.messageKind = '';
    }
    game.timeLeft = 74;
    return 'mid-round';
  }
  // End scene: the round is over, won.
  game.timeLeft = 0;
  game.endRound();
  return game.won ? 'you win' : 'time up';
}

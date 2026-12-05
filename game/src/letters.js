// Letter points by rarity, a seeded RNG, and the weighted letter bag the board draws from.
// Points follow the familiar Scrabble shape: common letters pay 1, rare ones pay up to 10.
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** Small deterministic RNG (mulberry32) so a seed always deals the same board. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// English letter frequencies (per 1000 letters of ordinary text), rounded to whole draws.
const LETTER_BAG =
  'AAAAAAAAA' + 'BB' + 'CC' + 'DDDD' + 'EEEEEEEEEEEE' + 'FF' + 'GGG' + 'HH' +
  'IIIIIIIII' + 'J' + 'K' + 'LLLL' + 'MM' + 'NNNNNN' + 'OOOOOOOO' + 'PP' +
  'Q' + 'RRRRRR' + 'SSSSSS' + 'TTTTTT' + 'UUUU' + 'VV' + 'WW' + 'X' + 'YY' + 'Z';

/** Draw one letter from the bag with `rng`. */
export function drawLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

/** Points of one letter, 1 for a letter outside the table. */
export function letterPoints(letter) {
  return LETTER_POINTS[letter] ?? 1;
}

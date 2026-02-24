/**
 * hacker.js — Hacker / mini-game logic for the Cyberpunk 2 interface.
 */

const DIFFICULTIES = ['easy', 'medium', 'hard'];

/**
 * Generate a random hex grid for the hacking mini-game.
 * @param {number} rows
 * @param {number} cols
 * @returns {string[][]}
 */
function generateHexGrid(rows, cols) {
  if (rows <= 0 || cols <= 0) throw new RangeError('rows and cols must be positive');
  const HEX_CHARS = '0123456789ABCDEF';
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () =>
      HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)] +
      HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)]
    )
  );
}

/**
 * Validate a hack sequence against the target pattern.
 * Returns true only when every element of `sequence` matches the
 * corresponding element in `pattern` (pattern can be shorter than sequence).
 * @param {string[]} sequence  Player-selected sequence
 * @param {string[]} pattern   Target pattern to match
 * @returns {boolean}
 */
function validateSequence(sequence, pattern) {
  if (!Array.isArray(sequence) || !Array.isArray(pattern)) return false;
  if (pattern.length === 0) return false;
  return pattern.every((code, i) => sequence[i] === code);
}

/**
 * Calculate the score for completing a hack.
 * @param {string} difficulty  'easy' | 'medium' | 'hard'
 * @param {number} timeLeft    Remaining time in seconds
 * @param {number} mistakes    Number of wrong selections
 * @returns {number}
 */
function calculateScore(difficulty, timeLeft, mistakes) {
  const baseScores = { easy: 100, medium: 250, hard: 500 };
  const base = baseScores[difficulty] ?? 0;
  const timeBonusPerSec = 10;
  const mistakePenalty = 25;
  return Math.max(0, base + timeLeft * timeBonusPerSec - mistakes * mistakePenalty);
}

/**
 * Return a shuffled copy of an array (Fisher-Yates).
 * @template T
 * @param {T[]} arr
 * @returns {T[]}
 */
function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Get the list of supported difficulty levels.
 * @returns {string[]}
 */
function getDifficulties() {
  return [...DIFFICULTIES];
}

module.exports = {
  generateHexGrid,
  validateSequence,
  calculateScore,
  shuffle,
  getDifficulties,
};

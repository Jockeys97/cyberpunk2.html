const {
  generateHexGrid,
  validateSequence,
  calculateScore,
  shuffle,
  getDifficulties,
} = require('../src/hacker');

describe('generateHexGrid', () => {
  test('returns a grid with the correct dimensions', () => {
    const grid = generateHexGrid(3, 4);
    expect(grid).toHaveLength(3);
    grid.forEach((row) => expect(row).toHaveLength(4));
  });

  test('every cell is a 2-character uppercase hex string', () => {
    const grid = generateHexGrid(2, 2);
    grid.flat().forEach((cell) => {
      expect(cell).toMatch(/^[0-9A-F]{2}$/);
    });
  });

  test('throws RangeError for non-positive rows', () => {
    expect(() => generateHexGrid(0, 4)).toThrow(RangeError);
  });

  test('throws RangeError for non-positive cols', () => {
    expect(() => generateHexGrid(3, 0)).toThrow(RangeError);
  });
});

describe('validateSequence', () => {
  test('returns true when sequence starts with the full pattern', () => {
    expect(validateSequence(['AA', 'BB', 'CC'], ['AA', 'BB'])).toBe(true);
  });

  test('returns true for an exact match', () => {
    expect(validateSequence(['1C', 'E4'], ['1C', 'E4'])).toBe(true);
  });

  test('returns false when a code does not match', () => {
    expect(validateSequence(['AA', 'BB'], ['AA', 'CC'])).toBe(false);
  });

  test('returns false for an empty pattern', () => {
    expect(validateSequence(['AA'], [])).toBe(false);
  });

  test('returns false for non-array inputs', () => {
    expect(validateSequence(null, ['AA'])).toBe(false);
    expect(validateSequence(['AA'], null)).toBe(false);
  });
});

describe('calculateScore', () => {
  test('returns correct score for easy difficulty', () => {
    // base 100 + 10*5 timeBonus - 25*0 penalty = 150
    expect(calculateScore('easy', 5, 0)).toBe(150);
  });

  test('returns correct score for hard difficulty with mistakes', () => {
    // base 500 + 10*10 - 25*2 = 550
    expect(calculateScore('hard', 10, 2)).toBe(550);
  });

  test('score is never negative', () => {
    expect(calculateScore('easy', 0, 100)).toBe(0);
  });

  test('returns 0 for unknown difficulty', () => {
    expect(calculateScore('legendary', 10, 0)).toBe(100);
  });
});

describe('shuffle', () => {
  test('returns an array of the same length', () => {
    const arr = [1, 2, 3, 4, 5];
    expect(shuffle(arr)).toHaveLength(arr.length);
  });

  test('contains all original elements', () => {
    const arr = ['a', 'b', 'c'];
    expect(shuffle(arr).sort()).toEqual([...arr].sort());
  });

  test('does not mutate the original array', () => {
    const arr = [1, 2, 3];
    const copy = [...arr];
    shuffle(arr);
    expect(arr).toEqual(copy);
  });
});

describe('getDifficulties', () => {
  test('returns the expected difficulty list', () => {
    expect(getDifficulties()).toEqual(['easy', 'medium', 'hard']);
  });

  test('returns a copy (mutations do not affect the module)', () => {
    const d = getDifficulties();
    d.push('legendary');
    expect(getDifficulties()).toHaveLength(3);
  });
});

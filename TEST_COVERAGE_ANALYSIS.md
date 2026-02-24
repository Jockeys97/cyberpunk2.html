# Test Coverage Analysis — Cyberpunk 2

## 1. Overview

The project has four source modules under `src/`:

| Module | Lines (est.) | Functions | Branches |
|---|---|---|---|
| `src/hacker.js` | ~65 | 5 | ~10 |
| `src/inventory.js` | ~65 | 5 | ~14 |
| `src/network.js` | ~70 | 4 | ~12 |
| `src/ui.js` | ~45 | 4 | ~6 |

Current tests cover **hacker**, **inventory**, **network** broadly and **ui**
partially.  The sections below detail what is covered, what is missing, and what
should be prioritised.

---

## 2. Current Coverage Snapshot

Run with:

```
npm run test:coverage
```

### `src/hacker.js` — Good coverage

| Function | Covered | Notes |
|---|---|---|
| `generateHexGrid` | ✅ | Happy path + two error branches |
| `validateSequence` | ✅ | True/false/empty/non-array cases |
| `calculateScore` | ✅ | Easy, hard, negative-clamp, unknown difficulty |
| `shuffle` | ✅ | Length, contents, no mutation |
| `getDifficulties` | ✅ | Return value + copy isolation |

**Gaps**
- `calculateScore('medium', ...)` is never called; the `medium` branch is
  unreached.
- The `Math.random()` distribution inside `generateHexGrid` is not seeded, so
  we cannot assert specific values; only the shape is tested.  Consider
  injecting a random function for deterministic tests.

---

### `src/inventory.js` — Good coverage

| Function | Covered | Notes |
|---|---|---|
| `createInventory` | ✅ | Default capacity, positive, non-positive errors |
| `addItem` | ✅ | New item, stack, falsy id, zero qty, overflow |
| `removeItem` | ✅ | Partial, full removal, missing item, over-qty |
| `totalItems` | ✅ | Empty, multi-stack |
| `mergeInventories` | ✅ | New items, stacking |

**Gaps**
- `mergeInventories` capacity overflow path is **not tested**.  If the
  destination is full and the source introduces a new item type, it should
  throw.
- `addItem` with `null` itemId (vs. empty string) is not tested.
- There is no test for concurrent or repeated `mergeInventories` calls.

---

### `src/network.js` — Good coverage

| Function | Covered | Notes |
|---|---|---|
| `buildGraph` | ✅ | Non-empty and empty edge list |
| `shortestPath` | ✅ | Self, shortest path chosen, no path, unknown node |
| `reachableNodes` | ✅ | Connected component, disjoint graph |
| `hasCycle` | ✅ | Linear, triangle, empty, single node |

**Gaps**
- `shortestPath` with a **disconnected source node** (node exists in graph but
  has no path to `end`) is only partially tested.
- `hasCycle` with a **forest** (multiple disconnected trees) is not verified.
- `reachableNodes` with a **node absent from the graph** (`graph.get(start)`
  returns undefined) — the `?? []` fallback is exercised but the start node
  itself is not in `graph`, which yields `{start}` without entering the loop;
  this edge case needs a dedicated test.

---

### `src/ui.js` — Partial coverage

| Function | Covered | Notes |
|---|---|---|
| `escapeHtml` | ✅ | All five special characters + coercion |
| `formatTimestamp` | ✅ | Shape verified; timezone-safe |
| `triggerGlitch` | ❌ | Requires DOM |
| `renderNewsFeed` | ❌ | Requires DOM |

**Gaps — highest priority for this module**

`triggerGlitch` and `renderNewsFeed` are completely untested because they
manipulate the DOM directly.  This is the single largest coverage gap in the
project.

---

## 3. Proposed Improvements (Priority Order)

### P1 — Add DOM tests with jsdom

**Impact: covers ~50% of `ui.js` currently at 0%**

Switch the Jest `testEnvironment` to `jsdom` (or add a per-file override) and
write tests for:

- `triggerGlitch`:
  - Adds `'glitch'` class immediately.
  - Removes `'glitch'` class after the configured duration (use
    `jest.useFakeTimers()`).
  - Does not throw when called with `null`.

- `renderNewsFeed`:
  - Correct number of `<article>` elements is created.
  - Titles and bodies are HTML-escaped (prevent XSS regression).
  - Throws when `container` is `null` or `undefined`.
  - Clears previous content before re-rendering.

```js
// Example skeleton
/**
 * @jest-environment jsdom
 */
const { triggerGlitch, renderNewsFeed } = require('../src/ui');

test('triggerGlitch adds then removes the glitch class', () => {
  jest.useFakeTimers();
  const el = document.createElement('div');
  triggerGlitch(el, 200);
  expect(el.classList.contains('glitch')).toBe(true);
  jest.advanceTimersByTime(200);
  expect(el.classList.contains('glitch')).toBe(false);
  jest.useRealTimers();
});
```

---

### P2 — Inject randomness in `hacker.js` for deterministic grid tests

**Impact: enables asserting exact cell values; eliminates non-determinism**

Refactor `generateHexGrid` to accept an optional `randFn` parameter:

```js
function generateHexGrid(rows, cols, randFn = Math.random) { … }
```

Then add tests like:

```js
test('uses the provided random function', () => {
  const seq = [0, 0.9375, 0, 0.9375]; // yields "00", "FF", "00", "FF"
  let i = 0;
  const mock = () => seq[i++ % seq.length];
  expect(generateHexGrid(1, 2, mock)).toEqual([['00', 'FF']]);
});
```

---

### P3 — Cover missing branches in `hacker.calculateScore`

**Impact: reaches the `medium` base-score branch**

```js
test('returns correct score for medium difficulty', () => {
  // base 250 + 10*0 - 25*1 = 225
  expect(calculateScore('medium', 0, 1)).toBe(225);
});
```

---

### P4 — Cover `mergeInventories` capacity overflow

**Impact: verifies error propagation through `addItem`**

```js
test('throws when merging exceeds destination capacity', () => {
  const dest = createInventory(1);
  addItem(dest, 'existing', 1);
  const src = createInventory(5);
  addItem(src, 'new_item', 1);
  expect(() => mergeInventories(dest, src)).toThrow(/full/i);
});
```

---

### P5 — Integration / end-to-end tests

The project currently has **no integration tests**.  Recommended additions:

1. **Hacking session flow**: create a grid → present a target pattern →
   simulate player selections → validate sequence → calculate and assert the
   final score.
2. **Inventory trade flow**: two inventories representing player and vendor;
   transfer items, assert both inventories update correctly.
3. **Network infiltration path**: build a multi-hop graph → find shortest
   path → assert reachability of the target node.

---

### P6 — Property-based / fuzz testing

For the graph and sequence algorithms, consider adding property-based tests
using a library such as `fast-check`:

- `shuffle` always produces a permutation.
- `validateSequence` is never true when sequence length < pattern length.
- `shortestPath` length is always ≤ the number of nodes in the graph.

---

## 4. Coverage Targets

| Module | Current (est.) | Target |
|---|---|---|
| `src/hacker.js` | ~88 % lines | 95 % |
| `src/inventory.js` | ~90 % lines | 95 % |
| `src/network.js` | ~85 % lines | 95 % |
| `src/ui.js` | ~50 % lines | 90 % |
| **Overall** | **~78 %** | **95 %** |

The configured global threshold in `package.json` is currently **70 %**.
Once P1–P4 are implemented the threshold should be raised to **90 %** to
enforce the improved standard.

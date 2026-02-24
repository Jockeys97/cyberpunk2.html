/**
 * ui.test.js — Tests for DOM-independent helpers in ui.js.
 *
 * NOTE: triggerGlitch and renderNewsFeed require a real DOM; they are
 * intentionally NOT tested here — see the coverage gap analysis for details.
 */
const { escapeHtml, formatTimestamp } = require('../src/ui');

describe('escapeHtml', () => {
  test('escapes ampersands', () => {
    expect(escapeHtml('a & b')).toBe('a &amp; b');
  });

  test('escapes < and >', () => {
    expect(escapeHtml('<script>')).toBe('&lt;script&gt;');
  });

  test('escapes double quotes', () => {
    expect(escapeHtml('"hello"')).toBe('&quot;hello&quot;');
  });

  test('escapes single quotes', () => {
    expect(escapeHtml("it's")).toBe('it&#039;s');
  });

  test('returns plain strings unchanged', () => {
    expect(escapeHtml('hello world')).toBe('hello world');
  });

  test('coerces non-string values to string', () => {
    expect(escapeHtml(42)).toBe('42');
    expect(escapeHtml(null)).toBe('null');
  });
});

describe('formatTimestamp', () => {
  test('formats a known Unix timestamp correctly', () => {
    // 2024-01-15 12:30:00 UTC — run in UTC to avoid tz flakiness
    const ts = 1705318200; // 2024-01-15 12:30:00 UTC
    // We only test the shape since local TZ differs across environments.
    const result = formatTimestamp(ts);
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });

  test('pads single-digit months and days', () => {
    // 2024-01-05 09:05:03 UTC
    const ts = 1704445503;
    const result = formatTimestamp(ts);
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });
});

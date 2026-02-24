/**
 * ui.js — DOM manipulation helpers for the Cyberpunk 2 interface.
 */

/**
 * Apply a glitch animation class to a given element for `duration` ms.
 * @param {HTMLElement} el
 * @param {number} duration
 */
function triggerGlitch(el, duration = 300) {
  if (!el) return;
  el.classList.add('glitch');
  setTimeout(() => el.classList.remove('glitch'), duration);
}

/**
 * Render a list of news items into a container element.
 * @param {HTMLElement} container
 * @param {Array<{title: string, body: string}>} items
 */
function renderNewsFeed(container, items) {
  if (!container) throw new Error('container is required');
  container.innerHTML = '';
  items.forEach(({ title, body }) => {
    const article = document.createElement('article');
    article.innerHTML = `<h3>${escapeHtml(title)}</h3><p>${escapeHtml(body)}</p>`;
    container.appendChild(article);
  });
}

/**
 * Escape HTML special characters to prevent XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Format a Unix timestamp into a human-readable string.
 * @param {number} ts  Unix timestamp (seconds)
 * @returns {string}
 */
function formatTimestamp(ts) {
  const d = new Date(ts * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
         `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

module.exports = { triggerGlitch, renderNewsFeed, escapeHtml, formatTimestamp };

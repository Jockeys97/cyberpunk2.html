/**
 * inventory.js — Player inventory management for the Cyberpunk 2 interface.
 */

/**
 * Create a new empty inventory.
 * @param {number} capacity  Maximum number of distinct item stacks
 * @returns {{ items: Map<string, number>, capacity: number }}
 */
function createInventory(capacity = 20) {
  if (capacity <= 0) throw new RangeError('capacity must be positive');
  return { items: new Map(), capacity };
}

/**
 * Add `qty` of `itemId` to the inventory.
 * Throws if the inventory is already at capacity and `itemId` is new.
 * @param {{ items: Map<string, number>, capacity: number }} inv
 * @param {string} itemId
 * @param {number} qty
 */
function addItem(inv, itemId, qty = 1) {
  if (!itemId) throw new TypeError('itemId is required');
  if (qty <= 0) throw new RangeError('qty must be positive');
  if (!inv.items.has(itemId) && inv.items.size >= inv.capacity) {
    throw new Error(`Inventory full (capacity: ${inv.capacity})`);
  }
  inv.items.set(itemId, (inv.items.get(itemId) ?? 0) + qty);
}

/**
 * Remove `qty` of `itemId` from the inventory.
 * Returns false if the item is not present or qty exceeds stock.
 * @param {{ items: Map<string, number> }} inv
 * @param {string} itemId
 * @param {number} qty
 * @returns {boolean}
 */
function removeItem(inv, itemId, qty = 1) {
  const current = inv.items.get(itemId) ?? 0;
  if (current < qty) return false;
  const next = current - qty;
  if (next === 0) {
    inv.items.delete(itemId);
  } else {
    inv.items.set(itemId, next);
  }
  return true;
}

/**
 * Return the total number of individual items across all stacks.
 * @param {{ items: Map<string, number> }} inv
 * @returns {number}
 */
function totalItems(inv) {
  let total = 0;
  for (const qty of inv.items.values()) total += qty;
  return total;
}

/**
 * Merge all items from `source` into `dest`.
 * Throws on capacity overflow.
 * @param {{ items: Map<string, number>, capacity: number }} dest
 * @param {{ items: Map<string, number> }} source
 */
function mergeInventories(dest, source) {
  for (const [itemId, qty] of source.items) {
    addItem(dest, itemId, qty);
  }
}

module.exports = { createInventory, addItem, removeItem, totalItems, mergeInventories };

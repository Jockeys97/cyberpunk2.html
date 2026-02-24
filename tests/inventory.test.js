const {
  createInventory,
  addItem,
  removeItem,
  totalItems,
  mergeInventories,
} = require('../src/inventory');

describe('createInventory', () => {
  test('creates an empty inventory with the given capacity', () => {
    const inv = createInventory(10);
    expect(inv.capacity).toBe(10);
    expect(inv.items.size).toBe(0);
  });

  test('defaults to capacity 20', () => {
    const inv = createInventory();
    expect(inv.capacity).toBe(20);
  });

  test('throws RangeError for non-positive capacity', () => {
    expect(() => createInventory(0)).toThrow(RangeError);
    expect(() => createInventory(-1)).toThrow(RangeError);
  });
});

describe('addItem', () => {
  test('adds a new item', () => {
    const inv = createInventory(5);
    addItem(inv, 'katana', 1);
    expect(inv.items.get('katana')).toBe(1);
  });

  test('stacks quantities for existing items', () => {
    const inv = createInventory(5);
    addItem(inv, 'ammo', 10);
    addItem(inv, 'ammo', 5);
    expect(inv.items.get('ammo')).toBe(15);
  });

  test('throws TypeError when itemId is falsy', () => {
    const inv = createInventory(5);
    expect(() => addItem(inv, '', 1)).toThrow(TypeError);
  });

  test('throws RangeError for qty <= 0', () => {
    const inv = createInventory(5);
    expect(() => addItem(inv, 'chip', 0)).toThrow(RangeError);
  });

  test('throws when capacity is exceeded by a new item', () => {
    const inv = createInventory(1);
    addItem(inv, 'item_a', 1);
    expect(() => addItem(inv, 'item_b', 1)).toThrow(/full/i);
  });
});

describe('removeItem', () => {
  test('removes partial quantity', () => {
    const inv = createInventory(5);
    addItem(inv, 'ammo', 10);
    const result = removeItem(inv, 'ammo', 4);
    expect(result).toBe(true);
    expect(inv.items.get('ammo')).toBe(6);
  });

  test('removes the item entirely when qty equals stock', () => {
    const inv = createInventory(5);
    addItem(inv, 'chip', 2);
    removeItem(inv, 'chip', 2);
    expect(inv.items.has('chip')).toBe(false);
  });

  test('returns false when item is not in inventory', () => {
    const inv = createInventory(5);
    expect(removeItem(inv, 'ghost_item')).toBe(false);
  });

  test('returns false when qty exceeds stock', () => {
    const inv = createInventory(5);
    addItem(inv, 'medkit', 1);
    expect(removeItem(inv, 'medkit', 5)).toBe(false);
  });
});

describe('totalItems', () => {
  test('returns 0 for empty inventory', () => {
    expect(totalItems(createInventory())).toBe(0);
  });

  test('sums quantities across all stacks', () => {
    const inv = createInventory(5);
    addItem(inv, 'a', 3);
    addItem(inv, 'b', 7);
    expect(totalItems(inv)).toBe(10);
  });
});

describe('mergeInventories', () => {
  test('merges items from source into dest', () => {
    const dest = createInventory(10);
    const src = createInventory(10);
    addItem(src, 'implant', 2);
    mergeInventories(dest, src);
    expect(dest.items.get('implant')).toBe(2);
  });

  test('stacks items that exist in both inventories', () => {
    const dest = createInventory(10);
    const src = createInventory(10);
    addItem(dest, 'chip', 3);
    addItem(src, 'chip', 4);
    mergeInventories(dest, src);
    expect(dest.items.get('chip')).toBe(7);
  });
});

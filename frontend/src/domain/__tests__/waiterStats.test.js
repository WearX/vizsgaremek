import { describe, it, expect } from 'vitest';
import {
  filterWaiterOrders,
  computeWaiterStats,
  getBillableOrdersForTable,
  addItemToCartState,
  ACTIVE_ORDER_STATUSES,
  OCCUPIED_TABLE_STATUSES,
} from '../waiterStats';

describe('waiterStats.filterWaiterOrders', () => {
  const user = 42;

  it('nem tombre ures listat ad', () => {
    expect(filterWaiterOrders(null, user)).toEqual([]);
    expect(filterWaiterOrders(undefined, user)).toEqual([]);
  });

  it('a waiter_id alapjan szur', () => {
    const orders = [
      { id: 1, waiter_id: 42 },
      { id: 2, waiter_id: 7 },
    ];
    expect(filterWaiterOrders(orders, 42)).toEqual([{ id: 1, waiter_id: 42 }]);
  });

  it('az employee_id mezore is illeszkedik', () => {
    const orders = [
      { id: 1, employee_id: 42 },
      { id: 2, waiter_id: 7 },
    ];
    expect(filterWaiterOrders(orders, 42)).toHaveLength(1);
  });
});

describe('waiterStats.computeWaiterStats', () => {
  it('ures bemenetre mindent 0-ra allit', () => {
    expect(computeWaiterStats([], [])).toEqual({
      totalTables: 0, occupiedTables: 0, freeTables: 0,
      activeOrders: 0, preparingOrders: 0, readyOrders: 0,
    });
  });

  it('null/undefined bemenetet biztonsagosan kezel', () => {
    const stats = computeWaiterStats(null, undefined);
    expect(stats.totalTables).toBe(0);
  });

  it('csak a "table" tipusu elemek szamitanak asztalnak', () => {
    const tables = [
      { id: 1, type: 'table', status: 'available' },
      { id: 2, type: 'wall',  status: 'available' }, // nem asztal
      { id: 3, type: 'table', status: 'occupied' },
      { id: 4, type: 'table', status: 'reserved' },
    ];
    const stats = computeWaiterStats(tables, []);
    expect(stats.totalTables).toBe(3);
    expect(stats.freeTables).toBe(1);
    expect(stats.occupiedTables).toBe(2);
  });

  it('aktiv, preparing es ready rendelest kulon szamol', () => {
    const orders = [
      { status: 'pending' },
      { status: 'preparing' },
      { status: 'preparing' },
      { status: 'ready' },
      { status: 'served' },
      { status: 'cancelled' },
    ];
    const stats = computeWaiterStats([], orders);
    expect(stats.activeOrders).toBe(4);       // pending + 2 preparing + 1 ready
    expect(stats.preparingOrders).toBe(2);
    expect(stats.readyOrders).toBe(1);
  });

  it('ACTIVE_ORDER_STATUSES es OCCUPIED_TABLE_STATUSES helyes', () => {
    expect(ACTIVE_ORDER_STATUSES).toEqual(['pending', 'preparing', 'ready']);
    expect(OCCUPIED_TABLE_STATUSES).toEqual(['occupied', 'reserved']);
  });
});

describe('waiterStats.getBillableOrdersForTable', () => {
  const table = { id: 5, table_number: 3 };
  const orders = [
    { id: 1, table_id: 5, status: 'ready' },
    { id: 2, table_id: 5, status: 'served' },
    { id: 3, table_id: 5, status: 'pending' },  // nem szamlazhato
    { id: 4, table_number: 3, status: 'ready' }, // table_number egyezes
    { id: 5, table_id: 6, status: 'ready' },    // mas asztal
  ];

  it('table=null eseten ures listat ad', () => {
    expect(getBillableOrdersForTable(orders, null)).toEqual([]);
  });

  it('nem tomb rendelesre ures listat ad', () => {
    expect(getBillableOrdersForTable(null, table)).toEqual([]);
  });

  it('csak a ready/served statuszu rendeleseket adja az adott asztalrol', () => {
    const result = getBillableOrdersForTable(orders, table);
    expect(result.map(o => o.id).sort()).toEqual([1, 2, 4]);
  });
});

describe('waiterStats.addItemToCartState', () => {
  const menuItem = { id: 10, name: 'Pizza', price: 2000 };

  it('ures kosarra uj elemet rak be', () => {
    const result = addItemToCartState([], menuItem, 99);
    expect(result).toEqual([{
      menu_item_id: 10, cart_item_id: 99, name: 'Pizza', quantity: 1, unit_price: 2000,
    }]);
  });

  it('nem tomb bemenetre ures tombbel ter vissza', () => {
    expect(addItemToCartState(null, menuItem, 1)).toEqual([]);
  });

  it('ha mar benne van, csak a quantity-t noveli', () => {
    const cart = [{ menu_item_id: 10, name: 'Pizza', quantity: 2, unit_price: 2000 }];
    const result = addItemToCartState(cart, menuItem, 99);
    expect(result[0].quantity).toBe(3);
    // ne mutassa a bemenetet
    expect(cart[0].quantity).toBe(2);
  });

  it('csak az egyezo menu_item_id quantity-jet noveli, a tobbit valtozatlanul hagyja', () => {
    const cart = [
      { menu_item_id: 10, name: 'Pizza', quantity: 2, unit_price: 2000 },
      { menu_item_id: 20, name: 'Sor', quantity: 1, unit_price: 800 },
    ];
    const result = addItemToCartState(cart, menuItem, 99);
    expect(result[0].quantity).toBe(3);
    expect(result[1]).toEqual(cart[1]);
  });
});

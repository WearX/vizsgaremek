const mockPoolQuery = jest.fn();
const mockConnQuery = jest.fn();
const mockBeginTx = jest.fn(() => Promise.resolve());
const mockCommit = jest.fn(() => Promise.resolve());
const mockRollback = jest.fn(() => Promise.resolve());
const mockRelease = jest.fn();
const mockGetConnection = jest.fn(() =>
  Promise.resolve({
    query: mockConnQuery,
    beginTransaction: mockBeginTx,
    commit: mockCommit,
    rollback: mockRollback,
    release: mockRelease,
  })
);

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: (...args: any[]) => mockGetConnection(...args),
  },
}));

import * as orderService from '../../src/services/orderService';

describe('orderService', () => {
  beforeEach(() => {
    mockPoolQuery.mockReset();
    mockConnQuery.mockReset();
    mockCommit.mockClear();
    mockRollback.mockClear();
  });

  it('isValidStatus: igaz/hamis helyesen', () => {
    expect(orderService.isValidStatus('ready')).toBe(true);
    expect(orderService.isValidStatus('foo')).toBe(false);
  });

  it('createOrderFromCart: cart_id nelkul 400', async () => {
    await expect(orderService.createOrderFromCart(0 as any))
      .rejects.toMatchObject({ status: 400 });
  });

  it('createOrderFromCart: ha nincs kosar, 404', async () => {
    mockConnQuery.mockResolvedValueOnce([[], []]);
    await expect(orderService.createOrderFromCart(10)).rejects.toMatchObject({ status: 404 });
  });

  it('createOrderFromCart: ures kosar -> 400 es rollback', async () => {
    mockConnQuery.mockResolvedValueOnce([[{ table_id: 1, waiter_id: 2 }], []]);
    mockConnQuery.mockResolvedValueOnce([{ insertId: 100 }, []]);
    mockConnQuery.mockResolvedValueOnce([[], []]);

    await expect(orderService.createOrderFromCart(10)).rejects.toMatchObject({ status: 400 });
    expect(mockRollback).toHaveBeenCalled();
  });

  it('createOrderFromCart: atmasolja a teteleket es uriti a kosarat', async () => {
    mockConnQuery.mockResolvedValueOnce([[{ table_id: 7, waiter_id: 3 }], []]);
    mockConnQuery.mockResolvedValueOnce([{ insertId: 200 }, []]);
    mockConnQuery.mockResolvedValueOnce([
      [
        { menu_item_id: 1, quantity: 2, note: '', unit_price: 500 },
        { menu_item_id: 2, quantity: 1, note: '', unit_price: 800 },
      ], [],
    ]);
    mockConnQuery.mockResolvedValue([{ affectedRows: 1 }, []]);

    const result = await orderService.createOrderFromCart(10);
    expect(result.orderId).toBe(200);

    const queries = mockConnQuery.mock.calls.map((c: any) => c[0]);
    expect(queries.filter((q: string) => q.startsWith('INSERT INTO ORDER_ITEM'))).toHaveLength(2);
    expect(queries.filter((q: string) => q.startsWith('DELETE'))).toHaveLength(2);
  });

  it('listOrders: ures tomb ha nincs rendeles', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    await expect(orderService.listOrders()).resolves.toEqual([]);
  });

  it('listOrders: csoportositja a teteleket es szamol total_amount-ot', async () => {
    mockPoolQuery.mockResolvedValueOnce([
      [
        { id: 1, table_id: 5, waiter_id: 2, status: 'ready', ordered_at: null, completed_at: null, table_number: 5, waiter_name: 'Anna' },
        { id: 2, table_id: 6, waiter_id: 3, status: 'pending', ordered_at: null, completed_at: null, table_number: 6, waiter_name: null },
      ], [],
    ]);
    mockPoolQuery.mockResolvedValueOnce([
      [
        { id: 11, order_id: 1, menu_item_id: 1, quantity: 2, unit_price: 500, status: 'ready', note: '', item_name: 'Pizza' },
        { id: 13, order_id: 2, menu_item_id: 1, quantity: 3, unit_price: 500, status: 'pending', note: '', item_name: 'Pizza' },
      ], [],
    ]);

    const result = await orderService.listOrders('ready');
    expect(result[0].total_amount).toBe(1000);
    expect(result[1].total_amount).toBe(1500);
    expect(result[1].waiter_name).toBeNull();
  });

  it('updateOrderStatus: ervenytelen statusznal 400', async () => {
    await expect(orderService.updateOrderStatus(1, 'invalid'))
      .rejects.toMatchObject({ status: 400 });
  });

  it('updateOrderStatus: 404 ha nincs rendeles', async () => {
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(orderService.updateOrderStatus(1, 'ready'))
      .rejects.toMatchObject({ status: 404 });
  });

  it('updateOrderStatus: served-nel completed_at is beallitodik', async () => {
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

    await orderService.updateOrderStatus(5, 'served');
    const queries = mockConnQuery.mock.calls.map((c: any) => c[0]);
    expect(queries.some((q: string) => q.includes('completed_at = NOW()'))).toBe(true);
  });

  it('updateOrderItemStatus: 404 ha nincs tetel', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(orderService.updateOrderItemStatus(1, 1, 'ready'))
      .rejects.toMatchObject({ status: 404 });
  });
});

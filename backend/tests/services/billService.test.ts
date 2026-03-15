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

import * as billService from '../../src/services/billService';

describe('billService', () => {
  beforeEach(() => {
    mockPoolQuery.mockReset();
    mockConnQuery.mockReset();
    mockCommit.mockClear();
    mockRollback.mockClear();
    mockRelease.mockClear();
  });

  it('calculateTotal: mennyiseg * egysegar osszegzes', () => {
    expect(billService.calculateTotal([
      { quantity: 2, unit_price: 500 },
      { quantity: 3, unit_price: 800 },
    ])).toBe(2 * 500 + 3 * 800);
  });

  it('generateBillNumber: Platera prefixet es timestampet ad', () => {
    expect(billService.generateBillNumber()).toMatch(/^Platera-\d+-[a-z0-9]{1,6}$/);
  });

  it('createBillForTable: nincs tetel -> 400 es rollback', async () => {
    mockConnQuery.mockResolvedValueOnce([[], []]);
    await expect(billService.createBillForTable(1, 1, 'cash'))
      .rejects.toMatchObject({ status: 400 });
    expect(mockRollback).toHaveBeenCalled();
  });

  it('createBillForTable: szamlat hoz letre es de-dupolt order id-kkel zar', async () => {
    const items = [
      { menu_item_id: 1, item_name: 'Pizza', quantity: 2, unit_price: 2000, order_id: 11 },
      { menu_item_id: 2, item_name: 'Sor',   quantity: 1, unit_price: 800,  order_id: 12 },
    ];
    mockConnQuery.mockResolvedValueOnce([items, []]);
    mockConnQuery.mockResolvedValueOnce([{ insertId: 501 }, []]);
    mockConnQuery.mockResolvedValue([{ affectedRows: 1 }, []]);

    const result = await billService.createBillForTable(5, 9, 'card');
    expect(result.billId).toBe(501);
    expect(result.totalAmount).toBe(2 * 2000 + 1 * 800);

    const lastCall = mockConnQuery.mock.calls[mockConnQuery.mock.calls.length - 1];
    expect((lastCall[1][0] as number[]).sort()).toEqual([11, 12]);
    expect(mockCommit).toHaveBeenCalled();
  });

  it('payBill: ismeretlen szamla -> 404', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(billService.payBill(1)).rejects.toMatchObject({ status: 404 });
  });

  it('payBill: sikeres', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);
    await expect(billService.payBill(1)).resolves.toBeUndefined();
  });

  it('getBillWithItems: 404 ha nincs', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    await expect(billService.getBillWithItems(9)).rejects.toMatchObject({ status: 404 });
  });

  it('splitBill: mar kifizetett szamla -> 400', async () => {
    mockConnQuery.mockResolvedValueOnce([[{ id: 1, status: 'paid' }], []]);
    await expect(
      billService.splitBill(1, [{ items: [{ name: 'x', quantity: 1, price: 100, total: 100 }] }])
    ).rejects.toMatchObject({ status: 400 });
    expect(mockRollback).toHaveBeenCalled();
  });

  it('splitBill: reszszamlakat a tetelek totaljaval hoz letre', async () => {
    mockConnQuery.mockResolvedValueOnce([[{ id: 1, status: 'unpaid' }], []]);
    mockConnQuery.mockResolvedValueOnce([{ insertId: 100 }, []]);
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);
    mockConnQuery.mockResolvedValueOnce([{ insertId: 101 }, []]);
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

    const result = await billService.splitBill(1, [
      { items: [{ name: 'Pizza', quantity: 1, price: 2000, total: 2000 }] },
      { items: [{ name: 'Sor',   quantity: 2, price: 800,  total: 1600 }] },
    ]);

    expect(result).toEqual([
      { id: 100, part: 1, total: 2000 },
      { id: 101, part: 2, total: 1600 },
    ]);
  });

  it('paySplitBill: ha vannak meg fizetetlenek, nem zarja le a fo szamlat', async () => {
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);
    mockConnQuery.mockResolvedValueOnce([[{ original_bill_id: 5 }], []]);
    mockConnQuery.mockResolvedValueOnce([[{ count: 2 }], []]);

    const result = await billService.paySplitBill(10, 'card');
    expect(result.allPaid).toBe(false);
  });

  it('paySplitBill: ha minden ki van fizetve, lezarja a fo szamlat', async () => {
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);
    mockConnQuery.mockResolvedValueOnce([[{ original_bill_id: 5 }], []]);
    mockConnQuery.mockResolvedValueOnce([[{ count: 0 }], []]);
    mockConnQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

    const result = await billService.paySplitBill(10, 'cash');
    expect(result.allPaid).toBe(true);
    expect(mockConnQuery.mock.calls[3][0]).toContain('UPDATE BILL SET status = "paid"');
  });
});

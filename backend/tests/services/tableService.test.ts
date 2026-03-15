const mockPoolQuery = jest.fn();

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: jest.fn(),
  },
}));

import * as tableService from '../../src/services/tableService';

describe('tableService', () => {
  beforeEach(() => mockPoolQuery.mockReset());

  it('isValidTableStatus: valid es ervenytelen', () => {
    expect(tableService.isValidTableStatus('occupied')).toBe(true);
    expect(tableService.isValidTableStatus('foo')).toBe(false);
  });

  it('getTableById: 404 ha nincs', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    await expect(tableService.getTableById(1)).rejects.toMatchObject({ status: 404 });
  });

  it('updateTableStatus: ures status 400', async () => {
    await expect(tableService.updateTableStatus(1, ''))
      .rejects.toMatchObject({ status: 400 });
  });

  it('updateTableStatus: ervenytelen status 400', async () => {
    await expect(tableService.updateTableStatus(1, 'foo'))
      .rejects.toMatchObject({ status: 400 });
  });

  it('createTable: 400 ha hianyzik szam vagy kapacitas', async () => {
    await expect(tableService.createTable({ table_number: 0, capacity: 4 }))
      .rejects.toMatchObject({ status: 400 });
  });

  it('createTable: 400 ha a szam mar foglalt', async () => {
    mockPoolQuery.mockResolvedValueOnce([[{ id: 1 }], []]);
    await expect(tableService.createTable({ table_number: 5, capacity: 4 }))
      .rejects.toMatchObject({ status: 400 });
  });

  it('createTable: alapertekekkel hoz letre', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    mockPoolQuery.mockResolvedValueOnce([{ insertId: 99 }, []]);

    const result = await tableService.createTable({ table_number: 5, capacity: 4 });
    expect(result).toEqual({
      id: 99, table_number: 5, capacity: 4, status: 'available',
      x_pos: 0, y_pos: 0, width: 60, height: 60, type: 'table',
    });
  });

  it('updateTablePosition: NaN-t es hianyzo mezot a regi ertekre cserel', async () => {
    const current = { id: 5, x_pos: 1, y_pos: 2, width: 3, height: 4, table_number: 8, capacity: 6 };
    mockPoolQuery.mockResolvedValueOnce([[current], []]);
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

    const result = await tableService.updateTablePosition(5, {
      x_pos: 'abc' as any, y_pos: 20,
    });
    expect(result.x_pos).toBe(1);  // NaN -> regi
    expect(result.y_pos).toBe(20); // uj
    expect(result.width).toBe(3);  // hianyzo -> regi
  });

  it('deleteTable: 404 ha nincs', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(tableService.deleteTable(5)).rejects.toMatchObject({ status: 404 });
  });
});

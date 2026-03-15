const mockPoolQuery = jest.fn();

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: jest.fn(),
  },
}));

import * as menuService from '../../src/services/menuService';

describe('menuService', () => {
  beforeEach(() => mockPoolQuery.mockReset());

  it('getMenuItemById: 404 ha nincs', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    await expect(menuService.getMenuItemById(99)).rejects.toMatchObject({ status: 404 });
  });

  it('createMenuItem: ha available hianyzik, alapertek true', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ insertId: 10 }, []]);
    const result = await menuService.createMenuItem({
      category_id: 1, name: 'Uj', price: 1000,
    });
    expect(result.available).toBe(true);
  });

  it('createMenuItem: megadott available-t megtartja', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ insertId: 11 }, []]);
    const result = await menuService.createMenuItem({
      category_id: 1, name: 'Uj', price: 1000, available: false,
    });
    expect(result.available).toBe(false);
  });

  it('updateMenuItem: 404 ha nem talalja', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(
      menuService.updateMenuItem(99, { category_id: 1, name: 'n', price: 10 })
    ).rejects.toMatchObject({ status: 404 });
  });

  it('deleteMenuItem: 404 ha nincs', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(menuService.deleteMenuItem(99)).rejects.toMatchObject({ status: 404 });
  });
});

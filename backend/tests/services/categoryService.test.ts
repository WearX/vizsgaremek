const mockPoolQuery = jest.fn();

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: jest.fn(),
  },
}));

import * as categoryService from '../../src/services/categoryService';

describe('categoryService', () => {
  beforeEach(() => mockPoolQuery.mockReset());

  it('listCategories visszaadja a sorokat', async () => {
    mockPoolQuery.mockResolvedValueOnce([[{ id: 1, name: 'Pizza' }], []]);
    await expect(categoryService.listCategories()).resolves.toEqual([{ id: 1, name: 'Pizza' }]);
  });

  it('createCategory az uj id-vel ter vissza', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ insertId: 42 }, []]);
    const result = await categoryService.createCategory('Italok', null);
    expect(result.id).toBe(42);
  });

  it('updateCategory 404 ha nem talalja', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(categoryService.updateCategory(99, 'a', 'b')).rejects.toMatchObject({ status: 404 });
  });

  it('deleteCategory 404 ha nem talalja', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(categoryService.deleteCategory(5)).rejects.toMatchObject({ status: 404 });
  });
});

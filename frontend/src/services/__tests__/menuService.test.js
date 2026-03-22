import { vi } from 'vitest';

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));

vi.mock('../api', () => ({ default: mockApi }));

import {
  getAllMenu,
  getMenuById,
  getMenuByCategory,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../menuService';

describe('menuService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllMenu', () => {
    it('should call api.get with "/menu" and return response.data', async () => {
      const expectedData = [{ id: 1, name: 'Pizza' }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getAllMenu();

      expect(mockApi.get).toHaveBeenCalledWith('/menu');
      expect(result).toEqual(expectedData);
    });
  });

  describe('getMenuById', () => {
    it('should call api.get with "/menu/3" and return response.data', async () => {
      const expectedData = { id: 3, name: 'Burger' };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getMenuById(3);

      expect(mockApi.get).toHaveBeenCalledWith('/menu/3');
      expect(result).toEqual(expectedData);
    });
  });

  describe('getMenuByCategory', () => {
    it('should call api.get with "/menu/category/2" and return response.data', async () => {
      const expectedData = [{ id: 1, name: 'Salad', categoryId: 2 }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getMenuByCategory(2);

      expect(mockApi.get).toHaveBeenCalledWith('/menu/category/2');
      expect(result).toEqual(expectedData);
    });
  });

  describe('addMenuItem', () => {
    it('should call api.post with "/menu" and data, return response.data', async () => {
      const menuData = { name: 'New Item', price: 1500 };
      const expectedData = { id: 10, ...menuData };
      mockApi.post.mockResolvedValue({ data: expectedData });

      const result = await addMenuItem(menuData);

      expect(mockApi.post).toHaveBeenCalledWith('/menu', menuData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('updateMenuItem', () => {
    it('should call api.put with "/menu/1" and data, return response.data', async () => {
      const menuData = { name: 'Updated Item', price: 2000 };
      const expectedData = { id: 1, ...menuData };
      mockApi.put.mockResolvedValue({ data: expectedData });

      const result = await updateMenuItem(1, menuData);

      expect(mockApi.put).toHaveBeenCalledWith('/menu/1', menuData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('deleteMenuItem', () => {
    it('should call api.delete with "/menu/1" and return response.data', async () => {
      const expectedData = { message: 'Deleted' };
      mockApi.delete.mockResolvedValue({ data: expectedData });

      const result = await deleteMenuItem(1);

      expect(mockApi.delete).toHaveBeenCalledWith('/menu/1');
      expect(result).toEqual(expectedData);
    });
  });
});

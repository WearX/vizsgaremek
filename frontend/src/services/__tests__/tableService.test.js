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
  getAllTables,
  getTableById,
  createTable,
  updateTableStatus,
  deleteTable,
  updateTablePosition,
} from '../tableService';

describe('tableService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllTables', () => {
    it('should call api.get with "/tables" and return response.data', async () => {
      const expectedData = [{ id: 1, table_number: 1 }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getAllTables();

      expect(mockApi.get).toHaveBeenCalledWith('/tables');
      expect(result).toEqual(expectedData);
    });
  });

  describe('getTableById', () => {
    it('should call api.get with "/tables/1" and return response.data', async () => {
      const expectedData = { id: 1, table_number: 1 };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getTableById(1);

      expect(mockApi.get).toHaveBeenCalledWith('/tables/1');
      expect(result).toEqual(expectedData);
    });
  });

  describe('createTable', () => {
    it('should call api.post with "/tables" and data, return response.data', async () => {
      const tableData = { table_number: 5, capacity: 4, status: 'available' };
      const expectedData = { id: 5, ...tableData };
      mockApi.post.mockResolvedValue({ data: expectedData });

      const result = await createTable(tableData);

      expect(mockApi.post).toHaveBeenCalledWith('/tables', tableData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('updateTableStatus', () => {
    it('should call api.patch with correct URL and status body', async () => {
      const expectedData = { id: 1, status: 'occupied' };
      mockApi.patch.mockResolvedValue({ data: expectedData });

      const result = await updateTableStatus(1, 'occupied');

      expect(mockApi.patch).toHaveBeenCalledWith('/tables/1/status', { status: 'occupied' });
      expect(result).toEqual(expectedData);
    });
  });

  describe('deleteTable', () => {
    it('should call api.delete with "/tables/1" and return response.data', async () => {
      const expectedData = { message: 'Deleted' };
      mockApi.delete.mockResolvedValue({ data: expectedData });

      const result = await deleteTable(1);

      expect(mockApi.delete).toHaveBeenCalledWith('/tables/1');
      expect(result).toEqual(expectedData);
    });
  });

  describe('updateTablePosition', () => {
    it('should call api.patch with correct URL and position data', async () => {
      const posData = { x_pos: 100, y_pos: 200, width: 80, height: 80 };
      const expectedData = { id: 1, ...posData };
      mockApi.patch.mockResolvedValue({ data: expectedData });

      const result = await updateTablePosition(1, posData);

      expect(mockApi.patch).toHaveBeenCalledWith('/tables/1/position', posData);
      expect(result).toEqual(expectedData);
    });
  });
});

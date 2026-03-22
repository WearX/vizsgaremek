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
  getAllEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../employeeService';

describe('employeeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllEmployees', () => {
    it('should call api.get with "/employees" and return response.data', async () => {
      const expectedData = [{ id: 1, full_name: 'John Doe' }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getAllEmployees();

      expect(mockApi.get).toHaveBeenCalledWith('/employees');
      expect(result).toEqual(expectedData);
    });
  });

  describe('createEmployee', () => {
    it('should call api.post with "/employees" and data, return response.data', async () => {
      const employeeData = { full_name: 'Jane Doe', email: 'jane@test.com', role: 'waiter' };
      const expectedData = { id: 2, ...employeeData };
      mockApi.post.mockResolvedValue({ data: expectedData });

      const result = await createEmployee(employeeData);

      expect(mockApi.post).toHaveBeenCalledWith('/employees', employeeData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('updateEmployee', () => {
    it('should call api.put with "/employees/1" and data, return response.data', async () => {
      const employeeData = { full_name: 'Jane Smith', role: 'chef' };
      const expectedData = { id: 1, ...employeeData };
      mockApi.put.mockResolvedValue({ data: expectedData });

      const result = await updateEmployee(1, employeeData);

      expect(mockApi.put).toHaveBeenCalledWith('/employees/1', employeeData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('deleteEmployee', () => {
    it('should call api.delete with "/employees/1" and return response.data', async () => {
      const expectedData = { message: 'Deleted' };
      mockApi.delete.mockResolvedValue({ data: expectedData });

      const result = await deleteEmployee(1);

      expect(mockApi.delete).toHaveBeenCalledWith('/employees/1');
      expect(result).toEqual(expectedData);
    });
  });
});

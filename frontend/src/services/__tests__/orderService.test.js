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
  getOrders,
  getOrderById,
  createOrderFromCart,
  updateOrderStatus,
  updateOrderItemStatus,
} from '../orderService';

describe('orderService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getOrders', () => {
    it('should call api.get with "/orders" and empty params by default', async () => {
      const expectedData = [{ id: 1, status: 'pending' }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getOrders();

      expect(mockApi.get).toHaveBeenCalledWith('/orders', { params: {} });
      expect(result).toEqual(expectedData);
    });

    it('should pass filter params when provided', async () => {
      const expectedData = [{ id: 2, status: 'pending' }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getOrders({ status: 'pending' });

      expect(mockApi.get).toHaveBeenCalledWith('/orders', { params: { status: 'pending' } });
      expect(result).toEqual(expectedData);
    });
  });

  describe('getOrderById', () => {
    it('should call api.get with "/orders/5" and return response.data', async () => {
      const expectedData = { id: 5, status: 'preparing' };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getOrderById(5);

      expect(mockApi.get).toHaveBeenCalledWith('/orders/5');
      expect(result).toEqual(expectedData);
    });
  });

  describe('createOrderFromCart', () => {
    it('should call api.post with "/orders" and data, return response.data', async () => {
      const orderData = { cart_id: 1, table_id: 3 };
      const expectedData = { id: 10, ...orderData };
      mockApi.post.mockResolvedValue({ data: expectedData });

      const result = await createOrderFromCart(orderData);

      expect(mockApi.post).toHaveBeenCalledWith('/orders', orderData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('updateOrderStatus', () => {
    it('should call api.patch with correct URL and status body', async () => {
      const expectedData = { id: 1, status: 'preparing' };
      mockApi.patch.mockResolvedValue({ data: expectedData });

      const result = await updateOrderStatus(1, 'preparing');

      expect(mockApi.patch).toHaveBeenCalledWith('/orders/1/status', { status: 'preparing' });
      expect(result).toEqual(expectedData);
    });
  });

  describe('updateOrderItemStatus', () => {
    it('should call api.patch with correct URL and status body', async () => {
      const expectedData = { id: 2, status: 'ready' };
      mockApi.patch.mockResolvedValue({ data: expectedData });

      const result = await updateOrderItemStatus(1, 2, 'ready');

      expect(mockApi.patch).toHaveBeenCalledWith('/orders/1/items/2', { status: 'ready' });
      expect(result).toEqual(expectedData);
    });
  });
});

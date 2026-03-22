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
  createBill,
  getBillById,
  payBill,
  splitBill,
  getSplitBills,
  paySplitBill,
} from '../billService';

describe('billService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createBill', () => {
    it('should call api.post with "/bills" and data, return response.data', async () => {
      const billData = { table_id: 1, waiter_id: 2, payment_method: 'cash' };
      const expectedData = { id: 1, ...billData };
      mockApi.post.mockResolvedValue({ data: expectedData });

      const result = await createBill(billData);

      expect(mockApi.post).toHaveBeenCalledWith('/bills', billData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('getBillById', () => {
    it('should call api.get with "/bills/1" and return response.data', async () => {
      const expectedData = { id: 1, total: 5000 };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getBillById(1);

      expect(mockApi.get).toHaveBeenCalledWith('/bills/1');
      expect(result).toEqual(expectedData);
    });
  });

  describe('payBill', () => {
    it('should call api.patch with "/bills/1/pay" and payment data', async () => {
      const paymentData = { payment_method: 'card' };
      const expectedData = { id: 1, status: 'paid' };
      mockApi.patch.mockResolvedValue({ data: expectedData });

      const result = await payBill(1, paymentData);

      expect(mockApi.patch).toHaveBeenCalledWith('/bills/1/pay', paymentData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('splitBill', () => {
    it('should call api.post with "/bills/1/split" and split data', async () => {
      const splitData = { splits: [{ items: [1, 2], payment_method: 'cash' }] };
      const expectedData = { id: 1, splits: [] };
      mockApi.post.mockResolvedValue({ data: expectedData });

      const result = await splitBill(1, splitData);

      expect(mockApi.post).toHaveBeenCalledWith('/bills/1/split', splitData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('getSplitBills', () => {
    it('should call api.get with "/bills/1/split" and return response.data', async () => {
      const expectedData = [{ id: 1, parent_bill_id: 1 }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getSplitBills(1);

      expect(mockApi.get).toHaveBeenCalledWith('/bills/1/split');
      expect(result).toEqual(expectedData);
    });
  });

  describe('paySplitBill', () => {
    it('should call api.patch with "/bills/split/1/pay" and payment data', async () => {
      const paymentData = { payment_method: 'card' };
      const expectedData = { id: 1, status: 'paid' };
      mockApi.patch.mockResolvedValue({ data: expectedData });

      const result = await paySplitBill(1, paymentData);

      expect(mockApi.patch).toHaveBeenCalledWith('/bills/split/1/pay', paymentData);
      expect(result).toEqual(expectedData);
    });
  });
});

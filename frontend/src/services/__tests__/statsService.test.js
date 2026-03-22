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
  getDailyStats,
  getWeeklyStats,
  getMonthlyStats,
  getPopularItems,
} from '../statsService';

describe('statsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getDailyStats', () => {
    it('should call api.get with "/stats/daily" and empty params by default', async () => {
      const expectedData = { revenue: 50000, orders: 25 };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getDailyStats();

      expect(mockApi.get).toHaveBeenCalledWith('/stats/daily', { params: {} });
      expect(result).toEqual(expectedData);
    });

    it('should pass date param when provided', async () => {
      const expectedData = { revenue: 45000, orders: 20 };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getDailyStats('2025-01-01');

      expect(mockApi.get).toHaveBeenCalledWith('/stats/daily', { params: { date: '2025-01-01' } });
      expect(result).toEqual(expectedData);
    });
  });

  describe('getWeeklyStats', () => {
    it('should call api.get with "/stats/weekly" and empty params by default', async () => {
      const expectedData = { revenue: 350000, orders: 175 };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getWeeklyStats();

      expect(mockApi.get).toHaveBeenCalledWith('/stats/weekly', { params: {} });
      expect(result).toEqual(expectedData);
    });

    it('should pass date param when provided', async () => {
      const expectedData = { revenue: 300000, orders: 150 };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getWeeklyStats('2025-01-01');

      expect(mockApi.get).toHaveBeenCalledWith('/stats/weekly', { params: { date: '2025-01-01' } });
      expect(result).toEqual(expectedData);
    });
  });

  describe('getMonthlyStats', () => {
    it('should call api.get with "/stats/monthly" and empty params by default', async () => {
      const expectedData = { revenue: 1500000, orders: 750 };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getMonthlyStats();

      expect(mockApi.get).toHaveBeenCalledWith('/stats/monthly', { params: {} });
      expect(result).toEqual(expectedData);
    });

    it('date paramot tovabbitja', async () => {
      mockApi.get.mockResolvedValue({ data: {} });
      await getMonthlyStats('2025-03-10');
      expect(mockApi.get).toHaveBeenCalledWith('/stats/monthly', { params: { date: '2025-03-10' } });
    });
  });

  describe('getPopularItems', () => {
    it('should call api.get with "/stats/popular-items" and empty params by default', async () => {
      const expectedData = [{ id: 1, name: 'Pizza', count: 50 }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getPopularItems();

      expect(mockApi.get).toHaveBeenCalledWith('/stats/popular-items', { params: {} });
      expect(result).toEqual(expectedData);
    });

    it('should pass date and limit params when provided', async () => {
      const expectedData = [{ id: 1, name: 'Pizza', count: 50 }];
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getPopularItems('2025-01-01', 5);

      expect(mockApi.get).toHaveBeenCalledWith('/stats/popular-items', {
        params: { date: '2025-01-01', limit: 5 },
      });
      expect(result).toEqual(expectedData);
    });
  });
});

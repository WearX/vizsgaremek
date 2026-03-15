const mockPoolQuery = jest.fn();

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: jest.fn(),
  },
}));

import * as statsService from '../../src/services/statsService';

describe('statsService', () => {
  beforeEach(() => mockPoolQuery.mockReset());

  it('percentChange: 0 ha elozo <= 0', () => {
    expect(statsService.percentChange(10, 0)).toBe(0);
    expect(statsService.percentChange(20, 10)).toBe(100);
  });

  it('weekDays: hetfotol vasarnapig', () => {
    const days = statsService.weekDays('2025-03-13');
    expect(days).toHaveLength(7);
    expect(days[0]).toBe('2025-03-10');
    expect(days[6]).toBe('2025-03-16');
  });

  it('getDailyStats: szamolja a valtozast', async () => {
    mockPoolQuery.mockResolvedValueOnce([[{ total_orders: 10, total_revenue: 20000 }], []]);
    mockPoolQuery.mockResolvedValueOnce([[{ total_orders: 5, total_revenue: 10000 }], []]);

    const result = await statsService.getDailyStats('2025-03-10');
    expect(result.total_orders).toBe(10);
    expect(result.revenue_change).toBeCloseTo(100);
  });

  it('getWeeklyStats: 7 napot ad vissza hianyzo napokat 0-val toltve', async () => {
    mockPoolQuery.mockResolvedValueOnce([
      [
        { day: new Date('2025-03-10T00:00:00Z'), total_orders: 2, total_revenue: 500 },
        { day: new Date('2025-03-12T00:00:00Z'), total_orders: 4, total_revenue: 1000 },
      ], [],
    ]);

    const result = await statsService.getWeeklyStats('2025-03-13');
    expect(result.daily_stats).toHaveLength(7);
    expect(result.total_orders).toBe(6);
  });

  it('getMonthlyStats: null-t 0-nak kezeli', async () => {
    mockPoolQuery.mockResolvedValueOnce([[{ total_orders: null, total_revenue: null }], []]);
    const result = await statsService.getMonthlyStats('2025-03-10');
    expect(result).toEqual({ total_orders: 0, total_revenue: 0 });
  });

  it('getPopularItems: ha nincs havi adat, all-time fallback', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    mockPoolQuery.mockResolvedValueOnce([
      [{ name: 'Tea', total_orders: 5, total_revenue: 2500 }], [],
    ]);
    const result = await statsService.getPopularItems('2025-03-10');
    expect(result[0].name).toBe('Tea');
  });
});

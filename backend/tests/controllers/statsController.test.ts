import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/statsService');

import * as statsService from '../../src/services/statsService';
import statsRouter from '../../src/routes/stats';

const adminHeader = `Bearer ${jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/stats', statsRouter);
  return app;
};

describe('statsController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET /daily a service-et hivja', async () => {
    (statsService.getDailyStats as jest.Mock).mockResolvedValue({
      total_orders: 1, total_revenue: 1, revenue_change: 0, orders_change: 0,
    });
    (statsService.todayIso as jest.Mock).mockReturnValue('2025-03-10');

    const res = await request(buildApp())
      .get('/api/stats/daily')
      .set('Authorization', adminHeader);
    expect(res.status).toBe(200);
  });

  it('GET /weekly query-bol tovabbitja a date-et', async () => {
    (statsService.getWeeklyStats as jest.Mock).mockResolvedValue({
      total_orders: 0, total_revenue: 0, daily_stats: [],
    });
    await request(buildApp())
      .get('/api/stats/weekly?date=2025-03-13')
      .set('Authorization', adminHeader);
    expect(statsService.getWeeklyStats).toHaveBeenCalledWith('2025-03-13');
  });
});

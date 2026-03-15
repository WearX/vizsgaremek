import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/restaurantService');

import * as restaurantService from '../../src/services/restaurantService';
import { ServiceError } from '../../src/services/errors';
import restaurantRouter from '../../src/routes/restaurant';

const adminHeader = `Bearer ${jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/restaurant', restaurantRouter);
  return app;
};

describe('restaurantController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET /info a service eredmenyet adja', async () => {
    (restaurantService.getRestaurantInfo as jest.Mock).mockResolvedValue({
      id: 1, address: 'A', phone: 'P', email: 'E', openhours: 'H',
    });
    const res = await request(buildApp()).get('/api/restaurant/info');
    expect(res.status).toBe(200);
  });

  it('GET /info 404 ServiceError-re', async () => {
    (restaurantService.getRestaurantInfo as jest.Mock).mockRejectedValue(
      new ServiceError(404, 'Étterem információ nem található')
    );
    const res = await request(buildApp()).get('/api/restaurant/info');
    expect(res.status).toBe(404);
  });

  it('PUT /info admin frissit', async () => {
    (restaurantService.updateRestaurantInfo as jest.Mock).mockResolvedValue({
      id: 1, address: 'a', phone: 'p', email: 'e', openhours: 'h',
    });
    const res = await request(buildApp())
      .put('/api/restaurant/info')
      .set('Authorization', adminHeader)
      .send({ address: 'a', phone: 'p', email: 'e', openhours: 'h' });
    expect(res.status).toBe(200);
  });
});

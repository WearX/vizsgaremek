import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/orderService');

const mockEmit = jest.fn();
jest.mock('../../src/socket', () => ({
  __esModule: true,
  getIO: () => ({ emit: mockEmit }),
  setIO: jest.fn(),
}));

import * as orderService from '../../src/services/orderService';
import { ServiceError } from '../../src/services/errors';
import orderRouter from '../../src/routes/order';

const authHeader = `Bearer ${jwt.sign({ id: 1, role: 'waiter' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/orders', orderRouter);
  return app;
};

describe('orderController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('POST / sikeres rendeles es socket emit', async () => {
    (orderService.createOrderFromCart as jest.Mock).mockResolvedValue({ orderId: 200 });
    const res = await request(buildApp())
      .post('/api/orders')
      .set('Authorization', authHeader)
      .send({ cart_id: 10 });
    expect(res.status).toBe(201);
    expect(mockEmit).toHaveBeenCalledWith('orders:updated');
  });

  it('POST / ServiceError 400', async () => {
    (orderService.createOrderFromCart as jest.Mock).mockRejectedValue(
      new ServiceError(400, 'Cart ID szükséges')
    );
    const res = await request(buildApp())
      .post('/api/orders')
      .set('Authorization', authHeader)
      .send({});
    expect(res.status).toBe(400);
  });

  it('PATCH /:id/status sikeres es emit', async () => {
    (orderService.updateOrderStatus as jest.Mock).mockResolvedValue(undefined);
    const res = await request(buildApp())
      .patch('/api/orders/5/status')
      .set('Authorization', authHeader)
      .send({ status: 'ready' });
    expect(res.status).toBe(200);
    expect(mockEmit).toHaveBeenCalledWith('orders:updated');
  });
});

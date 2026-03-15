import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/cartService');

import * as cartService from '../../src/services/cartService';
import cartRouter from '../../src/routes/cart';

const authHeader = `Bearer ${jwt.sign({ id: 1, role: 'waiter' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/cart', cartRouter);
  return app;
};

describe('cartController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('POST /: letrehoz kosarat', async () => {
    (cartService.createCart as jest.Mock).mockResolvedValue({ id: 5 });
    const res = await request(buildApp())
      .post('/api/cart')
      .set('Authorization', authHeader)
      .send({ table_id: 1, waiter_id: 1 });
    expect(res.status).toBe(201);
  });

  it('POST /:id/items Tetel hozzaadva uzenettel', async () => {
    (cartService.addItemToCart as jest.Mock).mockResolvedValue({ id: 77 });
    const res = await request(buildApp())
      .post('/api/cart/10/items')
      .set('Authorization', authHeader)
      .send({ menu_item_id: 4, quantity: 1 });
    expect(res.body.message).toBe('Tétel hozzáadva');
  });

  it('DELETE /:id torli a kosarat', async () => {
    (cartService.deleteCart as jest.Mock).mockResolvedValue(undefined);
    const res = await request(buildApp())
      .delete('/api/cart/5')
      .set('Authorization', authHeader);
    expect(res.status).toBe(200);
  });
});

import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/menuService');

import * as menuService from '../../src/services/menuService';
import menuRouter from '../../src/routes/menu';

const adminHeader = `Bearer ${jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/menu', menuRouter);
  return app;
};

describe('menuController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET / publikus', async () => {
    (menuService.listMenuItems as jest.Mock).mockResolvedValue([]);
    const res = await request(buildApp()).get('/api/menu');
    expect(res.status).toBe(200);
  });

  it('POST / admin 201', async () => {
    (menuService.createMenuItem as jest.Mock).mockResolvedValue({ id: 10 });
    const res = await request(buildApp())
      .post('/api/menu')
      .set('Authorization', adminHeader)
      .send({ category_id: 1, name: 'x', price: 100 });
    expect(res.status).toBe(201);
  });

  it('DELETE / admin 204', async () => {
    (menuService.deleteMenuItem as jest.Mock).mockResolvedValue(undefined);
    const res = await request(buildApp())
      .delete('/api/menu/5')
      .set('Authorization', adminHeader);
    expect(res.status).toBe(204);
  });
});

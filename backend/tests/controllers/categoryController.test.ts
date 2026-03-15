import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/categoryService');

import * as categoryService from '../../src/services/categoryService';
import { ServiceError } from '../../src/services/errors';
import categoryRouter from '../../src/routes/category';

const adminHeader = `Bearer ${jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/categories', categoryRouter);
  return app;
};

describe('categoryController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET / publikus', async () => {
    (categoryService.listCategories as jest.Mock).mockResolvedValue([{ id: 1 }]);
    const res = await request(buildApp()).get('/api/categories');
    expect(res.status).toBe(200);
  });

  it('POST / auth nelkul 403', async () => {
    const res = await request(buildApp())
      .post('/api/categories').send({ name: 'x' });
    expect(res.status).toBe(403);
  });

  it('ServiceError-t status kodra forditja', async () => {
    (categoryService.deleteCategory as jest.Mock).mockRejectedValue(
      new ServiceError(404, 'Nem található')
    );
    const res = await request(buildApp())
      .delete('/api/categories/9')
      .set('Authorization', adminHeader);
    expect(res.status).toBe(404);
  });
});

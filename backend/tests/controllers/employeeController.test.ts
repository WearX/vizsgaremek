import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/employeeService');

import * as employeeService from '../../src/services/employeeService';
import { ServiceError } from '../../src/services/errors';
import employeeRouter from '../../src/routes/employee';

const adminHeader = `Bearer ${jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET!)}`;
const waiterHeader = `Bearer ${jwt.sign({ id: 2, role: 'waiter' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/employees', employeeRouter);
  return app;
};

describe('employeeController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('csak admin-nak engedi', async () => {
    const res = await request(buildApp())
      .get('/api/employees')
      .set('Authorization', waiterHeader);
    expect(res.status).toBe(403);
  });

  it('POST / 201', async () => {
    (employeeService.createEmployee as jest.Mock).mockResolvedValue({ id: 1 });
    const res = await request(buildApp())
      .post('/api/employees')
      .set('Authorization', adminHeader)
      .send({ email: 'a', password: 'p', full_name: 'A', role: 'waiter' });
    expect(res.status).toBe(201);
  });

  it('DELETE / 404 ServiceError-re', async () => {
    (employeeService.deleteEmployee as jest.Mock).mockRejectedValue(
      new ServiceError(404, 'Dolgozó nem található')
    );
    const res = await request(buildApp())
      .delete('/api/employees/99')
      .set('Authorization', adminHeader);
    expect(res.status).toBe(404);
  });
});

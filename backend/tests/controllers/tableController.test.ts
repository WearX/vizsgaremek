import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/tableService');

const mockEmit = jest.fn();
jest.mock('../../src/socket', () => ({
  __esModule: true,
  getIO: () => ({ emit: mockEmit }),
  setIO: jest.fn(),
}));

import * as tableService from '../../src/services/tableService';
import tableRouter from '../../src/routes/table';

const adminHeader = `Bearer ${jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET!)}`;
const waiterHeader = `Bearer ${jwt.sign({ id: 2, role: 'waiter' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/tables', tableRouter);
  return app;
};

describe('tableController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('PATCH /:id/status pincer is modosithatja', async () => {
    (tableService.updateTableStatus as jest.Mock).mockResolvedValue(undefined);
    const res = await request(buildApp())
      .patch('/api/tables/1/status')
      .set('Authorization', waiterHeader)
      .send({ status: 'occupied' });
    expect(res.status).toBe(200);
    expect(mockEmit).toHaveBeenCalledWith('tables:updated');
  });

  it('POST / pincer nem hozhat letre asztalt', async () => {
    const res = await request(buildApp())
      .post('/api/tables')
      .set('Authorization', waiterHeader)
      .send({ table_number: 5, capacity: 4 });
    expect(res.status).toBe(403);
  });

  it('POST / admin 201', async () => {
    (tableService.createTable as jest.Mock).mockResolvedValue({ id: 99 });
    const res = await request(buildApp())
      .post('/api/tables')
      .set('Authorization', adminHeader)
      .send({ table_number: 5, capacity: 4 });
    expect(res.status).toBe(201);
  });
});

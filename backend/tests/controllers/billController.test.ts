import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

jest.mock('../../src/services/billService');

import * as billService from '../../src/services/billService';
import { ServiceError } from '../../src/services/errors';
import billRouter from '../../src/routes/bill';

const authHeader = `Bearer ${jwt.sign({ id: 1, role: 'waiter' }, process.env.JWT_SECRET!)}`;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/bills', billRouter);
  return app;
};

describe('billController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('POST / 201 letrehoz szamlat', async () => {
    (billService.createBillForTable as jest.Mock).mockResolvedValue({
      billId: 501, totalAmount: 7000, billNumber: 'Platera-1-abc',
    });
    const res = await request(buildApp())
      .post('/api/bills')
      .set('Authorization', authHeader)
      .send({ table_id: 1, waiter_id: 1, payment_method: 'card' });
    expect(res.status).toBe(201);
    expect(res.body.billId).toBe(501);
  });

  it('POST / ServiceError-t 400-ra forditja', async () => {
    (billService.createBillForTable as jest.Mock).mockRejectedValue(
      new ServiceError(400, 'Nincs számlázható tétel az asztalon')
    );
    const res = await request(buildApp())
      .post('/api/bills')
      .set('Authorization', authHeader)
      .send({ table_id: 1, waiter_id: 1, payment_method: 'card' });
    expect(res.status).toBe(400);
  });

  it('PATCH /split/:id/pay a service eredmenyet adja', async () => {
    (billService.paySplitBill as jest.Mock).mockResolvedValue({ allPaid: true });
    const res = await request(buildApp())
      .patch('/api/bills/split/10/pay')
      .set('Authorization', authHeader)
      .send({ payment_method: 'cash' });
    expect(res.body.allPaid).toBe(true);
  });
});

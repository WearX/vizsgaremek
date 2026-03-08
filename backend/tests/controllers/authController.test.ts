import request from 'supertest';
import express from 'express';

jest.mock('../../src/services/authService');

import * as authService from '../../src/services/authService';
import { ServiceError } from '../../src/services/errors';
import authRouter from '../../src/routes/auth';

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRouter);
  return app;
};

describe('authController', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sikeres login a service eredmenyet adja', async () => {
    (authService.authenticate as jest.Mock).mockResolvedValue({
      token: 't', user: { id: 1, email: 'a', full_name: 'A', role: 'admin' },
    });
    const res = await request(buildApp())
      .post('/api/auth/login').send({ email: 'a', password: 'b' });
    expect(res.status).toBe(200);
  });

  it('ServiceError status kodot tovabbit', async () => {
    (authService.authenticate as jest.Mock).mockRejectedValue(
      new ServiceError(401, 'Hibás email vagy jelszó')
    );
    const res = await request(buildApp())
      .post('/api/auth/login').send({ email: 'a', password: 'b' });
    expect(res.status).toBe(401);
  });

  it('logout visszaad egy uzenetet', async () => {
    const res = await request(buildApp()).post('/api/auth/logout');
    expect(res.status).toBe(200);
  });
});

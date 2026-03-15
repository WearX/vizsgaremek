import request from 'supertest';

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: jest.fn().mockResolvedValue([[], []]),
    getConnection: jest.fn(),
  },
}));

import app from '../../src/app';

describe('app', () => {
  it('root Hello!-t ad vissza', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toBe('Hello!');
  });

  it('/api/menu publikus, auth nelkul is 200', async () => {
    const res = await request(app).get('/api/menu');
    expect(res.status).toBe(200);
  });
});

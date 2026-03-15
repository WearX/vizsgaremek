import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const mockPoolQuery = jest.fn();

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: jest.fn(),
  },
}));

import { authenticate, isBcryptHash } from '../../src/services/authService';

describe('authService', () => {
  beforeEach(() => mockPoolQuery.mockReset());

  it('isBcryptHash: igaz bcrypt hashre, hamis plaintextre', async () => {
    const hash = await bcrypt.hash('x', 10);
    expect(isBcryptHash(hash)).toBe(true);
    expect(isBcryptHash('plaintextpwd')).toBe(false);
  });

  it('ismeretlen felhasznalonal 401', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    await expect(authenticate('a@b', 'pwd')).rejects.toMatchObject({ status: 401 });
  });

  it('hibas bcrypt jelszonal 401', async () => {
    const hashed = await bcrypt.hash('rightpwd', 10);
    mockPoolQuery.mockResolvedValueOnce([
      [{ id: 1, email: 'a@b', password: hashed, full_name: 'A', role: 'admin' }],
      [],
    ]);
    await expect(authenticate('a@b', 'wrongpwd')).rejects.toMatchObject({ status: 401 });
  });

  it('jo bcrypt jelszoval tokent ad vissza', async () => {
    const hashed = await bcrypt.hash('pw123456', 10);
    mockPoolQuery.mockResolvedValueOnce([
      [{ id: 7, email: 'admin@test.com', password: hashed, full_name: 'Admin', role: 'admin' }],
      [],
    ]);

    const result = await authenticate('admin@test.com', 'pw123456');
    expect(result.user.id).toBe(7);
    const decoded = jwt.verify(result.token, process.env.JWT_SECRET!) as any;
    expect(decoded.role).toBe('admin');
  });

  it('legacy plaintext jelszot bcrypt-re frissit', async () => {
    mockPoolQuery.mockResolvedValueOnce([
      [{ id: 2, email: 'legacy@test.com', password: 'plaintext', full_name: 'L', role: 'waiter' }],
      [],
    ]);
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

    await authenticate('legacy@test.com', 'plaintext');
    const newHash = mockPoolQuery.mock.calls[1][1][0];
    expect(isBcryptHash(newHash)).toBe(true);
  });
});

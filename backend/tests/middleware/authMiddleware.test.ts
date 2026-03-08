import jwt from 'jsonwebtoken';
import verifyToken, { requireRole, AuthRequest } from '../../src/middleware/authMiddleware';

const makeRes = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('verifyToken', () => {
  it('token nélkül 403', () => {
    const req: any = { headers: {} };
    const res = makeRes();
    const next = jest.fn();
    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('hibás tokennel 401', () => {
    const req: any = { headers: { authorization: 'Bearer notatoken' } };
    const res = makeRes();
    const next = jest.fn();
    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('helyes tokenel továbbenged', () => {
    const token = jwt.sign({ id: 5, role: 'admin' }, process.env.JWT_SECRET!);
    const req: AuthRequest = { headers: { authorization: `Bearer ${token}` } } as any;
    const res = makeRes();
    const next = jest.fn();
    verifyToken(req, res, next);

    expect(next).toHaveBeenCalled();
    expect((req.user as any).role).toBe('admin');
  });
});

describe('requireRole', () => {
  it('ha nincs megfelelő szerep, 403', () => {
    const req: any = { user: { id: 1, role: 'waiter' } };
    const res = makeRes();
    const next = jest.fn();
    requireRole('admin')(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('jó szereppel továbbenged', () => {
    const req: any = { user: { id: 1, role: 'admin' } };
    const res = makeRes();
    const next = jest.fn();
    requireRole('admin', 'chef')(req, res, next);

    expect(next).toHaveBeenCalled();
  });
});

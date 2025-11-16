import { Request, Response } from 'express';
import * as authService from '../services/authService';
import { ServiceError } from '../services/errors';

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {
    const result = await authService.authenticate(email, password);
    return res.json(result);
  } catch (e) {
    if (e instanceof ServiceError) return res.status(e.status).json({ error: e.message });
    console.error('Login hiba:', e);
    return res.status(500).json({ error: 'Szerver hiba' });
  }
};

export const logout = async (_req: Request, res: Response) => {
  return res.status(200).json({ message: 'Sikeres kijelentkezés' });
};

import { Request, Response } from 'express';
import * as restaurantService from '../services/restaurantService';
import { ServiceError } from '../services/errors';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  return res.status(500).json({ error: 'Szerver hiba' });
};

export const getRestaurantInfo = async (_req: Request, res: Response) => {
  try {
    return res.json(await restaurantService.getRestaurantInfo());
  } catch (e) { return handle(res, e); }
};

export const updateRestaurantInfo = async (req: Request, res: Response) => {
  try {
    const { address, phone, email, openhours } = req.body;
    const updated = await restaurantService.updateRestaurantInfo(address, phone, email, openhours);
    return res.json(updated);
  } catch (e) { return handle(res, e); }
};

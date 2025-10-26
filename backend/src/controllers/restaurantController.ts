import { Request, Response } from 'express';
import * as restaurantService from '../services/restaurantService';

export const getRestaurantInfo = async (_req: Request, res: Response) => {
  try {
    return res.json(await restaurantService.getRestaurantInfo());
  } catch (e: any) {
    if (e.status) return res.status(e.status).json({ error: e.message });
    return res.status(500).json({ error: 'Szerver hiba' });
  }
};

import { Request, Response } from 'express';
import * as menuService from '../services/menuService';

export const getAllMenu = async (_req: Request, res: Response) => {
  try {
    const items = await menuService.listMenuItems();
    return res.json(items);
  } catch (e) {
    return res.status(500).json({ error: 'Szerver hiba' });
  }
};

export const getMenuById = async (req: Request, res: Response) => {
  try {
    const item = await menuService.getMenuItemById(req.params.id);
    return res.json(item);
  } catch (e: any) {
    if (e.status) return res.status(e.status).json({ error: e.message });
    return res.status(500).json({ error: 'Szerver hiba' });
  }
};

export const getMenuByCategory = async (req: Request, res: Response) => {
  try {
    const items = await menuService.getMenuItemsByCategory(req.params.id);
    return res.json(items);
  } catch (e) {
    return res.status(500).json({ error: 'Szerver hiba' });
  }
};

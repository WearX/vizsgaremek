import { Request, Response } from 'express';
import * as menuService from '../services/menuService';
import { ServiceError } from '../services/errors';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  return res.status(500).json({ error: 'Szerver hiba' });
};

export const getAllMenu = async (_req: Request, res: Response) => {
  try { return res.json(await menuService.listMenuItems()); } catch (e) { return handle(res, e); }
};

export const getMenuById = async (req: Request, res: Response) => {
  try { return res.json(await menuService.getMenuItemById(req.params.id)); } catch (e) { return handle(res, e); }
};

export const getMenuByCategory = async (req: Request, res: Response) => {
  try { return res.json(await menuService.getMenuItemsByCategory(req.params.id)); } catch (e) { return handle(res, e); }
};

export const addMenuItem = async (req: Request, res: Response) => {
  try {
    const created = await menuService.createMenuItem(req.body);
    return res.status(201).json(created);
  } catch (e) { return handle(res, e); }
};

export const updateMenuItem = async (req: Request, res: Response) => {
  try {
    const updated = await menuService.updateMenuItem(req.params.id, req.body);
    return res.json(updated);
  } catch (e) { return handle(res, e); }
};

export const deleteMenuItem = async (req: Request, res: Response) => {
  try {
    await menuService.deleteMenuItem(req.params.id);
    return res.status(204).send();
  } catch (e) { return handle(res, e); }
};

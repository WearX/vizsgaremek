import { Request, Response } from 'express';
import * as categoryService from '../services/categoryService';
import { ServiceError } from '../services/errors';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  return res.status(500).json({ error: 'Szerver hiba' });
};

export const getAllCategories = async (_req: Request, res: Response) => {
  try {
    return res.json(await categoryService.listCategories());
  } catch (e) { return handle(res, e); }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    const created = await categoryService.createCategory(name, description);
    return res.status(201).json(created);
  } catch (e) { return handle(res, e); }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    const updated = await categoryService.updateCategory(req.params.id, name, description);
    return res.json(updated);
  } catch (e) { return handle(res, e); }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    await categoryService.deleteCategory(req.params.id);
    return res.status(204).send();
  } catch (e) { return handle(res, e); }
};

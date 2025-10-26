import { Request, Response } from 'express';
import * as categoryService from '../services/categoryService';

export const getAllCategories = async (_req: Request, res: Response) => {
  try {
    return res.json(await categoryService.listCategories());
  } catch (e) {
    return res.status(500).json({ error: 'Szerver hiba' });
  }
};

import { Request, Response } from 'express';
import * as tableService from '../services/tableService';
import { ServiceError } from '../services/errors';
import { getIO } from '../socket';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  console.error('Table controller hiba:', error);
  return res.status(500).json({ error: 'Szerver hiba' });
};

const emitSafely = () => {
  try { getIO().emit('tables:updated'); } catch (_) { /* socket not ready */ }
};

export const getAllTables = async (_req: Request, res: Response) => {
  try { return res.json(await tableService.listTables()); } catch (e) { return handle(res, e); }
};

export const getTableById = async (req: Request, res: Response) => {
  try { return res.json(await tableService.getTableById(req.params.id)); } catch (e) { return handle(res, e); }
};

export const updateTableStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    await tableService.updateTableStatus(req.params.id, status);
    emitSafely();
    return res.json({ id: req.params.id, status });
  } catch (e) { return handle(res, e); }
};

export const createTable = async (req: Request, res: Response) => {
  try {
    const created = await tableService.createTable(req.body);
    emitSafely();
    return res.status(201).json(created);
  } catch (e) { return handle(res, e); }
};

export const updateTablePosition = async (req: Request, res: Response) => {
  try {
    const updated = await tableService.updateTablePosition(req.params.id, req.body);
    emitSafely();
    return res.json({
      id: req.params.id,
      x_pos: updated.x_pos,
      y_pos: updated.y_pos,
      width: updated.width,
      height: updated.height,
      table_number: updated.table_number,
      capacity: updated.capacity,
    });
  } catch (e) { return handle(res, e); }
};

export const deleteTable = async (req: Request, res: Response) => {
  try {
    await tableService.deleteTable(req.params.id);
    emitSafely();
    return res.json({ message: 'Asztal sikeresen törölve' });
  } catch (e) { return handle(res, e); }
};

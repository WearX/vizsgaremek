import { Request, Response } from 'express';
import * as employeeService from '../services/employeeService';
import { ServiceError } from '../services/errors';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  console.error('Employee controller hiba:', error);
  return res.status(500).json({ error: 'Szerver hiba' });
};

export const getAllEmployees = async (_req: Request, res: Response) => {
  try {
    return res.json(await employeeService.listEmployees());
  } catch (e) { return handle(res, e); }
};

export const createEmployee = async (req: Request, res: Response) => {
  try {
    const created = await employeeService.createEmployee(req.body);
    return res.status(201).json(created);
  } catch (e) { return handle(res, e); }
};

export const updateEmployee = async (req: Request, res: Response) => {
  try {
    const updated = await employeeService.updateEmployee(req.params.id, req.body);
    return res.json(updated);
  } catch (e) { return handle(res, e); }
};

export const deleteEmployee = async (req: Request, res: Response) => {
  try {
    await employeeService.deleteEmployee(req.params.id);
    return res.status(200).json({ message: 'Sikeres törlés' });
  } catch (e) { return handle(res, e); }
};

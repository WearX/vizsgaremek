import { Request, Response } from 'express';
import * as billService from '../services/billService';
import { ServiceError } from '../services/errors';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  return res.status(500).json({ error: 'Szerver hiba' });
};

export const createBill = async (req: Request, res: Response) => {
  try {
    const { table_id, waiter_id, payment_method } = req.body;
    const bill = await billService.createBillForTable(table_id, waiter_id, payment_method);
    return res.status(201).json({ message: 'Számla elkészült', ...bill });
  } catch (e) { return handle(res, e); }
};

export const payBill = async (req: Request, res: Response) => {
  try {
    await billService.payBill(req.params.id);
    return res.json({ message: 'Számla kifizetve' });
  } catch (e) { return handle(res, e); }
};

export const getBillById = async (req: Request, res: Response) => {
  try {
    return res.json(await billService.getBillWithItems(req.params.id));
  } catch (e) { return handle(res, e); }
};

export const splitBill = async (req: Request, res: Response) => {
  try {
    const splits = await billService.splitBill(req.params.id, req.body.splits);
    return res.status(201).json({ message: 'Számla sikeresen felosztva', splits });
  } catch (e) { return handle(res, e); }
};

export const paySplitBill = async (req: Request, res: Response) => {
  try {
    const result = await billService.paySplitBill(req.params.id, req.body.payment_method);
    return res.json({ message: 'Részszámla kifizetve', ...result });
  } catch (e) { return handle(res, e); }
};

export const getSplitBills = async (req: Request, res: Response) => {
  try {
    return res.json(await billService.getSplitBills(req.params.id));
  } catch (e) { return handle(res, e); }
};

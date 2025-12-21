import { Request, Response } from 'express';
import * as statsService from '../services/statsService';
import { ServiceError } from '../services/errors';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  console.error('Stats controller hiba:', error);
  return res.status(500).json({ error: 'Szerver hiba' });
};

const targetDate = (req: Request): string =>
  (req.query.date as string) || statsService.todayIso();

export const getDailyStats = async (req: Request, res: Response) => {
  try {
    return res.json(await statsService.getDailyStats(targetDate(req)));
  } catch (e) { return handle(res, e); }
};

export const getWeeklyStats = async (req: Request, res: Response) => {
  try {
    return res.json(await statsService.getWeeklyStats(targetDate(req)));
  } catch (e) { return handle(res, e); }
};

export const getMonthlyStats = async (req: Request, res: Response) => {
  try {
    return res.json(await statsService.getMonthlyStats(targetDate(req)));
  } catch (e) { return handle(res, e); }
};

export const getPopularItems = async (req: Request, res: Response) => {
  try {
    return res.json(await statsService.getPopularItems(targetDate(req)));
  } catch (e) { return handle(res, e); }
};

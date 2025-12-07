import { Request, Response } from 'express';
import * as orderService from '../services/orderService';
import { ServiceError } from '../services/errors';
import { getIO } from '../socket';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  console.error('Order controller hiba:', error);
  return res.status(500).json({ error: 'Szerver hiba' });
};

const emitSafely = (event: string) => {
  try { getIO().emit(event); } catch (_) { /* socket not ready */ }
};

export const createOrderFromCart = async (req: Request, res: Response) => {
  try {
    const { cart_id } = req.body;
    const result = await orderService.createOrderFromCart(cart_id);
    emitSafely('orders:updated');
    return res.status(201).json({ message: 'Rendelés leadva', orderId: result.orderId });
  } catch (e) { return handle(res, e); }
};

export const getOrders = async (req: Request, res: Response) => {
  try {
    const status = req.query.status as string | undefined;
    return res.json(await orderService.listOrders(status));
  } catch (e) { return handle(res, e); }
};

export const getOrderById = async (req: Request, res: Response) => {
  try {
    return res.json(await orderService.getOrderById(req.params.id));
  } catch (e) { return handle(res, e); }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    await orderService.updateOrderStatus(req.params.id, status);
    emitSafely('orders:updated');
    return res.json({ id: req.params.id, status });
  } catch (e) { return handle(res, e); }
};

export const updateOrderItemStatus = async (req: Request, res: Response) => {
  try {
    const { id, itemId } = req.params;
    const { status } = req.body;
    await orderService.updateOrderItemStatus(id, itemId, status);
    emitSafely('orders:updated');
    return res.json({ message: 'Tétel státusza frissítve' });
  } catch (e) { return handle(res, e); }
};

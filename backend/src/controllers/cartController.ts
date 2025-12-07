import { Request, Response } from 'express';
import * as cartService from '../services/cartService';
import { ServiceError } from '../services/errors';

const handle = (res: Response, error: unknown) => {
  if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message });
  return res.status(500).json({ error: 'Szerver hiba' });
};

export const createCart = async (req: Request, res: Response) => {
  try {
    const { table_id, waiter_id } = req.body;
    const cart = await cartService.createCart(table_id, waiter_id);
    return res.status(201).json(cart);
  } catch (e) { return handle(res, e); }
};

export const getCartContent = async (req: Request, res: Response) => {
  try {
    return res.json(await cartService.getCartContent(req.params.id));
  } catch (e) { return handle(res, e); }
};

export const addItemToCart = async (req: Request, res: Response) => {
  try {
    const { menu_item_id, quantity, note } = req.body;
    const result = await cartService.addItemToCart(req.params.id, menu_item_id, quantity, note);
    return res.status(201).json({ id: result.id, message: 'Tétel hozzáadva' });
  } catch (e) { return handle(res, e); }
};

export const updateCartItem = async (req: Request, res: Response) => {
  try {
    const { id, itemId } = req.params;
    const { quantity, note } = req.body;
    await cartService.updateCartItem(id, itemId, quantity, note);
    return res.json({ message: 'Kosár frissítve' });
  } catch (e) { return handle(res, e); }
};

export const removeItemFromCart = async (req: Request, res: Response) => {
  try {
    const { id, itemId } = req.params;
    await cartService.removeItemFromCart(id, itemId);
    return res.status(204).send();
  } catch (e) { return handle(res, e); }
};

export const deleteCart = async (req: Request, res: Response) => {
  try {
    await cartService.deleteCart(req.params.id);
    return res.status(200).json({ message: 'Kosár törölve' });
  } catch (e) { return handle(res, e); }
};

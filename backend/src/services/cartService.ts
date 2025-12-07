import connection from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { ServiceError } from './errors';

export interface Cart {
  id: number;
  table_id: number;
  waiter_id: number;
}

export interface CartItem {
  id: number;
  cart_id: number;
  menu_item_id: number;
  quantity: number;
  note: string | null;
  unit_price: number;
  menu_name: string;
}

export const createCart = async (tableId: number, waiterId: number): Promise<Cart> => {
  const [result] = await connection.query<ResultSetHeader>(
    'INSERT INTO CART (table_id, waiter_id) VALUES (?, ?)',
    [tableId, waiterId]
  );
  return { id: result.insertId, table_id: tableId, waiter_id: waiterId };
};

export const getCartContent = async (cartId: number | string): Promise<CartItem[]> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    `SELECT ci.*, m.name as menu_name, m.price as unit_price
     FROM CART_ITEM ci
     JOIN MENU_ITEM m ON ci.menu_item_id = m.id
     WHERE ci.cart_id = ?`,
    [cartId]
  );
  return rows as CartItem[];
};

export const addItemToCart = async (
  cartId: number | string,
  menuItemId: number,
  quantity: number | undefined,
  note: string | null
): Promise<{ id: number }> => {
  const [menuRows] = await connection.query<RowDataPacket[]>(
    'SELECT price FROM MENU_ITEM WHERE id = ?',
    [menuItemId]
  );
  if (menuRows.length === 0) {
    throw new ServiceError(404, 'Étel nem található');
  }

  const unitPrice = menuRows[0].price;
  const finalQuantity = quantity ?? 1;

  const [result] = await connection.query<ResultSetHeader>(
    'INSERT INTO CART_ITEM (cart_id, menu_item_id, quantity, note, unit_price) VALUES (?, ?, ?, ?, ?)',
    [cartId, menuItemId, finalQuantity, note, unitPrice]
  );
  return { id: result.insertId };
};

export const updateCartItem = async (
  cartId: number | string,
  itemId: number | string,
  quantity: number,
  note: string | null
): Promise<void> => {
  const [result] = await connection.query<ResultSetHeader>(
    'UPDATE CART_ITEM SET quantity = ?, note = ? WHERE id = ? AND cart_id = ?',
    [quantity, note, itemId, cartId]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Tétel nem található');
  }
};

export const removeItemFromCart = async (
  cartId: number | string,
  itemId: number | string
): Promise<void> => {
  const [result] = await connection.query<ResultSetHeader>(
    'DELETE FROM CART_ITEM WHERE id = ? AND cart_id = ?',
    [itemId, cartId]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Tétel nem található');
  }
};

export const deleteCart = async (cartId: number | string): Promise<void> => {
  // Eloszor a cart tetelek toroltetese az FK miatt
  await connection.query('DELETE FROM CART_ITEM WHERE cart_id = ?', [cartId]);
  await connection.query('DELETE FROM CART WHERE id = ?', [cartId]);
};

import connection from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { ServiceError } from './errors';

export interface MenuItem {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  available: boolean;
}

export interface MenuItemInput {
  category_id: number;
  name: string;
  description?: string | null;
  price: number;
  image?: string | null;
  available?: boolean;
}

export const listMenuItems = async (): Promise<MenuItem[]> => {
  const [rows] = await connection.query<RowDataPacket[]>('SELECT * FROM MENU_ITEM');
  return rows as MenuItem[];
};

export const getMenuItemById = async (id: number | string): Promise<MenuItem> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM MENU_ITEM WHERE id = ?',
    [id]
  );
  if (rows.length === 0) {
    throw new ServiceError(404, 'Nem található a menüben');
  }
  return rows[0] as MenuItem;
};

export const getMenuItemsByCategory = async (categoryId: number | string): Promise<MenuItem[]> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM MENU_ITEM WHERE category_id = ?',
    [categoryId]
  );
  return rows as MenuItem[];
};

export const createMenuItem = async (input: MenuItemInput): Promise<MenuItem & { [k: string]: any }> => {
  const available = input.available ?? true;
  const [result] = await connection.query<ResultSetHeader>(
    'INSERT INTO MENU_ITEM (category_id, name, description, price, image, available) VALUES (?, ?, ?, ?, ?, ?)',
    [input.category_id, input.name, input.description, input.price, input.image, available]
  );
  return {
    id: result.insertId,
    category_id: input.category_id,
    name: input.name,
    description: input.description ?? null,
    price: input.price,
    image: input.image ?? null,
    available,
  };
};

export const updateMenuItem = async (
  id: number | string,
  input: Required<Pick<MenuItemInput, 'category_id' | 'name' | 'price'>> &
    Partial<Pick<MenuItemInput, 'description' | 'image' | 'available'>>
): Promise<MenuItem> => {
  const [result] = await connection.query<ResultSetHeader>(
    'UPDATE MENU_ITEM SET category_id = ?, name = ?, description = ?, price = ?, image = ?, available = ? WHERE id = ?',
    [
      input.category_id,
      input.name,
      input.description,
      input.price,
      input.image,
      input.available,
      id,
    ]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Nem található a menüben');
  }
  return {
    id: Number(id),
    category_id: input.category_id,
    name: input.name,
    description: input.description ?? null,
    price: input.price,
    image: input.image ?? null,
    available: input.available ?? true,
  };
};

export const deleteMenuItem = async (id: number | string): Promise<void> => {
  const [result] = await connection.query<ResultSetHeader>(
    'DELETE FROM MENU_ITEM WHERE id = ?',
    [id]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Nem található a menüben');
  }
};

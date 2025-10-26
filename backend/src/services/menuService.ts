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

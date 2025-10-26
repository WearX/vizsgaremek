import connection from '../db';
import { RowDataPacket } from 'mysql2';

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export const listCategories = async (): Promise<Category[]> => {
  const [rows] = await connection.query<RowDataPacket[]>('SELECT * FROM CATEGORY ORDER BY id');
  return rows as Category[];
};

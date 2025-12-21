import connection from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { ServiceError } from './errors';

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export const listCategories = async (): Promise<Category[]> => {
  const [rows] = await connection.query<RowDataPacket[]>('SELECT * FROM CATEGORY ORDER BY id');
  return rows as Category[];
};

export const createCategory = async (
  name: string,
  description: string | null
): Promise<Category> => {
  const [result] = await connection.query<ResultSetHeader>(
    'INSERT INTO CATEGORY (name, description) VALUES (?, ?)',
    [name, description]
  );
  return { id: result.insertId, name, description };
};

export const updateCategory = async (
  id: number | string,
  name: string,
  description: string | null
): Promise<Category> => {
  const [result] = await connection.query<ResultSetHeader>(
    'UPDATE CATEGORY SET name = ?, description = ? WHERE id = ?',
    [name, description, id]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Nem található');
  }
  return { id: Number(id), name, description };
};

export const deleteCategory = async (id: number | string): Promise<void> => {
  const [result] = await connection.query<ResultSetHeader>(
    'DELETE FROM CATEGORY WHERE id = ?',
    [id]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Nem található');
  }
};

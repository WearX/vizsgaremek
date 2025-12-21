import connection from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { ServiceError } from './errors';

export interface RestaurantInfo {
  id: number;
  address: string;
  phone: string;
  email: string;
  openhours: string;
}

export const getRestaurantInfo = async (): Promise<RestaurantInfo> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM RESTAURANT_INFO LIMIT 1'
  );
  if (rows.length === 0) {
    throw new ServiceError(404, 'Étterem információ nem található');
  }
  return rows[0] as RestaurantInfo;
};

export const updateRestaurantInfo = async (
  address: string,
  phone: string,
  email: string,
  openhours: string
): Promise<RestaurantInfo> => {
  const [result] = await connection.query<ResultSetHeader>(
    'UPDATE RESTAURANT_INFO SET address = ?, phone = ?, email = ?, openhours = ? WHERE id = (SELECT id FROM (SELECT id FROM RESTAURANT_INFO LIMIT 1) as t)',
    [address, phone, email, openhours]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Nem sikerült frissíteni');
  }
  const [rows] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM RESTAURANT_INFO LIMIT 1'
  );
  return rows[0] as RestaurantInfo;
};

import connection from '../db';
import { RowDataPacket } from 'mysql2';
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

import connection from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { ServiceError } from './errors';

export const VALID_TABLE_STATUSES = [
  'available',
  'occupied',
  'reserved',
  'out_of_service',
] as const;

export type TableStatus = (typeof VALID_TABLE_STATUSES)[number];

export const isValidTableStatus = (status: string): status is TableStatus =>
  (VALID_TABLE_STATUSES as readonly string[]).includes(status);

export interface TableRow {
  id: number;
  table_number: number;
  capacity: number;
  status: string;
  x_pos: number;
  y_pos: number;
  width: number;
  height: number;
  type: string;
}

export interface TableInput {
  table_number: number;
  capacity: number;
  status?: string;
  x_pos?: number;
  y_pos?: number;
  width?: number;
  height?: number;
  type?: string;
}

export const DEFAULT_TABLE: Omit<TableInput, 'table_number' | 'capacity'> = {
  status: 'available',
  x_pos: 0,
  y_pos: 0,
  width: 60,
  height: 60,
  type: 'table',
};

export const listTables = async (): Promise<TableRow[]> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM `TABLE` ORDER BY table_number ASC'
  );
  return rows as TableRow[];
};

export const getTableById = async (id: number | string): Promise<TableRow> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM `TABLE` WHERE id = ?',
    [id]
  );
  if (rows.length === 0) {
    throw new ServiceError(404, 'Asztal nem található');
  }
  return rows[0] as TableRow;
};

export const updateTableStatus = async (
  id: number | string,
  status: string
): Promise<void> => {
  if (!status) {
    throw new ServiceError(400, 'Státusz megadása kötelező');
  }
  if (!isValidTableStatus(status)) {
    throw new ServiceError(400, 'Érvénytelen státusz');
  }
  const [result] = await connection.query<ResultSetHeader>(
    'UPDATE `TABLE` SET status = ? WHERE id = ?',
    [status, id]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Asztal nem található');
  }
};

export const createTable = async (input: TableInput): Promise<TableRow> => {
  if (!input.table_number || !input.capacity) {
    throw new ServiceError(400, 'Asztalszám és kapacitás megadása kötelező');
  }

  const [existing] = await connection.query<RowDataPacket[]>(
    'SELECT id FROM `TABLE` WHERE table_number = ?',
    [input.table_number]
  );
  if (existing.length > 0) {
    throw new ServiceError(400, 'Ez az asztalszám már foglalt');
  }

  const merged = {
    ...DEFAULT_TABLE,
    ...input,
  };

  const [result] = await connection.query<ResultSetHeader>(
    'INSERT INTO `TABLE` (table_number, capacity, status, x_pos, y_pos, width, height, type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      merged.table_number,
      merged.capacity,
      merged.status,
      merged.x_pos,
      merged.y_pos,
      merged.width,
      merged.height,
      merged.type,
    ]
  );

  return {
    id: result.insertId,
    table_number: merged.table_number!,
    capacity: merged.capacity!,
    status: merged.status!,
    x_pos: merged.x_pos!,
    y_pos: merged.y_pos!,
    width: merged.width!,
    height: merged.height!,
    type: merged.type!,
  };
};

// Szamot vagy null-t ad vissza: false ha nem hasznalhato
const pickNumber = (value: unknown, fallback: number): number => {
  if (value === undefined || value === null) return fallback;
  const num = Number(value);
  if (Number.isNaN(num)) return fallback;
  return num;
};

export const updateTablePosition = async (
  id: number | string,
  updates: Partial<Pick<TableRow, 'x_pos' | 'y_pos' | 'width' | 'height' | 'table_number' | 'capacity'>>
): Promise<TableRow> => {
  const [current] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM `TABLE` WHERE id = ?',
    [id]
  );
  if (current.length === 0) {
    throw new ServiceError(404, 'Asztal nem található');
  }
  const table = current[0] as TableRow;

  const final_x = pickNumber(updates.x_pos, table.x_pos);
  const final_y = pickNumber(updates.y_pos, table.y_pos);
  const final_w = pickNumber(updates.width, table.width);
  const final_h = pickNumber(updates.height, table.height);
  const final_num = pickNumber(updates.table_number, table.table_number);
  const final_cap = pickNumber(updates.capacity, table.capacity);

  await connection.query<ResultSetHeader>(
    'UPDATE `TABLE` SET x_pos = ?, y_pos = ?, width = ?, height = ?, table_number = ?, capacity = ? WHERE id = ?',
    [final_x, final_y, final_w, final_h, final_num, final_cap, id]
  );

  return {
    ...table,
    x_pos: final_x,
    y_pos: final_y,
    width: final_w,
    height: final_h,
    table_number: final_num,
    capacity: final_cap,
  };
};

export const deleteTable = async (id: number | string): Promise<void> => {
  const [result] = await connection.query<ResultSetHeader>(
    'DELETE FROM `TABLE` WHERE id = ?',
    [id]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Asztal nem található');
  }
};

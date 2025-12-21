import bcrypt from 'bcryptjs';
import connection from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { ServiceError } from './errors';

const BCRYPT_ROUNDS = 10;

let isActiveColumnChecked = false;

export const __resetColumnCache = () => {
  isActiveColumnChecked = false;
};

export const ensureIsActiveColumn = async (): Promise<void> => {
  if (isActiveColumnChecked) return;
  try {
    const [columns] = await connection.query<RowDataPacket[]>(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'EMPLOYEE' AND COLUMN_NAME = 'is_active'`
    );
    if ((columns as any[]).length === 0) {
      await connection.query('ALTER TABLE EMPLOYEE ADD COLUMN is_active BOOLEAN DEFAULT TRUE');
      await connection.query('UPDATE EMPLOYEE SET is_active = TRUE WHERE is_active IS NULL');
    }
    isActiveColumnChecked = true;
  } catch (error) {
    console.error('Error ensuring is_active column:', error);
  }
};

export interface Employee {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

export interface EmployeeInput {
  email: string;
  password: string;
  full_name: string;
  role: string;
  is_active?: boolean;
}

export interface EmployeeUpdate {
  email: string;
  full_name: string;
  role: string;
  is_active: unknown;
  password?: string;
}

// "0", 0, false, "false" ertekek false-ra mapeljen, minden mas 1
export const normalizeActive = (value: unknown): 0 | 1 => {
  if (value === false || value === 0 || value === '0' || value === 'false') {
    return 0;
  }
  return 1;
};

export const listEmployees = async (): Promise<Employee[]> => {
  await ensureIsActiveColumn();
  try {
    const [rows] = await connection.query<RowDataPacket[]>(
      'SELECT id, email, full_name, role, is_active FROM EMPLOYEE'
    );
    return (rows as any[]).map(row => ({
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      role: row.role,
      is_active: row.is_active === null ? true : Boolean(row.is_active),
    }));
  } catch (error) {
    console.error('listEmployees error:', error);
    const [rows] = await connection.query<RowDataPacket[]>(
      'SELECT id, email, full_name, role FROM EMPLOYEE'
    );
    return (rows as any[]).map(row => ({
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      role: row.role,
      is_active: true,
    }));
  }
};

export const createEmployee = async (input: EmployeeInput): Promise<Employee> => {
  const { email, password, full_name, role, is_active } = input;
  if (!email || !password || !full_name || !role) {
    throw new ServiceError(400, 'Minden mező kitöltése kötelező');
  }

  await ensureIsActiveColumn();

  const [existing] = await connection.query<RowDataPacket[]>(
    'SELECT id FROM EMPLOYEE WHERE email = ?',
    [email]
  );
  if (existing.length > 0) {
    throw new ServiceError(400, 'Az email cím már foglalt');
  }

  const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
  const hashedPassword = await bcrypt.hash(password, salt);
  const activeStatus = is_active !== undefined ? (is_active ? 1 : 0) : 1;

  const [result] = await connection.query<ResultSetHeader>(
    'INSERT INTO EMPLOYEE (email, password, full_name, role, is_active) VALUES (?, ?, ?, ?, ?)',
    [email, hashedPassword, full_name, role, activeStatus]
  );

  return {
    id: result.insertId,
    email,
    full_name,
    role,
    is_active: Boolean(activeStatus),
  };
};

export const updateEmployee = async (
  id: number | string,
  update: EmployeeUpdate
): Promise<Employee> => {
  await ensureIsActiveColumn();

  const activeValue = normalizeActive(update.is_active);
  let affectedRows = 0;

  if (update.password && update.password.length > 0) {
    const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
    const hashedPassword = await bcrypt.hash(update.password, salt);
    const [result] = await connection.query<ResultSetHeader>(
      'UPDATE EMPLOYEE SET email = ?, full_name = ?, role = ?, is_active = ?, password = ? WHERE id = ?',
      [update.email, update.full_name, update.role, activeValue, hashedPassword, id]
    );
    affectedRows = result.affectedRows;
  } else {
    const [result] = await connection.query<ResultSetHeader>(
      'UPDATE EMPLOYEE SET email = ?, full_name = ?, role = ?, is_active = ? WHERE id = ?',
      [update.email, update.full_name, update.role, activeValue, id]
    );
    affectedRows = result.affectedRows;
  }

  if (affectedRows === 0) {
    throw new ServiceError(404, 'Dolgozó nem található');
  }

  const [rows] = await connection.query<RowDataPacket[]>(
    'SELECT id, email, full_name, role, is_active FROM EMPLOYEE WHERE id = ?',
    [id]
  );

  if (rows.length > 0) {
    const row = rows[0];
    return {
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      role: row.role,
      is_active: row.is_active === 1 || row.is_active === true,
    };
  }

  return {
    id: Number(id),
    email: update.email,
    full_name: update.full_name,
    role: update.role,
    is_active: activeValue === 1,
  };
};

export const deleteEmployee = async (id: number | string): Promise<void> => {
  const [result] = await connection.query<ResultSetHeader>(
    'DELETE FROM EMPLOYEE WHERE id = ?',
    [id]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Dolgozó nem található');
  }
};

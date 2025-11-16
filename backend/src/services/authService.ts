import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { RowDataPacket } from 'mysql2';
import connection from '../db';
import config from '../config/config';
import { ServiceError } from './errors';

interface EmployeeRow extends RowDataPacket {
  id: number;
  email: string;
  password: string;
  full_name: string;
  role: string;
}

export interface LoginResult {
  token: string;
  user: { id: number; email: string; full_name: string; role: string };
}

const BCRYPT_ROUNDS = 10;
const TOKEN_EXPIRY = '8h';

export const isBcryptHash = (value: string): boolean => {
  return /^\$2[aby]\$\d{2}\$/.test(value) && value.length >= 50;
};

export const authenticate = async (email: string, password: string): Promise<LoginResult> => {
  if (!email || !password) {
    throw new ServiceError(400, 'Hiányzó email vagy jelszó');
  }

  const [rows] = await connection.query<EmployeeRow[]>(
    'SELECT * FROM EMPLOYEE WHERE email = ?',
    [email]
  );

  if (rows.length === 0) {
    throw new ServiceError(401, 'Hibás email vagy jelszó');
  }

  const user = rows[0];
  const storedIsBcrypt = isBcryptHash(user.password);

  const isMatch = storedIsBcrypt
    ? await bcrypt.compare(password, user.password)
    : password === user.password;

  if (!isMatch) {
    throw new ServiceError(401, 'Hibás email vagy jelszó');
  }

  // Legacy plaintext jelszavak upgradelese bcrypt-re
  if (!storedIsBcrypt) {
    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await connection.query('UPDATE EMPLOYEE SET password = ? WHERE id = ?', [
      hashedPassword,
      user.id,
    ]);
  }

  const token = jwt.sign(
    { id: user.id, role: user.role, name: user.full_name },
    config.jwtSecret,
    { expiresIn: TOKEN_EXPIRY }
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    },
  };
};

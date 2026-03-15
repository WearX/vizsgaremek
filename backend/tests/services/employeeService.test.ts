import bcrypt from 'bcryptjs';

const mockPoolQuery = jest.fn();

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: jest.fn(),
  },
}));

import * as employeeService from '../../src/services/employeeService';

const mockColumnExists = () => {
  mockPoolQuery.mockResolvedValueOnce([[{ COLUMN_NAME: 'is_active' }], []]);
};

describe('employeeService', () => {
  beforeEach(() => {
    mockPoolQuery.mockReset();
    employeeService.__resetColumnCache();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it('normalizeActive: false/0/"0"/"false" -> 0, mas -> 1', () => {
    expect(employeeService.normalizeActive(false)).toBe(0);
    expect(employeeService.normalizeActive('false')).toBe(0);
    expect(employeeService.normalizeActive(true)).toBe(1);
    expect(employeeService.normalizeActive(undefined)).toBe(1);
  });

  it('ensureIsActiveColumn: ALTER-t futtat ha a column hianyzik', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);

    await employeeService.ensureIsActiveColumn();
    expect(mockPoolQuery.mock.calls[1][0]).toContain('ALTER TABLE EMPLOYEE');
  });

  it('listEmployees: boolean-na alakit, null -> true', async () => {
    mockColumnExists();
    mockPoolQuery.mockResolvedValueOnce([
      [
        { id: 1, email: 'a', full_name: 'A', role: 'admin',  is_active: 1 },
        { id: 2, email: 'b', full_name: 'B', role: 'waiter', is_active: 0 },
        { id: 3, email: 'c', full_name: 'C', role: 'chef',   is_active: null },
      ],
      [],
    ]);

    const result = await employeeService.listEmployees();
    expect(result[0].is_active).toBe(true);
    expect(result[1].is_active).toBe(false);
    expect(result[2].is_active).toBe(true);
  });

  it('createEmployee: 400 ha hianyzik egy mezo', async () => {
    await expect(employeeService.createEmployee({
      email: '', password: 'p', full_name: 'N', role: 'waiter',
    })).rejects.toMatchObject({ status: 400 });
  });

  it('createEmployee: 400 ha az email foglalt', async () => {
    mockColumnExists();
    mockPoolQuery.mockResolvedValueOnce([[{ id: 1 }], []]);
    await expect(employeeService.createEmployee({
      email: 'n@e', password: 'p', full_name: 'N', role: 'waiter',
    })).rejects.toMatchObject({ status: 400 });
  });

  it('createEmployee: bcrypt-tel hash-el', async () => {
    mockColumnExists();
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    mockPoolQuery.mockResolvedValueOnce([{ insertId: 33 }, []]);

    await employeeService.createEmployee({
      email: 'n@e', password: 'pw', full_name: 'N', role: 'waiter',
    });
    const hash = mockPoolQuery.mock.calls[2][1][1];
    await expect(bcrypt.compare('pw', hash)).resolves.toBe(true);
  });

  it('updateEmployee: jelszoval bcrypt-tel hash-eli', async () => {
    mockColumnExists();
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);
    mockPoolQuery.mockResolvedValueOnce([
      [{ id: 5, email: 'x@y', full_name: 'X', role: 'chef', is_active: 1 }], [],
    ]);

    await employeeService.updateEmployee(5, {
      email: 'x@y', full_name: 'X', role: 'chef', is_active: true, password: 'newpw',
    });
    const hash = mockPoolQuery.mock.calls[1][1][4];
    await expect(bcrypt.compare('newpw', hash)).resolves.toBe(true);
  });

  it('deleteEmployee: 404 ha nincs', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(employeeService.deleteEmployee(99)).rejects.toMatchObject({ status: 404 });
  });
});

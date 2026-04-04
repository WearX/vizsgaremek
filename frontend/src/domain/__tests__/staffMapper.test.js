import { describe, it, expect } from 'vitest';
import {
  mapBackendEmployeeToFrontend,
  transformStaffData,
  toCreatePayload,
  toUpdatePayload,
} from '../staffMapper';

describe('staffMapper.mapBackendEmployeeToFrontend', () => {
  it('a full_name-t hasznalja, ha van', () => {
    expect(mapBackendEmployeeToFrontend({
      id: 1, full_name: 'Kovacs Anna', email: 'anna@x', role: 'waiter', is_active: 1,
    })).toEqual({ id: 1, name: 'Kovacs Anna', email: 'anna@x', role: 'waiter', status: 'active' });
  });

  it('N/A fallback hianyzo mezoknek', () => {
    const result = mapBackendEmployeeToFrontend({ id: 2 });
    expect(result.name).toBe('N/A');
    expect(result.email).toBe('N/A');
    expect(result.role).toBe('waiter');
  });

  it('is_active=0 vagy false -> inactive', () => {
    expect(mapBackendEmployeeToFrontend({ id: 1, is_active: 0 }).status).toBe('inactive');
    expect(mapBackendEmployeeToFrontend({ id: 1, is_active: false }).status).toBe('inactive');
    expect(mapBackendEmployeeToFrontend({ id: 1, is_active: null }).status).toBe('active');
    expect(mapBackendEmployeeToFrontend({ id: 1, is_active: true }).status).toBe('active');
  });

  it('employee_id vagy name mezokre is visszaesik', () => {
    const result = mapBackendEmployeeToFrontend({
      employee_id: 7, name: 'Legacy', email: 'l@x', role: 'chef',
    });
    expect(result.id).toBe(7);
    expect(result.name).toBe('Legacy');
  });
});

describe('staffMapper.transformStaffData', () => {
  it('nem tomb bemenetre ures listat ad', () => {
    expect(transformStaffData(null)).toEqual([]);
  });

  it('mappeli az osszes elemet', () => {
    const result = transformStaffData([
      { id: 1, full_name: 'A', role: 'admin', email: 'a@x', is_active: 1 },
      { id: 2, full_name: 'B', role: 'waiter', email: 'b@x', is_active: 0 },
    ]);
    expect(result).toHaveLength(2);
    expect(result[0].status).toBe('active');
    expect(result[1].status).toBe('inactive');
  });
});

describe('staffMapper.toCreatePayload', () => {
  it('a frontend form-ot backend payloadda alakitja', () => {
    expect(toCreatePayload({
      fullName: 'A B', email: 'a@b', role: 'admin',
      status: 'active', password: 'pw',
    })).toEqual({
      full_name: 'A B', email: 'a@b', role: 'admin',
      is_active: true, password: 'pw',
    });
  });

  it('inactive status false-t ad', () => {
    expect(toCreatePayload({
      fullName: 'A B', email: 'a@b', role: 'admin',
      status: 'inactive', password: 'pw',
    }).is_active).toBe(false);
  });
});

describe('staffMapper.toUpdatePayload', () => {
  it('jelszo nelkul nem ad password mezot', () => {
    const payload = toUpdatePayload({
      fullName: 'A', email: 'a@b', role: 'chef',
      status: 'active', password: '',
    });
    expect(payload).toEqual({
      full_name: 'A', email: 'a@b', role: 'chef', is_active: true,
    });
    expect(payload.password).toBeUndefined();
  });

  it('megadott jelszot tovabbit', () => {
    const payload = toUpdatePayload({
      fullName: 'A', email: 'a@b', role: 'chef',
      status: 'inactive', password: 'newpw',
    });
    expect(payload.password).toBe('newpw');
    expect(payload.is_active).toBe(false);
  });
});

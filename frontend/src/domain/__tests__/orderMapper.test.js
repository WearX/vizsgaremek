import { describe, it, expect } from 'vitest';
import {
  mapBackendStatusToFrontend,
  formatHuf,
  formatOrderTime,
  joinOrderItems,
  transformOrder,
  transformOrders,
} from '../orderMapper';

describe('orderMapper.mapBackendStatusToFrontend', () => {
  it('served/completed/delivered -> completed', () => {
    expect(mapBackendStatusToFrontend('served')).toBe('completed');
    expect(mapBackendStatusToFrontend('completed')).toBe('completed');
    expect(mapBackendStatusToFrontend('delivered')).toBe('completed');
  });

  it('preparing/ready -> inProgress', () => {
    expect(mapBackendStatusToFrontend('preparing')).toBe('inProgress');
    expect(mapBackendStatusToFrontend('ready')).toBe('inProgress');
  });

  it('cancelled megmarad', () => {
    expect(mapBackendStatusToFrontend('cancelled')).toBe('cancelled');
  });

  it('minden mas es pending -> waiting', () => {
    expect(mapBackendStatusToFrontend('pending')).toBe('waiting');
    expect(mapBackendStatusToFrontend('ismeretlen')).toBe('waiting');
  });
});

describe('orderMapper.formatHuf', () => {
  it('magyar thousands separator', () => {
    expect(formatHuf(1234567)).toMatch(/Ft$/);
    expect(formatHuf(1000)).toContain('1');
  });

  it('null vagy nem szam 0', () => {
    expect(formatHuf(null)).toBe('0 Ft');
    expect(formatHuf(undefined)).toBe('0 Ft');
    expect(formatHuf('abc')).toBe('0 Ft');
  });
});

describe('orderMapper.formatOrderTime', () => {
  it('N/A ha nincs datum', () => {
    expect(formatOrderTime(null)).toBe('N/A');
    expect(formatOrderTime(undefined)).toBe('N/A');
  });

  it('N/A ervenytelen datumra', () => {
    expect(formatOrderTime('not a date')).toBe('N/A');
  });

  it('valid datumra hh:mm formatban', () => {
    const time = formatOrderTime('2025-03-10T14:30:00Z');
    expect(time).toMatch(/^\d{1,2}:\d{2}$/);
  });
});

describe('orderMapper.joinOrderItems', () => {
  it('ures vagy undefined listara N/A', () => {
    expect(joinOrderItems(null)).toBe('N/A');
    expect(joinOrderItems([])).toBe('N/A');
  });

  it('sszevonja a nev/item_name mezoket', () => {
    expect(joinOrderItems([{ name: 'Pizza' }, { item_name: 'Sor' }])).toBe('Pizza, Sor');
  });
});

describe('orderMapper.transformOrder', () => {
  it('minden mezot helyesen kepez le', () => {
    const result = transformOrder({
      id: 1, table_number: 5, waiter_name: 'Anna',
      ordered_at: '2025-03-10T14:00:00Z',
      items: [{ name: 'Pizza' }, { name: 'Sor' }],
      total_amount: 3000, status: 'preparing',
    });
    expect(result.id).toBe(1);
    expect(result.table).toBe(5);
    expect(result.waiter).toBe('Anna');
    expect(result.items).toBe('Pizza, Sor');
    expect(result.status).toBe('inProgress');
    expect(result.total).toMatch(/Ft$/);
  });

  it('fallback mezokre is mukodik', () => {
    const result = transformOrder({
      order_id: 99, table_id: 3, employee_name: 'B',
      created_at: '2025-03-10T14:00:00Z',
      total_amount: null, status: 'pending',
    });
    expect(result.id).toBe(99);
    expect(result.table).toBe(3);
    expect(result.waiter).toBe('B');
    expect(result.items).toBe('N/A');
    expect(result.status).toBe('waiting');
  });
});

describe('orderMapper.transformOrders', () => {
  it('nem tomb bemenetre ures listat ad', () => {
    expect(transformOrders(null)).toEqual([]);
  });

  it('minden elemet atalakit', () => {
    const result = transformOrders([
      { id: 1, status: 'served' },
      { id: 2, status: 'pending' },
    ]);
    expect(result).toHaveLength(2);
    expect(result[0].status).toBe('completed');
    expect(result[1].status).toBe('waiting');
  });
});

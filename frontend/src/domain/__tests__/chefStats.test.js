import { describe, it, expect } from 'vitest';
import {
  filterActiveKitchenOrders,
  isOrderFromDay,
  computeKitchenStats,
  KITCHEN_DONE_STATUSES,
} from '../chefStats';

describe('chefStats.filterActiveKitchenOrders', () => {
  it('nem tombre ures listat ad', () => {
    expect(filterActiveKitchenOrders(null)).toEqual([]);
  });

  it('kiszuri a lezart rendeleseket (served/cancelled/completed)', () => {
    const orders = [
      { id: 1, status: 'pending' },
      { id: 2, status: 'preparing' },
      { id: 3, status: 'ready' },
      { id: 4, status: 'served' },
      { id: 5, status: 'cancelled' },
      { id: 6, status: 'completed' },
    ];
    const result = filterActiveKitchenOrders(orders);
    expect(result.map(o => o.id)).toEqual([1, 2, 3]);
  });

  it('KITCHEN_DONE_STATUSES a servered/cancelled/completed', () => {
    expect(KITCHEN_DONE_STATUSES).toEqual(['served', 'cancelled', 'completed']);
  });
});

describe('chefStats.isOrderFromDay', () => {
  const ref = new Date('2025-03-10T15:00:00Z');

  it('datum nelkul false', () => {
    expect(isOrderFromDay({}, ref)).toBe(false);
  });

  it('ervenytelen datumra false', () => {
    expect(isOrderFromDay({ ordered_at: 'not a date' }, ref)).toBe(false);
  });

  it('ha ordered_at ugyanazon a napon, true', () => {
    expect(isOrderFromDay({ ordered_at: '2025-03-10T18:00:00Z' }, ref)).toBe(true);
  });

  it('ha csak created_at van, azt hasznalja', () => {
    expect(isOrderFromDay({ created_at: '2025-03-10T06:00:00Z' }, ref)).toBe(true);
  });

  it('mas napra false', () => {
    expect(isOrderFromDay({ ordered_at: '2025-03-08T12:00:00Z' }, ref)).toBe(false);
  });
});

describe('chefStats.computeKitchenStats', () => {
  const now = new Date('2025-03-10T12:00:00Z');

  it('ures bemenetre minden 0', () => {
    expect(computeKitchenStats([], now)).toEqual({
      pending: 0, preparing: 0, ready: 0, completed: 0,
    });
  });

  it('aktiv es ma lezart rendeleseket kulon szamol', () => {
    const orders = [
      { id: 1, status: 'pending' },
      { id: 2, status: 'preparing' },
      { id: 3, status: 'preparing' },
      { id: 4, status: 'ready' },
      { id: 5, status: 'served',   ordered_at: '2025-03-10T08:00:00Z' },  // ma
      { id: 6, status: 'completed', ordered_at: '2025-03-10T09:00:00Z' }, // ma
      { id: 7, status: 'served',    ordered_at: '2025-03-09T10:00:00Z' }, // tegnap
      { id: 8, status: 'cancelled', ordered_at: '2025-03-10T10:00:00Z' }, // ma, de cancelled
    ];
    expect(computeKitchenStats(orders, now)).toEqual({
      pending: 1, preparing: 2, ready: 1, completed: 2,
    });
  });

  it('null bemenetet biztonsagosan kezel', () => {
    expect(computeKitchenStats(null, now).pending).toBe(0);
  });
});

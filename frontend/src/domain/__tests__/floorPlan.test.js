import { describe, it, expect } from 'vitest';
import {
  snapToGrid,
  snapSize,
  nextTableNumber,
  buildNewElement,
  buildTablePatch,
  MIN_TABLE_SIZE,
  WALL_NUMBER_OFFSET,
} from '../floorPlan';

describe('floorPlan.snapToGrid', () => {
  it('a gridhez igazitja az erteket', () => {
    expect(snapToGrid(37, 20)).toBe(40);
    expect(snapToGrid(41, 20)).toBe(40);
    expect(snapToGrid(50, 20)).toBe(60);
  });

  it('negativ erteket 0-ra var', () => {
    expect(snapToGrid(-10, 20)).toBe(0);
  });

  it('0 vagy negativ gridSize eseten csak min 0-ra var', () => {
    expect(snapToGrid(-5, 0)).toBe(0);
    expect(snapToGrid(50, 0)).toBe(50);
  });
});

describe('floorPlan.snapSize', () => {
  it('a gridhez igazitja es min MIN_TABLE_SIZE', () => {
    expect(snapSize(30, 20)).toBe(40);
    expect(snapSize(5, 20)).toBe(MIN_TABLE_SIZE);
  });

  it('nulla/negativ gridSize eseten is min MIN_TABLE_SIZE', () => {
    expect(snapSize(10, 0)).toBe(MIN_TABLE_SIZE);
    expect(snapSize(100, 0)).toBe(100);
  });
});

describe('floorPlan.nextTableNumber', () => {
  it('ures listara 1', () => {
    expect(nextTableNumber([])).toBe(1);
    expect(nextTableNumber(null)).toBe(1);
  });

  it('csak table tipust szamol', () => {
    expect(nextTableNumber([
      { type: 'table', table_number: 3 },
      { type: 'wall',  table_number: 1000 },
      { type: 'table', table_number: 5 },
    ])).toBe(6);
  });

  it('csak fal van, akkor 1', () => {
    expect(nextTableNumber([
      { type: 'wall', table_number: 1000 },
    ])).toBe(1);
  });

  it('nem szam table_number eseten 0-val szamol', () => {
    // ['abc' → NaN → 0], 'invalid' is ignored via || 0
    expect(nextTableNumber([
      { type: 'table', table_number: 'abc' },
      { type: 'table', table_number: 3 },
    ])).toBe(4);
  });
});

describe('floorPlan.buildNewElement', () => {
  it('asztal: 4 fo kapacitas, 80x80 meret', () => {
    const element = buildNewElement('table', []);
    expect(element).toEqual({
      table_number: 1, capacity: 4, type: 'table',
      x_pos: 40, y_pos: 40, width: 80, height: 80, status: 'available',
    });
  });

  it('fal: kapacitas 1, 200x20 meret es offset-elt szam', () => {
    const tables = [{ type: 'table' }, { type: 'table' }];
    const element = buildNewElement('wall', tables);
    expect(element.table_number).toBe(WALL_NUMBER_OFFSET + 2);
    expect(element.width).toBe(200);
    expect(element.height).toBe(20);
    expect(element.capacity).toBe(1);
  });

  it('asztal a legnagyobb szam + 1 lesz', () => {
    const tables = [{ type: 'table', table_number: 7 }];
    expect(buildNewElement('table', tables).table_number).toBe(8);
  });

  it('nem tomb tables eseten sem dob hibat', () => {
    expect(() => buildNewElement('table', null)).not.toThrow();
    expect(buildNewElement('table', null).table_number).toBe(1);
  });
});

describe('floorPlan.buildTablePatch', () => {
  it('csak a pozicio + meret + szam + kapacitas mezoket adja', () => {
    const table = {
      id: 1, status: 'occupied', type: 'table',
      x_pos: 10, y_pos: 20, width: 80, height: 80,
      table_number: 3, capacity: 4,
    };
    const patch = buildTablePatch(table);
    expect(patch).toEqual({
      x_pos: 10, y_pos: 20, width: 80, height: 80,
      table_number: 3, capacity: 4,
    });
    expect(patch.id).toBeUndefined();
    expect(patch.status).toBeUndefined();
  });
});

// Üzleti logika: alaprajz szerkesztő - snap, új elem, pozíció patch.

export const MIN_TABLE_SIZE = 20;
export const WALL_NUMBER_OFFSET = 1000;

/**
 * Gridhez igazít egy értéket, minimum 0-ra vágva.
 */
export const snapToGrid = (value, gridSize) => {
  if (!gridSize || gridSize <= 0) return Math.max(0, value);
  return Math.max(0, Math.round(value / gridSize) * gridSize);
};

/**
 * Méretet igazít a gridhez a MIN_TABLE_SIZE-ra vágva.
 */
export const snapSize = (value, gridSize) => {
  if (!gridSize || gridSize <= 0) return Math.max(MIN_TABLE_SIZE, value);
  return Math.max(MIN_TABLE_SIZE, Math.round(value / gridSize) * gridSize);
};

/**
 * A következő asztalszám (max + 1). Csak a "table" típusú elemek számítanak.
 */
export const nextTableNumber = (tables) => {
  if (!Array.isArray(tables) || tables.length === 0) return 1;
  const numbers = tables
    .filter((t) => t.type === 'table')
    .map((t) => Number(t.table_number) || 0);
  if (numbers.length === 0) return 1;
  return Math.max(...numbers) + 1;
};

/**
 * Új floor plan elem payload (asztal vagy fal).
 */
export const buildNewElement = (type, tables) => {
  const list = Array.isArray(tables) ? tables : [];
  return {
    table_number: type === 'wall' ? WALL_NUMBER_OFFSET + list.length : nextTableNumber(list),
    capacity: type === 'wall' ? 1 : 4,
    type,
    x_pos: 40,
    y_pos: 40,
    width: type === 'wall' ? 200 : 80,
    height: type === 'wall' ? 20 : 80,
    status: 'available',
  };
};

/**
 * Pozíció + méret patch összeállítása - csak azokat a mezőket adja,
 * amikre a backendnek szüksége van.
 */
export const buildTablePatch = (table) => ({
  x_pos: table.x_pos,
  y_pos: table.y_pos,
  width: table.width,
  height: table.height,
  table_number: table.table_number,
  capacity: table.capacity,
});

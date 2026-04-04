// Üzleti logika: konyha (szakács) dashboard.

export const KITCHEN_DONE_STATUSES = ['served', 'cancelled', 'completed'];

/**
 * Az aktív (nem lezárt) rendeléseket adja vissza.
 */
export const filterActiveKitchenOrders = (orders) => {
  if (!Array.isArray(orders)) return [];
  return orders.filter((o) => !KITCHEN_DONE_STATUSES.includes(o.status));
};

/**
 * Ellenőrzi, hogy egy rendelés a megadott napon lett-e leadva (ordered_at vagy created_at alapján).
 * @param {Object} order
 * @param {Date} referenceDate
 */
export const isOrderFromDay = (order, referenceDate) => {
  const dateStr = order.ordered_at || order.created_at;
  if (!dateStr) return false;
  const orderDate = new Date(dateStr);
  if (Number.isNaN(orderDate.getTime())) return false;
  return orderDate.toDateString() === referenceDate.toDateString();
};

/**
 * Konyha dashboard stats. Megkapja az összes rendelést; a mai teljesített rendeléseket
 * a completed mezőbe teszi.
 * @param {Array} allOrders
 * @param {Date} now - a "mai nap" referencia
 */
export const computeKitchenStats = (allOrders, now = new Date()) => {
  const orders = Array.isArray(allOrders) ? allOrders : [];
  const active = filterActiveKitchenOrders(orders);

  const pending = active.filter((o) => o.status === 'pending').length;
  const preparing = active.filter((o) => o.status === 'preparing').length;
  const ready = active.filter((o) => o.status === 'ready').length;

  const completed = orders.filter(
    (o) =>
      isOrderFromDay(o, now) &&
      (o.status === 'served' || o.status === 'completed')
  ).length;

  return { pending, preparing, ready, completed };
};

// Üzleti logika: backend rendelés -> frontend megjelenítéshez.

/**
 * A backend rendelés státuszt a frontend által használt magas szintű állapotra képezi le.
 */
export const mapBackendStatusToFrontend = (status) => {
  if (status === 'served' || status === 'completed' || status === 'delivered') return 'completed';
  if (status === 'preparing' || status === 'ready') return 'inProgress';
  if (status === 'cancelled') return 'cancelled';
  return 'waiting';
};

/**
 * Formázza az összeget magyar formátumban.
 */
export const formatHuf = (amount) => `${(Number(amount) || 0).toLocaleString('hu-HU')} Ft`;

/**
 * Formázza a rendelés időt (hh:mm).
 */
export const formatOrderTime = (dateInput) => {
  if (!dateInput) return 'N/A';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' });
};

/**
 * A rendelés tételek neveit egy stringbe fűzi.
 */
export const joinOrderItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) return 'N/A';
  return items.map((item) => item.name || item.item_name).join(', ');
};

/**
 * Egy backend rendelést a táblázatban megjelenítendő formára alakít.
 */
export const transformOrder = (order) => ({
  id: order.id || order.order_id,
  table: order.table_number || order.table_id || 'N/A',
  items: joinOrderItems(order.items),
  waiter: order.waiter_name || order.employee_name || 'N/A',
  time: formatOrderTime(order.ordered_at || order.created_at),
  total: formatHuf(order.total_amount),
  status: mapBackendStatusToFrontend(order.status),
});

/**
 * Több rendelés transzformálása (null-safe).
 */
export const transformOrders = (data) => {
  if (!Array.isArray(data)) return [];
  return data.map(transformOrder);
};

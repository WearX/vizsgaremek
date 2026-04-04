// Üzleti logika: pincér dashboard stats/szűrések.
// Tisztán JS - nincs React függőség.

export const ACTIVE_ORDER_STATUSES = ['pending', 'preparing', 'ready'];
export const BILLABLE_ORDER_STATUSES = ['ready', 'served'];
export const OCCUPIED_TABLE_STATUSES = ['occupied', 'reserved'];

/**
 * Kiszűri csak azokat a rendeléseket, amik a bejelentkezett pincéréi.
 * @param {Array} orders - összes rendelés
 * @param {number} userId - a pincér id-je
 */
export const filterWaiterOrders = (orders, userId) => {
  if (!Array.isArray(orders)) return [];
  return orders.filter(
    (order) => order.waiter_id === userId || order.employee_id === userId
  );
};

/**
 * Kiszámolja a stats objektumot a pincér dashboardhoz.
 * @param {Array} tables - asztalok
 * @param {Array} orders - a pincér rendelései
 */
export const computeWaiterStats = (tables, orders) => {
  const tableList = Array.isArray(tables) ? tables : [];
  const orderList = Array.isArray(orders) ? orders : [];

  const realTables = tableList.filter((t) => t.type === 'table');
  const occupied = realTables.filter((t) => OCCUPIED_TABLE_STATUSES.includes(t.status)).length;
  const free = realTables.filter((t) => t.status === 'available').length;

  return {
    totalTables: realTables.length,
    occupiedTables: occupied,
    freeTables: free,
    activeOrders: orderList.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
    preparingOrders: orderList.filter((o) => o.status === 'preparing').length,
    readyOrders: orderList.filter((o) => o.status === 'ready').length,
  };
};

/**
 * Az adott asztalhoz tartozó számlázható rendeléseket adja vissza.
 */
export const getBillableOrdersForTable = (orders, table) => {
  if (!table || !Array.isArray(orders)) return [];
  return orders.filter(
    (o) =>
      (o.table_id === table.id || o.table_number === table.table_number) &&
      BILLABLE_ORDER_STATUSES.includes(o.status)
  );
};

/**
 * Hozzáad egy menüelemet a kosárhoz (pure - nem módosítja a bemenetet).
 * Ha már benne van az elem, a quantity-t növeli.
 */
export const addItemToCartState = (cart, menuItem, cartItemId) => {
  if (!Array.isArray(cart)) return [];
  const existing = cart.find((item) => item.menu_item_id === menuItem.id);
  if (existing) {
    return cart.map((item) =>
      item.menu_item_id === menuItem.id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    );
  }
  return [
    ...cart,
    {
      menu_item_id: menuItem.id,
      cart_item_id: cartItemId,
      name: menuItem.name,
      quantity: 1,
      unit_price: menuItem.price,
    },
  ];
};

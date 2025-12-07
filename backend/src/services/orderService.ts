import connection from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { ServiceError } from './errors';

export const VALID_ORDER_STATUSES = ['pending', 'preparing', 'ready', 'served', 'cancelled'] as const;
export type OrderStatus = (typeof VALID_ORDER_STATUSES)[number];

export const isValidStatus = (status: string): status is OrderStatus => {
  return (VALID_ORDER_STATUSES as readonly string[]).includes(status);
};

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
  status: string;
  note: string | null;
  item_name?: string;
  menu_name?: string;
  name?: string;
}

export interface Order {
  id: number;
  table_id: number;
  waiter_id: number;
  status: string;
  ordered_at: string;
  completed_at: string | null;
  table_number: number;
  waiter_name: string | null;
  items: OrderItem[];
  total_amount: number;
}

export const createOrderFromCart = async (cartId: number): Promise<{ orderId: number }> => {
  if (!cartId) {
    throw new ServiceError(400, 'Cart ID szükséges');
  }

  const conn = await connection.getConnection();
  try {
    await conn.beginTransaction();

    const [cartRows] = await conn.query<RowDataPacket[]>(
      'SELECT table_id, waiter_id FROM CART WHERE id = ?',
      [cartId]
    );

    if (cartRows.length === 0) {
      await conn.rollback();
      throw new ServiceError(404, 'Kosár nem található');
    }
    const { table_id, waiter_id } = cartRows[0];

    const [orderResult] = await conn.query<ResultSetHeader>(
      'INSERT INTO `ORDER` (table_id, waiter_id, status) VALUES (?, ?, ?)',
      [table_id, waiter_id, 'pending']
    );
    const orderId = orderResult.insertId;

    const [cartItems] = await conn.query<RowDataPacket[]>(
      'SELECT menu_item_id, quantity, note, unit_price FROM CART_ITEM WHERE cart_id = ?',
      [cartId]
    );

    if (cartItems.length === 0) {
      await conn.rollback();
      throw new ServiceError(400, 'Üres kosárból nem lehet rendelni');
    }

    for (const item of cartItems as any[]) {
      await conn.query(
        'INSERT INTO ORDER_ITEM (order_id, menu_item_id, quantity, note, unit_price, status) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, item.menu_item_id, item.quantity, item.note, item.unit_price, 'pending']
      );
    }

    await conn.query('DELETE FROM CART_ITEM WHERE cart_id = ?', [cartId]);
    await conn.query('DELETE FROM CART WHERE id = ?', [cartId]);

    await conn.commit();
    return { orderId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

export const listOrders = async (status?: string): Promise<Order[]> => {
  let orderQuery = `
    SELECT o.id, o.table_id, o.waiter_id, o.status, o.ordered_at, o.completed_at,
           t.table_number, e.full_name as waiter_name
    FROM \`ORDER\` o
    LEFT JOIN \`TABLE\` t ON o.table_id = t.id
    LEFT JOIN EMPLOYEE e ON o.waiter_id = e.id
  `;
  const params: any[] = [];
  if (status) {
    orderQuery += ' WHERE o.status = ?';
    params.push(status);
  }
  orderQuery += ' ORDER BY o.ordered_at DESC';

  const [orders] = await connection.query<RowDataPacket[]>(orderQuery, params);

  if ((orders as any[]).length === 0) {
    return [];
  }

  const orderIds = (orders as any[]).map(o => o.id);
  const [allItems] = await connection.query<RowDataPacket[]>(
    `SELECT oi.id, oi.order_id, oi.menu_item_id, oi.quantity, oi.unit_price, oi.status, oi.note,
            m.name as item_name
     FROM ORDER_ITEM oi
     JOIN MENU_ITEM m ON oi.menu_item_id = m.id
     WHERE oi.order_id IN (?)`,
    [orderIds]
  );

  const itemsByOrderId = new Map<number, any[]>();
  for (const item of allItems as any[]) {
    const items = itemsByOrderId.get(item.order_id) || [];
    items.push({
      id: item.id,
      order_id: item.order_id,
      menu_item_id: item.menu_item_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      status: item.status,
      note: item.note,
      item_name: item.item_name,
      name: item.item_name,
    });
    itemsByOrderId.set(item.order_id, items);
  }

  return (orders as any[]).map(order => {
    const items = itemsByOrderId.get(order.id) || [];
    const total_amount = items.reduce(
      (sum: number, item: any) => sum + Number(item.quantity) * Number(item.unit_price),
      0
    );
    return {
      id: order.id,
      table_id: order.table_id,
      waiter_id: order.waiter_id,
      status: order.status,
      ordered_at: order.ordered_at,
      completed_at: order.completed_at,
      table_number: order.table_number,
      waiter_name: order.waiter_name || null,
      items,
      total_amount,
    };
  });
};

export const getOrderById = async (id: number | string): Promise<any> => {
  const [orderRows] = await connection.query<RowDataPacket[]>(
    `SELECT o.id, o.table_id, o.waiter_id, o.status, o.ordered_at, o.completed_at,
            t.table_number, e.full_name as waiter_name
     FROM \`ORDER\` o
     LEFT JOIN \`TABLE\` t ON o.table_id = t.id
     LEFT JOIN EMPLOYEE e ON o.waiter_id = e.id
     WHERE o.id = ?`,
    [id]
  );
  if (orderRows.length === 0) {
    throw new ServiceError(404, 'Nincs ilyen rendelés');
  }

  const order = orderRows[0];
  const [itemRows] = await connection.query<RowDataPacket[]>(
    `SELECT oi.id, oi.order_id, oi.menu_item_id, oi.quantity, oi.unit_price, oi.status, oi.note,
            m.name as menu_name
     FROM ORDER_ITEM oi
     JOIN MENU_ITEM m ON oi.menu_item_id = m.id
     WHERE oi.order_id = ?`,
    [id]
  );

  return {
    id: order.id,
    table_id: order.table_id,
    waiter_id: order.waiter_id,
    status: order.status,
    ordered_at: order.ordered_at,
    completed_at: order.completed_at,
    table_number: order.table_number,
    waiter_name: order.waiter_name || null,
    items: (itemRows as any[]).map(item => ({
      id: item.id,
      order_id: item.order_id,
      menu_item_id: item.menu_item_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      status: item.status,
      note: item.note,
      menu_name: item.menu_name,
    })),
  };
};

export const updateOrderStatus = async (
  id: number | string,
  status: string
): Promise<void> => {
  if (!status || !isValidStatus(status)) {
    throw new ServiceError(400, 'Érvénytelen státusz');
  }

  const conn = await connection.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query<ResultSetHeader>(
      'UPDATE `ORDER` SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      await conn.rollback();
      throw new ServiceError(404, 'Nincs ilyen rendelés');
    }

    await conn.query(
      'UPDATE ORDER_ITEM SET status = ? WHERE order_id = ?',
      [status, id]
    );

    if (status === 'served') {
      await conn.query(
        'UPDATE `ORDER` SET completed_at = NOW() WHERE id = ?',
        [id]
      );
    }

    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

export const updateOrderItemStatus = async (
  orderId: number | string,
  itemId: number | string,
  status: string
): Promise<void> => {
  if (!status || !isValidStatus(status)) {
    throw new ServiceError(400, 'Érvénytelen státusz');
  }
  const [result] = await connection.query<ResultSetHeader>(
    'UPDATE ORDER_ITEM SET status = ? WHERE id = ? AND order_id = ?',
    [status, itemId, orderId]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Tétel nem található');
  }
};

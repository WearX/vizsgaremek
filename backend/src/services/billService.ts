import connection from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { ServiceError } from './errors';

interface BillableItem {
  menu_item_id: number;
  item_name: string;
  quantity: number;
  unit_price: number;
  order_id: number;
}

export interface CreatedBill {
  billId: number;
  totalAmount: number;
  billNumber: string;
}

export interface SplitPayload {
  items: { name: string; quantity: number; price: number; total: number }[];
}

export const calculateTotal = (items: Pick<BillableItem, 'quantity' | 'unit_price'>[]): number => {
  let total = 0;
  for (const item of items) {
    total += item.quantity * item.unit_price;
  }
  return total;
};

export const generateBillNumber = (): string => {
  return `Platera-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
};

export const createBillForTable = async (
  tableId: number,
  waiterId: number,
  paymentMethod: string
): Promise<CreatedBill> => {
  const conn = await connection.getConnection();
  try {
    await conn.beginTransaction();

    const [items] = await conn.query<RowDataPacket[]>(
      `SELECT oi.menu_item_id, m.name as item_name, oi.quantity, oi.unit_price, oi.order_id
       FROM ORDER_ITEM oi
       JOIN \`ORDER\` o ON oi.order_id = o.id
       JOIN MENU_ITEM m ON oi.menu_item_id = m.id
       WHERE o.table_id = ? AND o.status IN ('ready', 'served')`,
      [tableId]
    );

    if (items.length === 0) {
      await conn.rollback();
      throw new ServiceError(400, 'Nincs számlázható tétel az asztalon');
    }

    const billableItems = items as BillableItem[];
    const totalAmount = calculateTotal(billableItems);
    const billNumber = generateBillNumber();

    const [billResult] = await conn.query<ResultSetHeader>(
      'INSERT INTO BILL (table_id, waiter_id, bill_number, total_amount, payment_method, status) VALUES (?, ?, ?, ?, ?, ?)',
      [tableId, waiterId, billNumber, totalAmount, paymentMethod, 'unpaid']
    );
    const billId = billResult.insertId;

    for (const item of billableItems) {
      await conn.query(
        'INSERT INTO BILL_ITEM (bill_id, item_name, quantity, unit_price, total) VALUES (?, ?, ?, ?, ?)',
        [billId, item.item_name, item.quantity, item.unit_price, item.quantity * item.unit_price]
      );
    }

    const orderIds = [...new Set(billableItems.map(i => i.order_id))];
    await conn.query(
      `UPDATE \`ORDER\` SET status = 'served', completed_at = NOW() WHERE id IN (?)`,
      [orderIds]
    );

    await conn.commit();
    return { billId, totalAmount, billNumber };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

export const payBill = async (id: number | string): Promise<void> => {
  const [result] = await connection.query<ResultSetHeader>(
    'UPDATE BILL SET status = "paid", paid_at = NOW() WHERE id = ?',
    [id]
  );
  if (result.affectedRows === 0) {
    throw new ServiceError(404, 'Számla nem található');
  }
};

export const getBillWithItems = async (id: number | string): Promise<any> => {
  const [bill] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM BILL WHERE id = ?',
    [id]
  );
  if (bill.length === 0) {
    throw new ServiceError(404, 'Nincs ilyen számla');
  }
  const [items] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM BILL_ITEM WHERE bill_id = ?',
    [id]
  );
  return { ...bill[0], items };
};

export const splitBill = async (
  billId: number | string,
  splits: SplitPayload[]
): Promise<{ id: number; part: number; total: number }[]> => {
  if (!splits || !Array.isArray(splits) || splits.length === 0) {
    throw new ServiceError(400, 'Hibás felosztási adatok');
  }

  const conn = await connection.getConnection();
  try {
    await conn.beginTransaction();

    const [bill] = await conn.query<RowDataPacket[]>(
      'SELECT * FROM BILL WHERE id = ?',
      [billId]
    );
    if (bill.length === 0) {
      await conn.rollback();
      throw new ServiceError(404, 'Számla nem található');
    }
    if (bill[0].status === 'paid') {
      await conn.rollback();
      throw new ServiceError(400, 'Ez a számla már ki van fizetve');
    }

    const createdSplits: { id: number; part: number; total: number }[] = [];
    let partIndex = 1;

    for (const split of splits) {
      const splitTotal = split.items.reduce((sum, item) => sum + item.total, 0);

      const [splitResult] = await conn.query<ResultSetHeader>(
        'INSERT INTO SPLIT_BILL (original_bill_id, part_number, total_amount, status) VALUES (?, ?, ?, ?)',
        [billId, partIndex, splitTotal, 'unpaid']
      );
      const splitBillId = splitResult.insertId;

      for (const item of split.items) {
        await conn.query(
          'INSERT INTO SPLIT_BILL_ITEM (split_bill_id, item_name, quantity, unit_price, total) VALUES (?, ?, ?, ?, ?)',
          [splitBillId, item.name, item.quantity, item.price, item.total]
        );
      }

      createdSplits.push({ id: splitBillId, part: partIndex, total: splitTotal });
      partIndex++;
    }

    await conn.commit();
    return createdSplits;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

export const paySplitBill = async (
  splitId: number | string,
  paymentMethod: string | undefined
): Promise<{ allPaid: boolean }> => {
  const method = paymentMethod || 'card';
  const conn = await connection.getConnection();
  try {
    await conn.beginTransaction();

    const [updateResult] = await conn.query<ResultSetHeader>(
      'UPDATE SPLIT_BILL SET status = "paid", paid_at = NOW(), payment_method = ? WHERE id = ?',
      [method, splitId]
    );

    if (updateResult.affectedRows === 0) {
      await conn.rollback();
      throw new ServiceError(404, 'Részszámla nem található');
    }

    const [splitRow] = await conn.query<RowDataPacket[]>(
      'SELECT original_bill_id FROM SPLIT_BILL WHERE id = ?',
      [splitId]
    );
    const originalBillId = splitRow[0].original_bill_id;

    const [pendingSplits] = await conn.query<RowDataPacket[]>(
      'SELECT count(*) as count FROM SPLIT_BILL WHERE original_bill_id = ? AND status = "unpaid"',
      [originalBillId]
    );

    const allPaid = pendingSplits[0].count === 0;
    if (allPaid) {
      await conn.query(
        'UPDATE BILL SET status = "paid", paid_at = NOW() WHERE id = ?',
        [originalBillId]
      );
    }

    await conn.commit();
    return { allPaid };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

export const getSplitBills = async (billId: number | string): Promise<any[]> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    'SELECT * FROM SPLIT_BILL WHERE original_bill_id = ?',
    [billId]
  );
  return rows;
};

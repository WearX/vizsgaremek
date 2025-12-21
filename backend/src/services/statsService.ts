import connection from '../db';
import { RowDataPacket } from 'mysql2';

export interface DailyStats {
  total_orders: number;
  total_revenue: number;
  revenue_change: number;
  orders_change: number;
}

export interface DayStat {
  day: string;
  total_orders: number;
  total_revenue: number;
}

export interface WeeklyStats {
  total_orders: number;
  total_revenue: number;
  daily_stats: DayStat[];
}

export interface MonthlyStats {
  total_orders: number;
  total_revenue: number;
}

export interface PopularItem {
  name: string;
  total_orders: number;
  total_revenue: number;
}

export const todayIso = (): string => new Date().toISOString().slice(0, 10);

export const percentChange = (current: number, previous: number): number => {
  if (previous <= 0) return 0;
  return ((current - previous) / previous) * 100;
};

export const weekDays = (targetDate: string): string[] => {
  const date = new Date(targetDate);
  const dayOfWeek = date.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(date);
  monday.setDate(date.getDate() + mondayOffset);

  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const currentDay = new Date(monday);
    currentDay.setDate(monday.getDate() + i);
    days.push(currentDay.toISOString().slice(0, 10));
  }
  return days;
};

export const getDailyStats = async (targetDate: string): Promise<DailyStats> => {
  const [todayRows] = await connection.query<RowDataPacket[]>(
    `SELECT
      COUNT(DISTINCT o.id) as total_orders,
      COALESCE(SUM(oi.quantity * oi.unit_price), 0) as total_revenue
     FROM \`ORDER\` o
     LEFT JOIN ORDER_ITEM oi ON o.id = oi.order_id
     WHERE DATE(o.ordered_at) = ?
       AND o.status != 'cancelled'`,
    [targetDate]
  );

  const [yesterdayRows] = await connection.query<RowDataPacket[]>(
    `SELECT
      COUNT(DISTINCT o.id) as total_orders,
      COALESCE(SUM(oi.quantity * oi.unit_price), 0) as total_revenue
     FROM \`ORDER\` o
     LEFT JOIN ORDER_ITEM oi ON o.id = oi.order_id
     WHERE DATE(o.ordered_at) = DATE_SUB(?, INTERVAL 1 DAY)
       AND o.status != 'cancelled'`,
    [targetDate]
  );

  const todayRevenue = Number(todayRows[0].total_revenue) || 0;
  const yesterdayRevenue = Number(yesterdayRows[0].total_revenue) || 0;
  const todayOrders = Number(todayRows[0].total_orders) || 0;
  const yesterdayOrders = Number(yesterdayRows[0].total_orders) || 0;

  return {
    total_orders: todayOrders,
    total_revenue: todayRevenue,
    revenue_change: percentChange(todayRevenue, yesterdayRevenue),
    orders_change: percentChange(todayOrders, yesterdayOrders),
  };
};

export const getWeeklyStats = async (targetDate: string): Promise<WeeklyStats> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    `SELECT
      DATE(o.ordered_at) as day,
      COUNT(DISTINCT o.id) as total_orders,
      COALESCE(SUM(oi.quantity * oi.unit_price), 0) as total_revenue
     FROM \`ORDER\` o
     LEFT JOIN ORDER_ITEM oi ON o.id = oi.order_id
     WHERE YEARWEEK(o.ordered_at, 1) = YEARWEEK(?, 1)
       AND o.status != 'cancelled'
     GROUP BY DATE(o.ordered_at)
     ORDER BY DATE(o.ordered_at) ASC`,
    [targetDate]
  );

  const daily_stats: DayStat[] = weekDays(targetDate).map(dayStr => {
    const dayData = (rows as any[]).find(r => {
      const rowDate = new Date(r.day).toISOString().slice(0, 10);
      return rowDate === dayStr;
    });
    return {
      day: dayStr,
      total_orders: dayData ? Number(dayData.total_orders) : 0,
      total_revenue: dayData ? Number(dayData.total_revenue) : 0,
    };
  });

  return {
    total_orders: daily_stats.reduce((sum, d) => sum + d.total_orders, 0),
    total_revenue: daily_stats.reduce((sum, d) => sum + d.total_revenue, 0),
    daily_stats,
  };
};

export const getMonthlyStats = async (targetDate: string): Promise<MonthlyStats> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    `SELECT
      COUNT(DISTINCT o.id) as total_orders,
      COALESCE(SUM(oi.quantity * oi.unit_price), 0) as total_revenue
     FROM \`ORDER\` o
     LEFT JOIN ORDER_ITEM oi ON o.id = oi.order_id
     WHERE MONTH(o.ordered_at) = MONTH(?) AND YEAR(o.ordered_at) = YEAR(?)
       AND o.status != 'cancelled'`,
    [targetDate, targetDate]
  );
  return {
    total_orders: Number(rows[0].total_orders) || 0,
    total_revenue: Number(rows[0].total_revenue) || 0,
  };
};

const normalizeItem = (row: any): PopularItem => ({
  name: row.name,
  total_orders: Number(row.total_orders) || 0,
  total_revenue: Number(row.total_revenue) || 0,
});

export const getPopularItems = async (targetDate: string): Promise<PopularItem[]> => {
  const [rows] = await connection.query<RowDataPacket[]>(
    `SELECT
      m.name,
      SUM(oi.quantity) as total_orders,
      SUM(oi.quantity * oi.unit_price) as total_revenue
     FROM ORDER_ITEM oi
     JOIN MENU_ITEM m ON oi.menu_item_id = m.id
     JOIN \`ORDER\` o ON oi.order_id = o.id
     WHERE MONTH(o.ordered_at) = MONTH(?) AND YEAR(o.ordered_at) = YEAR(?)
       AND o.status != 'cancelled'
     GROUP BY m.id, m.name
     ORDER BY total_orders DESC, m.name ASC
     LIMIT 5`,
    [targetDate, targetDate]
  );

  if ((rows as any[]).length === 0) {
    const [allRows] = await connection.query<RowDataPacket[]>(
      `SELECT
        m.name,
        SUM(oi.quantity) as total_orders,
        SUM(oi.quantity * oi.unit_price) as total_revenue
       FROM ORDER_ITEM oi
       JOIN MENU_ITEM m ON oi.menu_item_id = m.id
       JOIN \`ORDER\` o ON oi.order_id = o.id
       WHERE o.status != 'cancelled'
       GROUP BY m.id, m.name
       ORDER BY total_orders DESC, m.name ASC
       LIMIT 5`
    );
    return (allRows as any[]).map(normalizeItem);
  }

  return (rows as any[]).map(normalizeItem);
};

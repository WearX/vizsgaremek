import React, { useState, useEffect } from 'react';
import { getDailyStats, getWeeklyStats, getPopularItems } from '../../services/statsService';
import { getAllEmployees } from '../../services/employeeService';

const StatisticsView = () => {
  const [stats, setStats] = useState({
    dailyRevenue: '0 Ft',
    dailyRevenueChange: null,
    dailyOrders: 0,
    dailyOrdersChange: null,
    avgOrder: '0 Ft',
    activeStaff: '0 fő',
    activeStaffLabel: '0 műszakban',
  });
  const [weeklyOrdersData, setWeeklyOrdersData] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [weeklyRevenueData, setWeeklyRevenueData] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [topItems, setTopItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const days = ['He', 'Ke', 'Sze', 'Csu', 'Pe', 'Szo', 'Vas'];

  useEffect(() => {
    fetchStatistics();
    const interval = setInterval(refreshStatistics, 30000);
    return () => clearInterval(interval);
  }, []);

  const refreshStatistics = async () => {
    try {
      const [dailyData, weeklyData, popularData, employeesData] = await Promise.all([
        getDailyStats(),
        getWeeklyStats(),
        getPopularItems(null, 5),
        getAllEmployees(),
      ]);
      processStatsData(dailyData, weeklyData, popularData, employeesData);
    } catch (err) {
      console.error('Error refreshing statistics:', err);
    }
  };

  const processStatsData = (dailyData, weeklyData, popularData, employeesData) => {
    if (dailyData) {
      const dailyRevenue = Number(dailyData.total_revenue) || 0;
      const dailyOrders = Number(dailyData.total_orders) || 0;
      const avgOrderValue = dailyOrders > 0 ? dailyRevenue / dailyOrders : 0;
      const revenueChange = Number(dailyData.revenue_change) || 0;
      const ordersChange = Number(dailyData.orders_change) || 0;

      const activeCount = employeesData?.filter(e => e.is_active !== false && e.is_active !== 0).length || 0;

      setStats({
        dailyRevenue: `${dailyRevenue.toLocaleString('hu-HU')} Ft`,
        dailyRevenueChange: revenueChange !== 0 ? `${revenueChange >= 0 ? '+' : ''}${revenueChange.toFixed(1)}%` : null,
        dailyOrders: dailyOrders,
        dailyOrdersChange: ordersChange !== 0 ? `${ordersChange >= 0 ? '+' : ''}${ordersChange.toFixed(1)}%` : null,
        avgOrder: `${Math.round(avgOrderValue).toLocaleString('hu-HU')} Ft`,
        activeStaff: `${employeesData?.length || 0} fő`,
        activeStaffLabel: `${activeCount} műszakban`,
      });
    }

    if (weeklyData && weeklyData.daily_stats) {
      const ordersData = weeklyData.daily_stats.map(day => Number(day.total_orders) || 0);
      const revenueData = weeklyData.daily_stats.map(day => Number(day.total_revenue) || 0);
      setWeeklyOrdersData(ordersData);
      setWeeklyRevenueData(revenueData);
    }

    if (popularData && Array.isArray(popularData)) {
      const formattedItems = popularData.slice(0, 5).map((item, index) => ({
        rank: index + 1,
        name: item.name || item.item_name || 'Ismeretlen',
        orders: Number(item.total_orders) || Number(item.total_sold) || 0,
        revenue: `${(Number(item.total_revenue) || 0).toLocaleString('hu-HU')} Ft`,
      }));
      setTopItems(formattedItems);
    }
  };

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError(null);

      const [dailyData, weeklyData, popularData, employeesData] = await Promise.all([
        getDailyStats(),
        getWeeklyStats(),
        getPopularItems(null, 5),
        getAllEmployees(),
      ]);

      processStatsData(dailyData, weeklyData, popularData, employeesData);
    } catch (err) {
      console.error('Error fetching statistics:', err);
      setError('Nem sikerült betölteni a statisztikákat');
    } finally {
      setLoading(false);
    }
  };

  const maxOrders = Math.max(...weeklyOrdersData, 1);
  const maxRevenue = Math.max(...weeklyRevenueData, 1);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-zinc-400">Statisztikák betöltése...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-900/20 border border-red-800 rounded-xl p-6 text-center">
          <svg className="w-12 h-12 text-red-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={fetchStatistics}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            Újrapróbálás
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Daily Revenue */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex justify-between items-start mb-3">
            <span className="text-sm text-zinc-400">Napi bevétel</span>
            <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center">
              <span className="text-purple-500 text-sm">$</span>
            </div>
          </div>
          <p className="text-2xl font-bold text-white mb-1">{stats.dailyRevenue}</p>
          {stats.dailyRevenueChange && (
            <p className="text-xs text-green-500">{stats.dailyRevenueChange} tegnap óta</p>
          )}
        </div>

        {/* Daily Orders */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex justify-between items-start mb-3">
            <span className="text-sm text-zinc-400">Napi rendelések</span>
            <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-bold text-white mb-1">{stats.dailyOrders}</p>
          {stats.dailyOrdersChange && (
            <p className="text-xs text-green-500">{stats.dailyOrdersChange} tegnap óta</p>
          )}
        </div>

        {/* Average Order */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex justify-between items-start mb-3">
            <span className="text-sm text-zinc-400">Átlagos rendelés</span>
            <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-bold text-white mb-1">{stats.avgOrder}</p>
        </div>

        {/* Active Staff */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex justify-between items-start mb-3">
            <span className="text-sm text-zinc-400">Aktív személyzet</span>
            <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-bold text-white mb-1">{stats.activeStaff}</p>
          <p className="text-xs text-zinc-500">{stats.activeStaffLabel}</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Weekly Orders Chart */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h3 className="text-white font-medium mb-4">Heti rendelések</h3>
          <div className="flex items-end justify-between h-48 gap-2">
            {weeklyOrdersData.map((value, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full bg-purple-600 rounded-t"
                  style={{ height: `${(value / maxOrders) * 160}px` }}
                />
                <span className="text-xs text-zinc-500">{days[index]}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-zinc-500 mt-2">
            <span>0</span>
            <span>20</span>
            <span>40</span>
            <span>60</span>
            <span>80</span>
          </div>
        </div>

        {/* Weekly Revenue Chart */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h3 className="text-white font-medium mb-4">Heti bevétel</h3>
          <div className="relative h-48">
            <svg className="w-full h-full" viewBox="0 0 300 160" preserveAspectRatio="none">
              {/* Grid lines */}
              <line x1="0" y1="40" x2="300" y2="40" stroke="#3f3f46" strokeWidth="1" />
              <line x1="0" y1="80" x2="300" y2="80" stroke="#3f3f46" strokeWidth="1" />
              <line x1="0" y1="120" x2="300" y2="120" stroke="#3f3f46" strokeWidth="1" />

              {/* Line chart */}
              <polyline
                fill="none"
                stroke="#9333ea"
                strokeWidth="2"
                points={weeklyRevenueData.map((value, index) => {
                  const x = (index / (weeklyRevenueData.length - 1)) * 280 + 10;
                  const y = 150 - (value / maxRevenue) * 130;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {/* Data points */}
              {weeklyRevenueData.map((value, index) => {
                const x = (index / (weeklyRevenueData.length - 1)) * 280 + 10;
                const y = 150 - (value / maxRevenue) * 130;
                return (
                  <circle key={index} cx={x} cy={y} r="4" fill="#9333ea" />
                );
              })}
            </svg>
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-zinc-500 py-2">
              <span>{Math.round(maxRevenue).toLocaleString('hu-HU')}</span>
              <span>{Math.round(maxRevenue * 0.75).toLocaleString('hu-HU')}</span>
              <span>{Math.round(maxRevenue * 0.5).toLocaleString('hu-HU')}</span>
              <span>{Math.round(maxRevenue * 0.25).toLocaleString('hu-HU')}</span>
              <span>0</span>
            </div>
          </div>
          <div className="flex justify-between text-xs text-zinc-500 mt-2 ml-12">
            {days.map((day, index) => (
              <span key={index}>{day}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Top Items */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-white font-medium mb-4">Top ételek</h3>
        <div className="space-y-4">
          {topItems.map((item) => (
            <div key={item.rank} className="flex items-center gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                item.rank === 1 ? 'bg-purple-600' :
                item.rank === 2 ? 'bg-purple-700' :
                item.rank === 3 ? 'bg-purple-800' :
                'bg-zinc-700'
              }`}>
                #{item.rank}
              </div>
              <div className="flex-1">
                <p className="text-white font-medium">{item.name}</p>
                <p className="text-xs text-zinc-500">{item.orders} rendelés</p>
              </div>
              <p className="text-white font-medium">{item.revenue}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StatisticsView;

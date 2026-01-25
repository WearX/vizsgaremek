import React, { useState, useEffect } from 'react';
import { getOrders } from '../../services/orderService';
import { useSocket } from '../../hooks/useSocket';
import { transformOrders } from '../../domain/orderMapper';

const OrdersView = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshOrders = async () => {
    try {
      const data = await getOrders();
      setOrders(transformOrders(data));
    } catch (err) {
      console.error('Error refreshing orders:', err);
    }
  };

  // Real-time updates via WebSocket (replaces polling)
  useSocket({ 'orders:updated': refreshOrders });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOrders();
      setOrders(transformOrders(data));
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Nem sikerült betölteni a rendeléseket');
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    completed: {
      label: 'Teljesítve',
      bgColor: 'bg-green-600/20',
      textColor: 'text-green-500',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ),
    },
    inProgress: {
      label: 'Folyamatban',
      bgColor: 'bg-blue-600/20',
      textColor: 'text-blue-500',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    waiting: {
      label: 'Várakozik',
      bgColor: 'bg-yellow-600/20',
      textColor: 'text-yellow-500',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    cancelled: {
      label: 'Törölve',
      bgColor: 'bg-red-600/20',
      textColor: 'text-red-500',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
    },
  };

  const filteredOrders = statusFilter === 'all'
    ? orders
    : orders.filter(order => order.status === statusFilter);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-zinc-400">Rendelések betöltése...</p>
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
            onClick={fetchOrders}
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
      {/* Header with filter */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-white font-medium">Összes rendelés</h3>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
          >
            <option value="all">Összes</option>
            <option value="completed">Teljesítve</option>
            <option value="inProgress">Folyamatban</option>
            <option value="waiting">Várakozik</option>
            <option value="cancelled">Törölve</option>
          </select>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-zinc-400 text-sm border-b border-zinc-800">
                <th className="pb-3 font-medium">Rendelés ID</th>
                <th className="pb-3 font-medium">Asztal</th>
                <th className="pb-3 font-medium">Tételek</th>
                <th className="pb-3 font-medium">Pincér</th>
                <th className="pb-3 font-medium">Időpont</th>
                <th className="pb-3 font-medium">Összeg</th>
                <th className="pb-3 font-medium">Státusz</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-zinc-500">
                    <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    Nincs rendelés ebben a kategóriában.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const config = statusConfig[order.status];
                  return (
                    <tr key={order.id} className="border-b border-zinc-800/50 last:border-0">
                      <td className="py-4 text-white">#{order.id}</td>
                      <td className="py-4 text-white">{order.table}</td>
                      <td className="py-4 text-zinc-300">{order.items}</td>
                      <td className="py-4 text-zinc-300">{order.waiter}</td>
                      <td className="py-4 text-zinc-300">{order.time}</td>
                      <td className="py-4 text-white font-medium">{order.total}</td>
                      <td className="py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor}`}>
                          {config.icon}
                          {config.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrdersView;

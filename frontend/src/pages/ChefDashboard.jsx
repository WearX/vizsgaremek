import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';

import { ROUTES } from '../config/constants';
import { useToast } from '../context/ToastContext';
import { getOrders, updateOrderStatus } from '../services/orderService';
import { filterActiveKitchenOrders, computeKitchenStats } from '../domain/chefStats';

const ChefDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    pending: 0,
    preparing: 0,
    ready: 0,
    completed: 0,
  });

  const refreshKitchenData = async () => {
    try {
      const allOrders = await getOrders();
      setOrders(filterActiveKitchenOrders(allOrders));
      setStats(computeKitchenStats(allOrders));
    } catch (err) {
      console.error('Error refreshing kitchen data:', err);
    }
  };

  // Real-time updates via WebSocket (replaces polling)
  useSocket({ 'orders:updated': refreshKitchenData });

  useEffect(() => {
    fetchKitchenData();
  }, []);

  const fetchKitchenData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const allOrders = await getOrders();
      setOrders(filterActiveKitchenOrders(allOrders));
      setStats(computeKitchenStats(allOrders));

    } catch (err) {
      console.error('Error fetching kitchen data:', err);
      setError('Nem sikerült betölteni a rendeléseket');
    } finally {
      setLoading(false);
    }
  };

  const handleStartOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, 'preparing');
      await fetchKitchenData();
    } catch (err) {
      console.error('Error starting order:', err);
      addToast({ message: 'Nem sikerült elindítani a rendelést.', type: 'error' });
    }
  };

  const handleCompleteOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, 'ready');
      await fetchKitchenData();
    } catch (err) {
      console.error('Error completing order:', err);
      addToast({ message: 'Nem sikerült befejezni a rendelést.', type: 'error' });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent">
              Séf Dashboard
            </h1>
            <p className="text-sm text-zinc-400">Platera Étterem</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{user?.full_name}</p>
              <p className="text-xs text-purple-400">{{ admin: 'Admin', waiter: 'Pincér', chef: 'Séf', manager: 'Étteremvezető' }[user?.role] || user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
            >
              Kilépés
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-zinc-400">Rendelések betöltése...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-800 rounded-xl p-6 text-center">
            <svg className="w-12 h-12 text-red-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={fetchKitchenData}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              Újrapróbálás
            </button>
          </div>
        ) : (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-400 text-sm font-medium">Várakozó</h3>
                  <div className="w-10 h-10 bg-red-600/20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <p className="text-3xl font-bold">{stats.pending}</p>
                <p className="text-xs text-zinc-500 mt-1">rendelés</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-400 text-sm font-medium">Készülő</h3>
                  <div className="w-10 h-10 bg-yellow-600/20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                    </svg>
                  </div>
                </div>
                <p className="text-3xl font-bold">{stats.preparing}</p>
                <p className="text-xs text-zinc-500 mt-1">rendelés</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-400 text-sm font-medium">Kész</h3>
                  <div className="w-10 h-10 bg-green-600/20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <p className="text-3xl font-bold">{stats.ready}</p>
                <p className="text-xs text-zinc-500 mt-1">rendelés</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-400 text-sm font-medium">Mai kiszolgált</h3>
                  <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                </div>
                <p className="text-3xl font-bold">{stats.completed}</p>
                <p className="text-xs text-zinc-500 mt-1">rendelés</p>
              </div>
            </div>
          </>
        )}

        {/* Order Queues */}
        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Pending Orders */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="text-red-500"></span>
                Várakozó rendelések
              </h2>
              <div className="space-y-3">
                {orders.filter(o => o.status === 'pending').length === 0 ? (
                  <p className="text-zinc-500 text-center py-8">Nincs várakozó rendelés</p>
                ) : (
                  orders.filter(o => o.status === 'pending').map(order => {
                    const itemsArray = order.items || [];
                    const waitTime = order.ordered_at || order.created_at ? Math.floor((Date.now() - new Date(order.ordered_at || order.created_at)) / 60000) : 0;
                    return (
                      <div key={order.id} className="px-4 py-3 bg-zinc-800 rounded-lg border-l-4 border-red-500">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium">{order.table_number || order.table_id}. asztal</p>
                            <p className="text-xs text-zinc-400">{waitTime} perce várakozik</p>
                          </div>
                          <span className="px-2 py-1 bg-red-600/20 text-red-400 text-xs rounded">{waitTime > 10 ? 'Sürgős' : 'Új'}</span>
                        </div>
                        <div className="space-y-1 text-sm">
                          {itemsArray.map((item, i) => (
                            <p key={i} className="text-zinc-300">• {item.quantity}x {item.name || item.item_name}{item.note ? ` - ${item.note}` : ''}</p>
                          ))}
                          {itemsArray.length === 0 && <p className="text-zinc-500">Nincs tétel</p>}
                        </div>
                        <button onClick={() => handleStartOrder(order.id)} className="mt-3 w-full px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm transition-colors">Kezdés</button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* In Progress */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="text-yellow-500"></span>
                Készülő
              </h2>
              <div className="space-y-3">
                {orders.filter(o => o.status === 'preparing').length === 0 ? (
                  <p className="text-zinc-500 text-center py-8">Nincs készülő rendelés</p>
                ) : (
                  orders.filter(o => o.status === 'preparing').map(order => {
                    const itemsArray = order.items || [];
                    const prepTime = order.ordered_at || order.created_at ? Math.floor((Date.now() - new Date(order.ordered_at || order.created_at)) / 60000) : 0;
                    return (
                      <div key={order.id} className="px-4 py-3 bg-zinc-800 rounded-lg border-l-4 border-yellow-500">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium">{order.table_number || order.table_id}. asztal</p>
                            <p className="text-xs text-zinc-400">{prepTime} perce készül</p>
                          </div>
                          <span className="px-2 py-1 bg-yellow-600/20 text-yellow-400 text-xs rounded">Folyamatban</span>
                        </div>
                        <div className="space-y-1 text-sm">
                          {itemsArray.map((item, i) => (
                            <p key={i} className="text-zinc-300">• {item.quantity}x {item.name || item.item_name}{item.note ? ` - ${item.note}` : ''}</p>
                          ))}
                          {itemsArray.length === 0 && <p className="text-zinc-500">Nincs tétel</p>}
                        </div>
                        <button onClick={() => handleCompleteOrder(order.id)} className="mt-3 w-full px-3 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm transition-colors">Kész</button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Ready */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="text-green-500"></span>
                Kész
              </h2>
              <div className="space-y-3">
                {orders.filter(o => o.status === 'ready').length === 0 ? (
                  <p className="text-zinc-500 text-center py-8">Nincs kész rendelés</p>
                ) : (
                  orders.filter(o => o.status === 'ready').map(order => {
                    const itemsArray = order.items || [];
                    const readyTime = order.ordered_at || order.created_at ? Math.floor((Date.now() - new Date(order.ordered_at || order.created_at)) / 60000) : 0;
                    return (
                      <div key={order.id} className="px-4 py-3 bg-zinc-800 rounded-lg border-l-4 border-green-500">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium">{order.table_number || order.table_id}. asztal</p>
                            <p className="text-xs text-zinc-400">{readyTime} perce kész</p>
                          </div>
                          <span className="px-2 py-1 bg-green-600/20 text-green-400 text-xs rounded">Kész</span>
                        </div>
                        <div className="space-y-1 text-sm">
                          {itemsArray.map((item, i) => (
                            <p key={i} className="text-zinc-300">• {item.quantity}x {item.name || item.item_name}{item.note ? ` - ${item.note}` : ''}</p>
                          ))}
                          {itemsArray.length === 0 && <p className="text-zinc-500">Nincs tétel</p>}
                        </div>
                        <div className="mt-3 w-full px-3 py-2 bg-green-600/20 rounded-lg text-sm text-center text-green-400">Pincérre vár</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default ChefDashboard;

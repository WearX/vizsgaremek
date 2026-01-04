import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { ROUTES } from '../config/constants';
import { useToast } from '../context/ToastContext';
import { getOrders, createOrderFromCart, updateOrderStatus } from '../services/orderService';
import { getAllTables, updateTableStatus } from '../services/tableService';
import { getAllMenu } from '../services/menuService';
import { createCart, addItemToCart, getCartContent, removeItemFromCart, updateCartItem } from '../services/cartService';
import { createBill, payBill } from '../services/billService';
import {
  computeWaiterStats,
  filterWaiterOrders,
  getBillableOrdersForTable,
  addItemToCartState,
} from '../domain/waiterStats';

const WaiterDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [cart, setCart] = useState([]);
  const [currentCartId, setCurrentCartId] = useState(null);
  const [billData, setBillData] = useState(null);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [splitCount, setSplitCount] = useState(2);
  const [currentSplitPayment, setCurrentSplitPayment] = useState(1);
  const [showSplitPaymentModal, setShowSplitPaymentModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState({
    totalTables: 0,
    occupiedTables: 0,
    freeTables: 0,
    activeOrders: 0,
    preparingOrders: 0,
    readyOrders: 0,
  });

  const refreshTables = async (shouldSetError = false) => {
    try {
      const allTables = await getAllTables();
      setTables(allTables);
    } catch (err) {
      console.error('Error fetching tables:', err);
      if (shouldSetError) {
        setError('Nem sikerült betölteni az asztalokat');
      }
    }
  };

  const refreshOrders = async () => {
    try {
      const allOrders = await getOrders();
      const waiterOrders = filterWaiterOrders(allOrders, user?.id);
      setOrders(waiterOrders);
      recalcStats(waiterOrders);
    } catch (err) {
      console.error('Error refreshing orders:', err);
    }
  };

  const recalcStats = (orderList) => {
    setStats(computeWaiterStats(tables, orderList));
  };

  // Real-time updates via WebSocket (replaces polling)
  useSocket({
    'orders:updated': () => { refreshTables(); refreshOrders(); },
    'tables:updated': () => { refreshTables(); },
  });

  useEffect(() => {
    if (!user) return undefined;
    fetchWaiterData();
  }, [user]);

  const fetchWaiterData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all tables
      await refreshTables(true);
      
      // Fetch menu items
      const menu = await getAllMenu();
      setMenuItems(menu);
      
      // Fetch orders for this waiter
      const allOrders = await getOrders();
      const waiterOrders = filterWaiterOrders(allOrders, user?.id);

      setOrders(waiterOrders);
      recalcStats(waiterOrders);
      
    } catch (err) {
      console.error('Error fetching waiter data:', err);
      setError('Nem sikerült betölteni az adatokat');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const handleTableClick = (table) => {
    if (table.type === 'wall') return;
    setSelectedTable(table);
  };

  const handleOrderClick = (order) => {
    setSelectedOrder(order);
  };

  const handleServeOrder = async (orderId) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await updateOrderStatus(orderId, 'served');
      await fetchWaiterData();
      addToast({ message: 'Rendelés kiszolgálva!', type: 'success' });
    } catch (err) {
      console.error('Error serving order:', err);
      addToast({ message: 'Nem sikerült kiszolgálni a rendelést.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewOrder = async () => {
    if (!selectedTable) {
      addToast({ message: 'Kérlek válassz ki egy asztalt először!', type: 'info' });
      return;
    }
    
    try {
      // Create a new cart for this table
      const cartData = {
        table_id: selectedTable.id,
        waiter_id: user?.id
      };
      const newCart = await createCart(cartData);
      setCurrentCartId(newCart.id || newCart.cart_id);
      setCart([]);
      setShowOrderModal(true);
    } catch (err) {
      console.error('Error creating cart:', err);
      addToast({ message: 'Nem sikerült létrehozni a kosarat.', type: 'error' });
    }
  };

  const handleAddToCart = async (menuItem) => {
    try {
      if (!currentCartId) {
        addToast({ message: 'Nincs aktív kosár.', type: 'error' });
        return;
      }

      // Always persist to backend API
      const result = await addItemToCart(currentCartId, {
        menu_item_id: menuItem.id,
        quantity: 1,
        unit_price: menuItem.price,
        note: ''
      });

      setCart(addItemToCartState(cart, menuItem, result?.id));
    } catch (err) {
      console.error('Error adding to cart:', err);
      addToast({ message: 'Nem sikerült hozzáadni a tételt.', type: 'error' });
    }
  };

  const handleRemoveFromCart = async (menuItemId) => {
    try {
      if (currentCartId) {
        const item = cart.find(i => i.menu_item_id === menuItemId);
        if (item?.cart_item_id) {
          await removeItemFromCart(currentCartId, item.cart_item_id);
        }
      }
      setCart(cart.filter(item => item.menu_item_id !== menuItemId));
    } catch (err) {
      console.error('Error removing from cart:', err);
      setCart(cart.filter(item => item.menu_item_id !== menuItemId));
    }
  };

  const handleUpdateCartQuantity = async (menuItemId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(menuItemId);
      return;
    }
    try {
      const item = cart.find(i => i.menu_item_id === menuItemId);
      if (currentCartId && item?.cart_item_id) {
        await updateCartItem(currentCartId, item.cart_item_id, {
          quantity: newQuantity,
          note: item.note || ''
        });
      }
    } catch (err) {
      console.error('Error updating cart quantity:', err);
    }
    setCart(cart.map(item =>
      item.menu_item_id === menuItemId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const handleSubmitOrder = async () => {
    if (submitting) return;
    try {
      if (!currentCartId || cart.length === 0) {
        addToast({ message: 'A kosár üres.', type: 'info' });
        return;
      }
      setSubmitting(true);

      // Create order from cart
      await createOrderFromCart({ cart_id: currentCartId });
      
      // Update table status to occupied
      await updateTableStatus(selectedTable.id, 'occupied');
      
      // Reset state
      setShowOrderModal(false);
      setCart([]);
      setCurrentCartId(null);
      
      // Refresh data
      await fetchWaiterData();
      
      addToast({ message: 'Rendelés sikeresen leadva!', type: 'success' });
    } catch (err) {
      console.error('Error submitting order:', err);
      addToast({ message: 'Nem sikerült leadni a rendelést.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewMenu = () => {
    setShowMenuModal(true);
  };

  const handleCreateBill = async () => {
    if (!selectedTable) {
      addToast({ message: 'Kérlek válassz ki egy asztalt először!', type: 'info' });
      return;
    }
    
    // Check for ready orders
    const tableOrders = getBillableOrdersForTable(orders, selectedTable);

    if (tableOrders.length === 0) {
      addToast({
        message: `Nincs számlázható rendelés a(z) ${selectedTable.table_number}. asztalnál.`,
        type: 'info'
      });
      return;
    }
    
    try {
      // Create bill
      const billResponse = await createBill({
        table_id: selectedTable.id,
        waiter_id: user?.id,
        payment_method: 'cash' // Default payment method
      });
      
      // Set bill data and show modal
      setBillData({
        ...billResponse,
        totalAmount: Number(billResponse.totalAmount) || 0,
        table_number: selectedTable.table_number,
        orders: tableOrders
      });
      setShowBillModal(true);
      
    } catch (err) {
      console.error('Error creating bill:', err);
      addToast({ message: 'Nem sikerült létrehozni a számlát.', type: 'error' });
    }
  };
  
  const handlePayBill = async (paymentMethod) => {
    if (!billData || submitting) return;
    setSubmitting(true);

    try {
      await payBill(billData.billId, { payment_method: paymentMethod });

      // Update table status to available
      await updateTableStatus(selectedTable.id, 'available');

      // Close modal and refresh data
      setShowBillModal(false);
      setBillData(null);
      await fetchWaiterData();

      addToast({ message: 'Számla sikeresen kifizetve!', type: 'success' });
    } catch (err) {
      console.error('Error paying bill:', err);
      addToast({ message: 'Nem sikerült kifizetni a számlát.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReserveTable = async () => {
    if (!selectedTable) {
      addToast({ message: 'Kérlek válassz ki egy asztalt először!', type: 'info' });
      return;
    }
    if (selectedTable.status !== 'available') {
      addToast({
        message: `A(z) ${selectedTable.table_number}. asztal nem elérhető (${selectedTable.status}).`,
        type: 'info'
      });
      return;
    }
    
    try {
      await updateTableStatus(selectedTable.id, 'reserved');
      await fetchWaiterData();
      addToast({ message: `${selectedTable.table_number}. asztal sikeresen lefoglalva.`, type: 'success' });
    } catch (err) {
      console.error('Error reserving table:', err);
      addToast({ message: 'Nem sikerült lefoglalni az asztalt.', type: 'error' });
    }
  };

  const handleFreeTable = async () => {
    if (!selectedTable) return;
    try {
      await updateTableStatus(selectedTable.id, 'available');
      setSelectedTable(null);
      await fetchWaiterData();
      addToast({ message: `${selectedTable.table_number}. asztal felszabadítva.`, type: 'success' });
    } catch (err) {
      console.error('Error freeing table:', err);
      addToast({ message: 'Nem sikerült felszabadítani az asztalt.', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent">
              Pincér Dashboard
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
              <p className="text-zinc-400">Adatok betöltése...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-800 rounded-xl p-6 text-center">
            <svg className="w-12 h-12 text-red-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={fetchWaiterData}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              Újrapróbálás
            </button>
          </div>
        ) : (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-400 text-sm font-medium">Asztalok</h3>
                  <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <p className="text-3xl font-bold">{stats.totalTables}</p>
                <p className="text-xs text-zinc-500 mt-1">{stats.occupiedTables} foglalt, {stats.freeTables} szabad</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-zinc-400 text-sm font-medium">Aktív rendelések</h3>
                  <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                </div>
                <p className="text-3xl font-bold">{stats.activeOrders}</p>
                <p className="text-xs text-zinc-500 mt-1">{stats.preparingOrders} készülő, {stats.readyOrders} elkészült</p>
              </div>
            </div>
          </>
        )}

        {/* Restaurant Floor Plan - Designer View */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">
              Étterem Térkép
            </h2>
            <div className="flex gap-2 text-xs">
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-600/20 rounded"></span> Szabad</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-600/20 rounded"></span> Foglalt</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-yellow-600/20 rounded"></span> Foglalva</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-zinc-700 rounded"></span> Nem elérhető</span>
            </div>
          </div>
          
          <div 
            className="relative bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden h-[600px]"
            style={{
              backgroundImage: `radial-gradient(circle, #333 1px, transparent 1px)`,
              backgroundSize: `20px 20px`
            }}
          >
            {tables.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-zinc-500">
                Nincs elérhető asztal
              </div>
            ) : (
              tables.map(table => {
                const statusConfig = {
                  available: { label: 'Szabad', bgColor: 'bg-green-600/20', borderColor: 'border-green-600', textColor: 'text-green-400' },
                  occupied: { label: 'Foglalt', bgColor: 'bg-red-600/20', borderColor: 'border-red-600', textColor: 'text-red-400' },
                  reserved: { label: 'Foglalva', bgColor: 'bg-yellow-600/20', borderColor: 'border-yellow-600', textColor: 'text-yellow-400' },
                  out_of_service: { label: 'Nem elérhető', bgColor: 'bg-zinc-700', borderColor: 'border-zinc-600', textColor: 'text-zinc-500' },
                };
                const config = statusConfig[table.status] || statusConfig.available;
                
                return (
                  <button 
                    key={table.id}
                    onClick={() => handleTableClick(table)}
                    className={`absolute select-none flex items-center justify-center transition-all ${
                      table.type === 'wall' 
                        ? 'bg-zinc-700 cursor-default' 
                        : `${config.bgColor} border-2 ${
                            selectedTable?.id === table.id 
                              ? 'border-purple-600 ring-2 ring-purple-600/50 scale-105 z-10' 
                              : config.borderColor
                          } rounded-xl hover:scale-105 hover:shadow-lg cursor-pointer`
                    }`}
                    style={{
                      left: table.x_pos || 0,
                      top: table.y_pos || 0,
                      width: table.width || 60,
                      height: table.height || 60,
                    }}
                  >
                    {table.type === 'table' && (
                      <div className="flex flex-col items-center p-2">
                        <div className="text-xl font-bold text-white">{table.table_number}</div>
                        <div className="text-[10px] text-zinc-400">{table.capacity} fő</div>
                        {table.width >= 60 && <div className={`text-[10px] mt-1 ${config.textColor}`}>{config.label}</div>}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Action Buttons and Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">
              Műveletek
            </h2>
            <div className="space-y-3">
              <button 
                onClick={handleNewOrder}
                disabled={!selectedTable}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 rounded-lg transition-all font-medium shadow-lg hover:shadow-purple-600/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Új rendelés felvétele
              </button>
              <button 
                onClick={handleViewMenu}
                className="w-full px-4 py-3 bg-zinc-800 hover:bg-zinc-750 rounded-lg transition-colors"
              >
                Menü megtekintése
              </button>
              <button 
                onClick={handleCreateBill}
                disabled={!selectedTable}
                className="w-full px-4 py-3 bg-zinc-800 hover:bg-zinc-750 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Számla kiállítása
              </button>
              <button
                onClick={handleReserveTable}
                disabled={!selectedTable || selectedTable?.status !== 'available'}
                className="w-full px-4 py-3 bg-zinc-800 hover:bg-zinc-750 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Asztal foglalása
              </button>
              <button
                onClick={handleFreeTable}
                disabled={!selectedTable || selectedTable?.status === 'available'}
                className="w-full px-4 py-3 bg-yellow-600/20 text-yellow-400 hover:bg-yellow-600/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Foglalás visszavonása
              </button>
            </div>
            {selectedTable && (
              <div className="mt-4 p-3 bg-purple-600/10 border border-purple-600/30 rounded-lg">
                <p className="text-sm text-purple-300">Kiválasztva:</p>
                <p className="font-bold text-white">{selectedTable.table_number}. asztal ({selectedTable.capacity} fő)</p>
              </div>
            )}
          </div>

          {/* Active Orders */}
          <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">
              Aktív Rendelések
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {orders.filter(o => o.status !== 'served' && o.status !== 'cancelled').length === 0 ? (
                <p className="text-zinc-500 text-center py-8">Nincs aktív rendelés</p>
              ) : (
                orders.filter(o => o.status !== 'served' && o.status !== 'cancelled').map(order => {
                  const statusConfig = {
                    pending: { label: 'Várakozik', bgColor: 'bg-red-600/20', textColor: 'text-red-400' },
                    preparing: { label: 'Készül', bgColor: 'bg-yellow-600/20', textColor: 'text-yellow-400' },
                    ready: { label: 'Kész', bgColor: 'bg-green-600/20', textColor: 'text-green-400' },
                  };
                  const config = statusConfig[order.status] || statusConfig.pending;
                  const itemsList = order.items?.map(item => item.name || item.item_name).join(', ') || 'N/A';
                  const itemsCount = order.items?.length || 0;
                  
                  return (
                    <div 
                      key={order.id}
                      onClick={() => handleOrderClick(order)}
                      className={`w-full text-left px-4 py-3 rounded-lg transition-colors cursor-pointer ${
                        selectedOrder?.id === order.id 
                          ? 'bg-purple-600/20 border-2 border-purple-600' 
                          : 'bg-zinc-800 hover:bg-zinc-750 border-2 border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-medium">{order.table_number || order.table_id}. asztal rendelése</p>
                          <p className="text-xs text-zinc-400">{itemsCount} tétel</p>
                        </div>
                        <span className={`px-3 py-1 ${config.bgColor} ${config.textColor} text-xs rounded-full`}>
                          {config.label}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-400 truncate">{itemsList}</p>
                      {order.status === 'ready' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleServeOrder(order.id);
                          }}
                          className="mt-2 w-full px-3 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          Kiszolgálva
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Order Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-zinc-800">
              <h3 className="text-2xl font-bold text-white">
                Új rendelés - {selectedTable?.table_number}. asztal
              </h3>
              <button
                onClick={() => {
                  setShowOrderModal(false);
                  setCart([]);
                  setCurrentCartId(null);
                }}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Menu Items */}
                <div>
                  <h4 className="text-lg font-semibold mb-4 text-purple-400">Menü</h4>
                  <div className="space-y-2">
                    {menuItems.filter(item => item.available).map(item => (
                      <button
                        key={item.id}
                        onClick={() => handleAddToCart(item)}
                        className="w-full text-left px-4 py-3 bg-zinc-800 hover:bg-zinc-750 rounded-lg transition-colors border border-zinc-700"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-white">{item.name}</p>
                            <p className="text-xs text-zinc-400">{item.description || 'Nincs leírás'}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-purple-400">{item.price} Ft</p>
                            <button className="text-xs text-green-400 hover:text-green-300">+ Hozzáad</button>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cart */}
                <div>
                  <h4 className="text-lg font-semibold mb-4 text-purple-400">Kosár</h4>
                  {cart.length === 0 ? (
                    <div className="text-center py-12 text-zinc-500">
                      <svg className="w-16 h-16 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="text-sm">A kosár üres</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2 mb-4">
                        {cart.map(item => (
                          <div key={item.menu_item_id} className="px-4 py-3 bg-zinc-800 rounded-lg border border-zinc-700">
                            <div className="flex justify-between items-center mb-2">
                              <p className="font-medium text-white">{item.name}</p>
                              <button
                                onClick={() => handleRemoveFromCart(item.menu_item_id)}
                                className="text-red-400 hover:text-red-300"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleUpdateCartQuantity(item.menu_item_id, item.quantity - 1)}
                                  className="w-6 h-6 bg-zinc-700 hover:bg-zinc-600 rounded flex items-center justify-center"
                                >
                                  -
                                </button>
                                <span className="text-white font-medium w-8 text-center">{item.quantity}</span>
                                <button
                                  onClick={() => handleUpdateCartQuantity(item.menu_item_id, item.quantity + 1)}
                                  className="w-6 h-6 bg-zinc-700 hover:bg-zinc-600 rounded flex items-center justify-center"
                                >
                                  +
                                </button>
                              </div>
                              <p className="text-purple-400 font-bold">{(item.unit_price * item.quantity).toLocaleString('hu-HU')} Ft</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-zinc-700 pt-4">
                        <div className="flex justify-between items-center text-lg font-bold mb-4">
                          <span className="text-white">Összesen:</span>
                          <span className="text-purple-400">
                            {cart.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0).toLocaleString('hu-HU')} Ft
                          </span>
                        </div>
                        <button
                          onClick={handleSubmitOrder}
                          className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 rounded-lg transition-all font-medium shadow-lg"
                        >
                          Rendelés leadása
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu Modal */}
      {showMenuModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-zinc-800">
              <h3 className="text-2xl font-bold text-white">Menü</h3>
              <button
                onClick={() => setShowMenuModal(false)}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {menuItems.map(item => (
                  <div
                    key={item.id}
                    className={`px-4 py-4 rounded-lg border ${
                      item.available 
                        ? 'bg-zinc-800 border-zinc-700' 
                        : 'bg-zinc-800/50 border-zinc-700/50 opacity-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold text-white">{item.name}</h4>
                        <p className="text-xs text-zinc-400 mt-1">{item.description || 'Nincs leírás'}</p>
                      </div>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${
                        item.available 
                          ? 'bg-green-600/20 text-green-400' 
                          : 'bg-red-600/20 text-red-400'
                      }`}>
                        {item.available ? 'Elérhető' : 'Nem elérhető'}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-purple-400">{item.price} Ft</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Split Bill Modal - Főszám beállítása */}
      {showSplitModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-white mb-4">Számlaosztás</h3>
            <p className="text-zinc-400 mb-4">Hány főre szeretnéd osztani a számlát?</p>
            
            <div className="flex items-center justify-center gap-4 mb-6">
              <button
                onClick={() => setSplitCount(Math.max(2, splitCount - 1))}
                className="w-12 h-12 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-2xl font-bold"
              >
                -
              </button>
              <span className="text-4xl font-bold text-purple-400 w-16 text-center">{splitCount}</span>
              <button
                onClick={() => setSplitCount(splitCount + 1)}
                className="w-12 h-12 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-2xl font-bold"
              >
                +
              </button>
            </div>
            
            <div className="bg-zinc-800 rounded-lg p-4 mb-6">
              <p className="text-zinc-400 text-sm">Végösszeg:</p>
              <p className="text-xl font-bold text-white">{billData?.totalAmount?.toLocaleString('hu-HU')} Ft</p>
              <p className="text-zinc-400 text-sm mt-2">Egy főre eső összeg:</p>
              <p className="text-xl font-bold text-purple-400">
                {Math.ceil(billData?.totalAmount / splitCount).toLocaleString('hu-HU')} Ft
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowSplitModal(false);
                  setSplitCount(2);
                  setShowBillModal(true);
                }}
                className="flex-1 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
              >
                Mégse
              </button>
              <button
                onClick={() => {
                  setShowSplitModal(false);
                  setCurrentSplitPayment(1);
                  setShowSplitPaymentModal(true);
                }}
                className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors font-medium"
              >
                Tovább
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Split Payment Modal - Fizetési lépések */}
      {showSplitPaymentModal && billData && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-white mb-2">
              {currentSplitPayment}. fizetés / {splitCount}
            </h3>
            <p className="text-zinc-400 mb-4">
              {currentSplitPayment === splitCount ? 'Utolsó fizetés' : `Még ${splitCount - currentSplitPayment} fizetés van hátra`}
            </p>
            
            <div className="bg-purple-600/10 border border-purple-600/30 rounded-lg p-4 mb-6">
              <p className="text-zinc-400 text-sm">Fizetendő összeg:</p>
              <p className="text-3xl font-bold text-purple-400">
                {Math.ceil(billData?.totalAmount / splitCount).toLocaleString('hu-HU')} Ft
              </p>
            </div>
            
            {/* Terminal-szerű fizetési felület */}
            <div className="bg-zinc-950 border border-zinc-700 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
              </div>
              <p className="text-center text-zinc-400 text-sm">Válassz fizetési módot</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={async () => {
                  if (currentSplitPayment < splitCount) {
                    setCurrentSplitPayment(currentSplitPayment + 1);
                    addToast({ message: `${currentSplitPayment}. fizetés sikeres!`, type: 'success' });
                  } else {
                    await handlePayBill('cash');
                    setShowSplitPaymentModal(false);
                    setSplitCount(2);
                    setCurrentSplitPayment(1);
                  }
                }}
                className="px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg transition-colors font-medium"
              >
                Készpénz
              </button>
              <button
                onClick={async () => {
                  if (currentSplitPayment < splitCount) {
                    setCurrentSplitPayment(currentSplitPayment + 1);
                    addToast({ message: `${currentSplitPayment}. fizetés sikeres!`, type: 'success' });
                  } else {
                    await handlePayBill('card');
                    setShowSplitPaymentModal(false);
                    setSplitCount(2);
                    setCurrentSplitPayment(1);
                  }
                }}
                className="px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium"
              >
                Kártya
              </button>
            </div>
            
            <button
              onClick={() => {
                setShowSplitPaymentModal(false);
                setShowSplitModal(true);
              }}
              className="w-full px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors text-sm"
            >
              Vissza
            </button>
          </div>
        </div>
      )}

      {/* Bill Modal */}
      {showBillModal && billData && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-zinc-800">
              <h3 className="text-2xl font-bold text-white">
                Számla - {billData.table_number}. asztal
              </h3>
              <button
                onClick={() => {
                  setShowBillModal(false);
                  setBillData(null);
                }}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                {/* Bill Info */}
                <div className="bg-zinc-800 rounded-lg p-4 border border-zinc-700">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-zinc-400">Számlaszám:</p>
                      <p className="text-white font-medium">{billData.billNumber}</p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Asztal:</p>
                      <p className="text-white font-medium">{billData.table_number}. asztal</p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Pincér:</p>
                      <p className="text-white font-medium">{user?.full_name}</p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Rendelések száma:</p>
                      <p className="text-white font-medium">{billData.orders?.length || 0} db</p>
                    </div>
                  </div>
                </div>

                {/* Orders Summary */}
                <div>
                  <h4 className="text-lg font-semibold text-white mb-3">Rendelések</h4>
                  <div className="space-y-2">
                    {billData.orders?.map((order, idx) => (
                      <div key={order.id} className="bg-zinc-800 rounded-lg p-3 border border-zinc-700">
                        <p className="text-sm text-zinc-400 mb-2">Rendelés #{idx + 1}</p>
                        <div className="space-y-1">
                          {order.items?.map((item, itemIdx) => (
                            <div key={itemIdx} className="flex justify-between text-sm">
                              <span className="text-white">{item.quantity}x {item.name || item.item_name}</span>
                              <span className="text-purple-400 font-medium">
                                {(item.quantity * item.unit_price).toLocaleString('hu-HU')} Ft
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total */}
                <div className="bg-purple-600/10 border border-purple-600/30 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-white">Végösszeg:</span>
                    <span className="text-2xl font-bold text-purple-400">
                      {billData.totalAmount?.toLocaleString('hu-HU')} Ft
                    </span>
                  </div>
                </div>

                {/* Payment Methods */}
                <div>
                  <h4 className="text-lg font-semibold text-white mb-3">Fizetési mód</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handlePayBill('cash')}
                      className="px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg transition-colors font-medium"
                    >
                      Készpénz
                    </button>
                    <button
                      onClick={() => handlePayBill('card')}
                      className="px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium"
                    >
                      Kártya
                    </button>
                    <button
                      onClick={() => {
                        setShowBillModal(false);
                        setShowSplitModal(true);
                      }}
                      className="px-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors font-medium col-span-2"
                    >
                      Számlaosztás
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WaiterDashboard;

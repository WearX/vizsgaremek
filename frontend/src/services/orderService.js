import api from './api';

export const getOrders = async (params = {}) => {
  const response = await api.get('/orders', { params });
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

export const createOrderFromCart = async (orderData) => {
  const response = await api.post('/orders', orderData);
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await api.patch(`/orders/${id}/status`, { status });
  return response.data;
};

export const updateOrderItemStatus = async (orderId, itemId, status) => {
  const response = await api.patch(`/orders/${orderId}/items/${itemId}`, { status });
  return response.data;
};

export default {
  getOrders,
  getOrderById,
  createOrderFromCart,
  updateOrderStatus,
  updateOrderItemStatus,
};

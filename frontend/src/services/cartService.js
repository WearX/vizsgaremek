import api from './api';

export const createCart = async (cartData) => {
  const response = await api.post('/cart', cartData);
  return response.data;
};

export const getCartContent = async (id) => {
  const response = await api.get(`/cart/${id}`);
  return response.data;
};

export const addItemToCart = async (cartId, itemData) => {
  const response = await api.post(`/cart/${cartId}/items`, itemData);
  return response.data;
};

export const updateCartItem = async (cartId, itemId, itemData) => {
  const response = await api.put(`/cart/${cartId}/items/${itemId}`, itemData);
  return response.data;
};

export const removeItemFromCart = async (cartId, itemId) => {
  const response = await api.delete(`/cart/${cartId}/items/${itemId}`);
  return response.data;
};

export const deleteCart = async (id) => {
  const response = await api.delete(`/cart/${id}`);
  return response.data;
};

export default {
  createCart,
  getCartContent,
  addItemToCart,
  updateCartItem,
  removeItemFromCart,
  deleteCart,
};

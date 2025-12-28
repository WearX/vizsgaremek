import api from './api';

export const getAllMenu = async () => {
  const response = await api.get('/menu');
  return response.data;
};

export const getMenuById = async (id) => {
  const response = await api.get(`/menu/${id}`);
  return response.data;
};

export const getMenuByCategory = async (categoryId) => {
  const response = await api.get(`/menu/category/${categoryId}`);
  return response.data;
};

export const addMenuItem = async (menuData) => {
  const response = await api.post('/menu', menuData);
  return response.data;
};

export const updateMenuItem = async (id, menuData) => {
  const response = await api.put(`/menu/${id}`, menuData);
  return response.data;
};

export const deleteMenuItem = async (id) => {
  const response = await api.delete(`/menu/${id}`);
  return response.data;
};

export default {
  getAllMenu,
  getMenuById,
  getMenuByCategory,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
};

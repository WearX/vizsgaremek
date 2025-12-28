import api from './api';

export const getDailyStats = async (date = null) => {
  const params = date ? { date } : {};
  const response = await api.get('/stats/daily', { params });
  return response.data;
};

export const getWeeklyStats = async (date = null) => {
  const params = date ? { date } : {};
  const response = await api.get('/stats/weekly', { params });
  return response.data;
};

export const getMonthlyStats = async (date = null) => {
  const params = date ? { date } : {};
  const response = await api.get('/stats/monthly', { params });
  return response.data;
};

export const getPopularItems = async (date = null, limit = null) => {
  const params = {};
  if (date) params.date = date;
  if (limit) params.limit = limit;
  const response = await api.get('/stats/popular-items', { params });
  return response.data;
};

export default {
  getDailyStats,
  getWeeklyStats,
  getMonthlyStats,
  getPopularItems,
};

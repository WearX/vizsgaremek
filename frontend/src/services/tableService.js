import api from './api';

export const getAllTables = async () => {
  const response = await api.get('/tables');
  return response.data;
};

export const getTableById = async (id) => {
  const response = await api.get(`/tables/${id}`);
  return response.data;
};

export const createTable = async (tableData) => {
  const response = await api.post('/tables', tableData);
  return response.data;
};

export const updateTableStatus = async (id, status) => {
  const response = await api.patch(`/tables/${id}/status`, { status });
  return response.data;
};

export const deleteTable = async (id) => {
  const response = await api.delete(`/tables/${id}`);
  return response.data;
};

export const updateTablePosition = async (id, positionData) => {
  const response = await api.patch(`/tables/${id}/position`, positionData);
  return response.data;
};

export default {
  getAllTables,
  getTableById,
  createTable,
  updateTableStatus,
  updateTablePosition,
  deleteTable,
};

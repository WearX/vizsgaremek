import api from './api';

export const createBill = async (billData) => {
  const response = await api.post('/bills', billData);
  return response.data;
};

export const getBillById = async (id) => {
  const response = await api.get(`/bills/${id}`);
  return response.data;
};

export const payBill = async (id, paymentData) => {
  const response = await api.patch(`/bills/${id}/pay`, paymentData);
  return response.data;
};

export const splitBill = async (id, splitData) => {
  const response = await api.post(`/bills/${id}/split`, splitData);
  return response.data;
};

export const getSplitBills = async (id) => {
  const response = await api.get(`/bills/${id}/split`);
  return response.data;
};

export const paySplitBill = async (id, paymentData) => {
  const response = await api.patch(`/bills/split/${id}/pay`, paymentData);
  return response.data;
};

export default {
  createBill,
  getBillById,
  payBill,
  splitBill,
  getSplitBills,
  paySplitBill,
};

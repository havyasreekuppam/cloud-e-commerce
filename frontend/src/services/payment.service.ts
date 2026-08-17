import api from './api';
import { PaymentIntent } from '../types';

const paymentService = {
  createPaymentIntent: async (orderId: string, amount: number): Promise<PaymentIntent> => {
    const response = await api.post('/payments/intent', { orderId, amount });
    return response.data;
  },

  confirmPayment: async (paymentIntentId: string): Promise<PaymentIntent> => {
    const response = await api.post(`/payments/${paymentIntentId}/confirm`);
    return response.data;
  },

  getPaymentStatus: async (paymentIntentId: string): Promise<PaymentIntent> => {
    const response = await api.get(`/payments/${paymentIntentId}`);
    return response.data;
  },

  getPaymentHistory: async (): Promise<PaymentIntent[]> => {
    const response = await api.get('/payments/history');
    return response.data;
  },

  refund: async (paymentIntentId: string, amount?: number): Promise<PaymentIntent> => {
    const response = await api.post(`/payments/${paymentIntentId}/refund`, { amount });
    return response.data;
  },
};

export default paymentService;

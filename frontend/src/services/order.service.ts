import api from './api';
import { Order, PaginatedResponse, OrderStatus } from '../types';

interface OrderFilters {
  status?: OrderStatus;
  page?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
}

const orderService = {
  getOrders: async (filters?: OrderFilters): Promise<PaginatedResponse<Order>> => {
    const response = await api.get('/orders', { params: filters });
    return response.data;
  },

  getOrder: async (id: string): Promise<Order> => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  createOrder: async (data: {
    items: { productId: string; quantity: number }[];
    shippingAddress: Order['shippingAddress'];
    paymentMethod: string;
    couponCode?: string;
  }): Promise<Order> => {
    const response = await api.post('/orders', data);
    return response.data;
  },

  cancelOrder: async (id: string): Promise<Order> => {
    const response = await api.put(`/orders/${id}/cancel`);
    return response.data;
  },

  updateOrderStatus: async (id: string, status: OrderStatus): Promise<Order> => {
    const response = await api.put(`/orders/${id}/status`, { status });
    return response.data;
  },

  refundOrder: async (id: string): Promise<Order> => {
    const response = await api.post(`/orders/${id}/refund`);
    return response.data;
  },

  downloadInvoice: async (id: string): Promise<Blob> => {
    const response = await api.get(`/orders/${id}/invoice`, { responseType: 'blob' });
    return response.data;
  },

  getTracking: async (id: string): Promise<{ status: string; location: string; timestamp: string }[]> => {
    const response = await api.get(`/orders/${id}/tracking`);
    return response.data;
  },
};

export default orderService;

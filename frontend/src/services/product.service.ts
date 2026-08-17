import api from './api';
import { Product, PaginatedResponse, Review } from '../types';

interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  inStock?: boolean;
  search?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

const productService = {
  getProducts: async (filters?: ProductFilters): Promise<PaginatedResponse<Product>> => {
    const response = await api.get('/products', { params: filters });
    return response.data;
  },

  getProduct: async (id: string): Promise<Product> => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  createProduct: async (data: Partial<Product>): Promise<Product> => {
    const response = await api.post('/products', data);
    return response.data;
  },

  updateProduct: async (id: string, data: Partial<Product>): Promise<Product> => {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
  },

  getReviews: async (productId: string): Promise<Review[]> => {
    const response = await api.get(`/products/${productId}/reviews`);
    return response.data;
  },

  addReview: async (productId: string, data: { rating: number; comment: string }): Promise<Review> => {
    const response = await api.post(`/products/${productId}/reviews`, data);
    return response.data;
  },

  getCategories: async (): Promise<{ id: string; name: string; productCount: number }[]> => {
    const response = await api.get('/products/categories');
    return response.data;
  },

  importCSV: async (file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    await api.post('/products/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  exportCSV: async (): Promise<Blob> => {
    const response = await api.get('/products/export', { responseType: 'blob' });
    return response.data;
  },
};

export default productService;

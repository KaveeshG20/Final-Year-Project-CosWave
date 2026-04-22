import type { PortfolioItem, PortfolioCreatePayload, PortfolioUpdatePayload, PortfolioFilters } from '../types/portfolio.types';
import api from '../lib/axios';

export const portfolioService = {
  async getAll(filters?: PortfolioFilters): Promise<{ items: PortfolioItem[]; total: number }> {
    const params: Record<string, string> = {};
    if (filters?.category) params.category = filters.category;
    if (filters?.tag) params.tag = filters.tag;
    if (filters?.search) params.search = filters.search;
    const response = await api.get('/portfolio', { params });
    return response.data.data;
  },

  async getById(id: string): Promise<PortfolioItem> {
    const response = await api.get(`/portfolio/${id}`);
    return response.data.data;
  },

  async getByUserId(userId: string): Promise<PortfolioItem[]> {
    const response = await api.get('/portfolio', { params: { userId } });
    return response.data.data.items;
  },

  async create(_userId: string, payload: PortfolioCreatePayload): Promise<PortfolioItem> {
    // The backend identifies the user from the JWT token
    const response = await api.post('/portfolio', payload);
    return response.data.data;
  },

  async update(id: string, _userId: string, payload: PortfolioUpdatePayload): Promise<PortfolioItem> {
    const response = await api.put(`/portfolio/${id}`, payload);
    return response.data.data;
  },

  async delete(id: string, _userId: string): Promise<void> {
    await api.delete(`/portfolio/${id}`);
  },

  async deleteByAdmin(id: string): Promise<void> {
    await api.delete(`/portfolio/${id}`);
  },

  async toggleLike(id: string): Promise<{ liked: boolean; like_count: number }> {
    const response = await api.post(`/portfolio/${id}/like`);
    return response.data.data;
  },
};

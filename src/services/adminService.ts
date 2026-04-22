import type { User } from '../types/user.types';
import type { PortfolioItem } from '../types/portfolio.types';
import api from '../lib/axios';

export interface AdminStats {
  totalUsers: number;
  totalPortfolio: number;
  totalProjects: number;
  totalEvents: number;
  suspendedUsers: number;
}

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const response = await api.get('/admin/stats');
    return response.data.data;
  },

  async getUsers(): Promise<(User & { display_name: string; username: string })[]> {
    const response = await api.get('/admin/users');
    return response.data.data;
  },

  async suspendUser(userId: string): Promise<void> {
    await api.put(`/admin/users/${userId}/suspend`);
  },

  async unsuspendUser(userId: string): Promise<void> {
    await api.put(`/admin/users/${userId}/unsuspend`);
  },

  async deleteUser(userId: string): Promise<void> {
    await api.delete(`/admin/users/${userId}`);
  },

  async getAllContent(): Promise<PortfolioItem[]> {
    const response = await api.get('/admin/content');
    return response.data.data;
  },

  async deleteContent(id: string): Promise<void> {
    await api.delete(`/admin/content/${id}`);
  },

  async getRegistrations(): Promise<AdminRegistration[]> {
    const response = await api.get('/admin/registrations');
    return response.data.data;
  },

  async updateRegistrationStatus(id: string, status: string): Promise<void> {
    await api.put(`/admin/registrations/${id}`, { status });
  },

  async getAnalytics(): Promise<AdminAnalytics> {
    const response = await api.get('/admin/analytics');
    return response.data.data;
  },
};

export interface AdminAnalytics {
  portfolioByCategory: { category: string; count: number }[];
  registrationsByEvent: { event_title: string; count: number }[];
  usersByMonth: { month: string; count: number }[];
}

export interface AdminRegistration {
  _id: string;
  event_id: string;
  user_id: string;
  status: string;
  created_at: string;
  event_title: string;
  event_datetime: string | null;
  event_location: string;
  user_email: string;
  display_name: string;
  username: string;
}

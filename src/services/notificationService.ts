import type { Notification } from '../types/notification.types';
import api from '../lib/axios';

export const notificationService = {
  async getAll(_userId: string): Promise<Notification[]> {
    const response = await api.get('/notifications');
    return response.data.data;
  },

  async getUnreadCount(_userId: string): Promise<number> {
    const response = await api.get('/notifications');
    const notifications: Notification[] = response.data.data;
    return notifications.filter(n => !n.read_at).length;
  },

  async markRead(notificationId: string): Promise<void> {
    await api.put(`/notifications/${notificationId}/read`);
  },

  async markAllRead(_userId: string): Promise<void> {
    await api.put('/notifications/read-all');
  },
};

import api from './axiosInstance';
import type { Notification, Page, PageParams } from '@/types';

const notificationService = {
  getAll: async (params: PageParams = {}): Promise<Page<Notification>> => {
    const res = await api.get<Page<Notification>>('/notifications', {
      params: { page: params.page ?? 0, size: params.size ?? 20 },
    });
    return res.data;
  },

  getUnreadCount: async (): Promise<number> => {
    const res = await api.get<{ count: number }>('/notifications/unread-count');
    return res.data.count;
  },

  markAsRead: async (id: number): Promise<void> => {
    await api.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: async (): Promise<void> => {
    await api.patch('/notifications/read-all');
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/notifications/${id}`);
  },
};

export default notificationService;

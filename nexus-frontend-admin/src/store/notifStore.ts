import { create } from 'zustand';
import type { Notification } from '@/types';

interface NotifState {
  notifications: Notification[];
  unreadCount: number;
  setNotifications: (n: Notification[]) => void;
  setUnreadCount: (c: number) => void;
  markRead: (id: number) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
}

export const useNotifStore = create<NotifState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  setNotifications: (notifications) => set({ notifications }),
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  markRead: (id) => {
    set({
      notifications: get().notifications.map((n) => n.id === id ? { ...n, lu: true } : n),
      unreadCount: Math.max(0, get().unreadCount - 1),
    });
  },
  markAllRead: () => set({ notifications: get().notifications.map((n) => ({ ...n, lu: true })), unreadCount: 0 }),
  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));

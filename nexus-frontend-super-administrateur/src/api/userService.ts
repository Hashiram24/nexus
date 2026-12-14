import api from './axiosInstance';
import type { User, Page, PageParams } from '@/types';

export interface UserFilters extends PageParams {
  search?: string;
  role?: string;
  actif?: boolean;
}

export interface UpdateProfileRequest {
  prenom?: string;
  nom?: string;
  telephone?: string;
}

export interface UpdatePasswordRequest {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}

const userService = {
  getAll: async (filters: UserFilters = {}): Promise<Page<User>> => {
    const params = {
      page: filters.page ?? 0,
      size: filters.size ?? 20,
      ...(filters.search && { search: filters.search }),
      ...(filters.role && { role: filters.role }),
      ...(filters.actif !== undefined && { actif: filters.actif }),
    };
    const res = await api.get<Page<User>>('/users', { params });
    return res.data;
  },

  getById: async (id: number): Promise<User> => {
    const res = await api.get<User>(`/users/${id}`);
    return res.data;
  },

  getMe: async (): Promise<User> => {
    const res = await api.get<User>('/users/me');
    return res.data;
  },

  updateMe: async (data: UpdateProfileRequest): Promise<User> => {
    const res = await api.put<User>('/users/me', data);
    return res.data;
  },

  updatePassword: async (data: UpdatePasswordRequest): Promise<void> => {
    await api.patch('/users/me/password', data);
  },

  toggleBlock: async (id: number): Promise<User> => {
    const res = await api.patch<User>(`/users/${id}/toggle-block`);
    return res.data;
  },

  updateRole: async (id: number, role: string): Promise<User> => {
    const res = await api.patch<User>(`/users/${id}/role`, { role });
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },

  getStats: async (): Promise<{ total: number; actifs: number; enAttente: number; inactifs: number }> => {
    const res = await api.get('/users/stats');
    return res.data;
  },
};

export default userService;

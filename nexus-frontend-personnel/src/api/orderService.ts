import api from './axiosInstance';
import type { Commande, CommandeCreateRequest, Page, PageParams } from '@/types';

export interface OrderFilters extends PageParams {
  statut?: string;
  search?: string;
}

const orderService = {
  getMyOrders: async (filters: OrderFilters = {}): Promise<Page<Commande>> => {
    const params = { page: filters.page ?? 0, size: filters.size ?? 10, ...(filters.statut && { statut: filters.statut }), ...(filters.search && { search: filters.search }) };
    const res = await api.get<Page<Commande>>('/orders/me', { params });
    return res.data;
  },

  getAll: async (filters: OrderFilters = {}): Promise<Page<Commande>> => {
    const params = { page: filters.page ?? 0, size: filters.size ?? 20, ...(filters.statut && { statut: filters.statut }), ...(filters.search && { search: filters.search }) };
    const res = await api.get<Page<Commande>>('/orders', { params });
    return res.data;
  },

  getById: async (id: number): Promise<Commande> => {
    const res = await api.get<Commande>(`/orders/${id}`);
    return res.data;
  },

  create: async (data: CommandeCreateRequest): Promise<Commande> => {
    const res = await api.post<Commande>('/orders', data);
    return res.data;
  },

  updateStatut: async (id: number, statut: string): Promise<Commande> => {
    const res = await api.patch<Commande>(`/orders/${id}/statut`, { statut });
    return res.data;
  },

  getStats: async (): Promise<{ total: number; enAttente: number; tauxLivraison: number; chiffreAffaires: number }> => {
    const res = await api.get('/orders/stats');
    return res.data;
  },
};

export default orderService;

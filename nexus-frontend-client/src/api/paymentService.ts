import api from './axiosInstance';
import type { Paiement, Page, PageParams } from '@/types';

export interface PaymentFilters extends PageParams {
  statut?: string;
  methode?: string;
  search?: string;
}

const paymentService = {
  /**
   * Toutes les transactions (Admin)
   */
  getAll: async (filters: PaymentFilters = {}): Promise<Page<Paiement>> => {
    const response = await api.get<Page<Paiement>>('/payments', { params: filters });
    return response.data;
  },

  /**
   * Détail d'un paiement
   */
  getById: async (id: number): Promise<Paiement> => {
    const response = await api.get<Paiement>(`/payments/${id}`);
    return response.data;
  },

  /**
   * Initier un paiement Stripe → retourne clientSecret
   */
  initiateStripe: async (commandeId: number): Promise<{ clientSecret: string }> => {
    const response = await api.post('/payments/stripe/initiate', { commandeId });
    return response.data;
  },

  /**
   * Initier un paiement CinetPay → retourne paymentUrl
   */
  initiateCinetpay: async (commandeId: number): Promise<{ paymentUrl: string }> => {
    const response = await api.post('/payments/cinetpay/initiate', { commandeId });
    return response.data;
  },

  /**
   * Remboursement (Admin)
   */
  refund: async (id: number): Promise<Paiement> => {
    const response = await api.post<Paiement>(`/payments/${id}/refund`);
    return response.data;
  },

  /**
   * Stats paiements (Admin)
   */
  getStats: async () => {
    const response = await api.get('/payments/stats');
    return response.data;
  },
};

export default paymentService;

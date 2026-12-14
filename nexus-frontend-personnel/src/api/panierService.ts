import api from './axiosInstance';
import type { Panier } from '@/types';

const panierService = {
  /**
   * Récupérer le panier du client connecté
   */
  get: async (): Promise<Panier> => {
    const response = await api.get<Panier>('/panier');
    return response.data;
  },

  /**
   * Ajouter un article
   */
  addItem: async (produitId: number, quantite: number): Promise<Panier> => {
    const response = await api.post<Panier>('/panier/items', { produitId, quantite });
    return response.data;
  },

  /**
   * Modifier la quantité d'un article
   */
  updateItem: async (itemId: number, quantite: number): Promise<Panier> => {
    const response = await api.put<Panier>(`/panier/items/${itemId}`, { quantite });
    return response.data;
  },

  /**
   * Supprimer un article du panier
   */
  removeItem: async (itemId: number): Promise<Panier> => {
    const response = await api.delete<Panier>(`/panier/items/${itemId}`);
    return response.data;
  },

  /**
   * Vider le panier
   */
  clear: async (): Promise<void> => {
    await api.delete('/panier');
  },
};

export default panierService;

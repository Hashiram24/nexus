import api from './axiosInstance';
import type { Produit, ProduitCreateRequest, Page, PageParams, Categorie } from '@/types';

export interface ProductFilters extends PageParams {
  search?: string;
  categorieId?: number;
  prixMin?: number;
  prixMax?: number;
  actif?: boolean;
}

const productService = {
  getAll: async (filters: ProductFilters = {}): Promise<Page<Produit>> => {
    const params = {
      page: filters.page ?? 0,
      size: filters.size ?? 12,
      sort: filters.sort ?? 'nom,asc',
      ...(filters.search && { search: filters.search }),
      ...(filters.categorieId && { categorieId: filters.categorieId }),
      ...(filters.prixMin !== undefined && { prixMin: filters.prixMin }),
      ...(filters.prixMax !== undefined && { prixMax: filters.prixMax }),
      ...(filters.actif !== undefined && { actif: filters.actif }),
    };
    const response = await api.get<Page<Produit>>('/products', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Produit> => {
    const response = await api.get<Produit>(`/products/${id}`);
    return response.data;
  },

  create: async (data: ProduitCreateRequest): Promise<Produit> => {
    const response = await api.post<Produit>('/products', data);
    return response.data;
  },

  update: async (id: number, data: Partial<ProduitCreateRequest>): Promise<Produit> => {
    const response = await api.put<Produit>(`/products/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/products/${id}`);
  },

  updateStock: async (id: number, stock: number): Promise<Produit> => {
    const response = await api.patch<Produit>(`/products/${id}/stock`, { stock });
    return response.data;
  },

  uploadImage: async (id: number, file: File): Promise<{ imageUrl: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<{ imageUrl: string }>(`/products/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getCategories: async (): Promise<Categorie[]> => {
    const response = await api.get<Categorie[]>('/categories');
    return response.data;
  },

  getStats: async (): Promise<{ total: number; publie: number; brouillon: number; archive: number }> => {
    const response = await api.get('/products/stats');
    return response.data;
  },
};

export default productService;

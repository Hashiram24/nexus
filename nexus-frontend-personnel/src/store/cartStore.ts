import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Produit } from '@/types';

export interface CartItem {
  produit: Produit;
  quantite: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;

  // Actions
  addItem: (produit: Produit, quantite?: number) => void;
  removeItem: (produitId: number) => void;
  updateQuantite: (produitId: number, quantite: number) => void;
  clearCart: () => void;
  toggleCart: () => void;

  // Getters
  totalItems: () => number;
  totalPrice: () => number;
  hasItem: (produitId: number) => boolean;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (produit, quantite = 1) => {
        const existing = get().items.find((i) => i.produit.id === produit.id);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.produit.id === produit.id
                ? { ...i, quantite: i.quantite + quantite }
                : i
            ),
          });
        } else {
          set({ items: [...get().items, { produit, quantite }] });
        }
      },

      removeItem: (produitId) => {
        set({ items: get().items.filter((i) => i.produit.id !== produitId) });
      },

      updateQuantite: (produitId, quantite) => {
        if (quantite <= 0) {
          get().removeItem(produitId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.produit.id === produitId ? { ...i, quantite } : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      toggleCart: () => set({ isOpen: !get().isOpen }),

      totalItems: () =>
        get().items.reduce((sum, i) => sum + i.quantite, 0),

      totalPrice: () =>
        get().items.reduce(
          (sum, i) => sum + i.produit.prix * i.quantite,
          0
        ),

      hasItem: (produitId) =>
        get().items.some((i) => i.produit.id === produitId),
    }),
    {
      name: 'nexus-cart',
    }
  )
);

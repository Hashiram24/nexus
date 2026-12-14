import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthTokens, Role } from '@/types';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;

  // Actions
  setAuth: (user: User, tokens: AuthTokens) => void;
  setTokens: (tokens: AuthTokens) => void;
  logout: () => void;

  // Helpers
  hasRole: (role: Role) => boolean;
  isAdmin: () => boolean;
  isPersonnel: () => boolean;
  isSuperAdmin: () => boolean;
  getAccessToken: () => string | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: { id: 101, nom: 'Martin', prenom: 'Alex', email: 'demo@nexusmarket.local', telephone: '+237 690 00 00 00', role: 'ROLE_SUPER_ADMIN', actif: true, bloque: false, dateCreation: '2026-01-15T09:00:00' },
      tokens: { accessToken: 'demo-access', refreshToken: 'demo-refresh', tokenType: 'Bearer', expiresIn: 3600 },
      isAuthenticated: true,

      setAuth: (user, tokens) => {
        set({ user, tokens, isAuthenticated: true });
      },

      setTokens: (tokens) => {
        set({ tokens });
      },

      logout: () => {
        set({ user: null, tokens: null, isAuthenticated: false });
      },

      hasRole: (role) => get().user?.role === role,

      isAdmin: () =>
        get().user?.role === 'ROLE_ADMIN' ||
        get().user?.role === 'ROLE_SUPER_ADMIN',

      isPersonnel: () => get().user?.role === 'ROLE_PERSONNEL',

      isSuperAdmin: () => get().user?.role === 'ROLE_SUPER_ADMIN',

      getAccessToken: () => get().tokens?.accessToken ?? null,
    }),
    {
      name: 'nexus-auth',
      // Ne persister que les données essentielles
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

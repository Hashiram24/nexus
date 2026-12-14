import api from './axiosInstance';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AuthTokens,
} from '@/types';

const authService = {
  /**
   * Connexion → retourne user + tokens JWT
   */
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  /**
   * Inscription
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  /**
   * Rafraîchir le token d'accès
   */
  refresh: async (refreshToken: string): Promise<AuthTokens> => {
    const response = await api.post<AuthTokens>('/auth/refresh', {
      refreshToken,
    });
    return response.data;
  },

  /**
   * Déconnexion (invalide le refresh token côté serveur)
   */
  logout: async (refreshToken: string): Promise<void> => {
    await api.post('/auth/logout', { refreshToken });
  },

  /**
   * Vérifier que le token est encore valide
   */
  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export default authService;

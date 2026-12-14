import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useNotifStore } from '@/store/notifStore';
import authService from '@/api/authService';
import type { LoginRequest, RegisterRequest } from '@/types';

export function useAuth() {
  const navigate = useNavigate();
  const { setAuth, logout: storeLogout, tokens } = useAuthStore();
  const clearCart = useCartStore((s) => s.clearCart);
  const clearNotifs = useNotifStore((s) => s.clearNotifications);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (data: LoginRequest) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.login(data);
      setAuth(response.user, response.tokens);

      // Redirection selon le rôle
      switch (response.user.role) {
        case 'ROLE_SUPER_ADMIN':
          navigate('/superadmin/monitoring');
          break;
        case 'ROLE_ADMIN':
          navigate('/admin/dashboard');
          break;
        case 'ROLE_PERSONNEL':
          navigate('/personnel/dashboard');
          break;
        default:
          navigate('/home');
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Email ou mot de passe incorrect.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterRequest) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.register(data);
      setAuth(response.user, response.tokens);
      navigate('/home');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Erreur lors de l\'inscription.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (tokens?.refreshToken) {
        await authService.logout(tokens.refreshToken);
      }
    } catch (_) {
      // Ignorer les erreurs côté serveur au logout
    } finally {
      storeLogout();
      clearCart();
      clearNotifs();
      navigate('/home');
    }
  };

  return { login, register, logout, loading, error, setError };
}

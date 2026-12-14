import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

/**
 * Redirige automatiquement l'utilisateur connecté
 * vers son dashboard selon son rôle.
 */
export default function RoleRedirect() {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'ROLE_SUPER_ADMIN':
      return <Navigate to="/superadmin/monitoring" replace />;
    case 'ROLE_ADMIN':
      return <Navigate to="/admin/dashboard" replace />;
    case 'ROLE_PERSONNEL':
      return <Navigate to="/personnel/dashboard" replace />;
    case 'ROLE_USER':
    default:
      return <Navigate to="/home" replace />;
  }
}

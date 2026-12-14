import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import type { Role } from '@/types';

interface Props {
  children: React.ReactNode;
  allowedRoles: Role[];
}

/**
 * Protège une route en vérifiant :
 * 1. L'utilisateur est authentifié
 * 2. L'utilisateur a le bon rôle
 * Redirige vers /login si non authentifié, /unauthorized si mauvais rôle.
 */
export default function ProtectedRoute({ children, allowedRoles }: Props) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}

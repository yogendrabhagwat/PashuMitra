import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../features/auth/services/authApi';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const { isAuthenticated, activeFarmId, user, setAuth, clearAuth } = useAuthStore();

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If authenticated but no active farm selected, and not on the /farms directory
  // redirect them to /farms to select or create a farm
  const isOnFarmsPage = location.pathname === '/farms';
  if (!activeFarmId && !isOnFarmsPage) {
    return <Navigate to="/farms" replace />;
  }

  return <>{children}</>;
}

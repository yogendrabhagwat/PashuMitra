import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import LoginPage from '../features/auth/Pages/LoginPage';
import RegisterPage from '../features/auth/Pages/RegisterPage';
import FarmsPage from '../features/auth/Pages/FarmsPage';
import { ProtectedRoute } from './ProtectedRoute';
import DashboardLayout from '../Layouts/DashboardLayout';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import FarmsConfigPage from '../features/farms/pages/FarmsConfigPage';
import AnimalListPage from '../features/animals/pages/AnimalListPage';
import AnimalDetailsPage from '../features/animals/pages/AnimalDetailsPage';
import HealthPage from '../features/health/pages/HealthPage';
import InventoryPage from '../features/inventory/pages/InventoryPage';
import FinancePage from '../features/finance/pages/FinancePage';
import ReportsPage from '../features/reports/pages/ReportsPage';

// Simple placeholder page component for route test
const Placeholder = ({ name }: { name: string }) => {
  const { activeFarmId, logout } = useAuth();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white p-6">
      <div className="max-w-md w-full bg-zinc-900 rounded-2xl shadow-xl border border-zinc-800 p-8 text-center space-y-4">
        <h2 className="text-3xl font-extrabold text-emerald-400">{name}</h2>
        <p className="text-zinc-500 text-xs">Active Farm Tenant Context: <code className="bg-zinc-950 px-2 py-1 rounded text-emerald-300 text-[10px]">{activeFarmId || 'None'}</code></p>
        <p className="text-zinc-400 text-sm">PashuMitra Smart Livestock Management Platform</p>
        <div className="pt-4 flex justify-center gap-4">
          <a href="/farms" className="text-sm font-semibold text-emerald-400 hover:text-emerald-300">Select Farm</a>
          <span className="text-zinc-700">|</span>
          <button onClick={() => logout()} className="text-sm font-semibold text-red-400 hover:text-red-300 cursor-pointer">Logout</button>
        </div>
      </div>
    </div>
  );
};

export function AppRoutes() {
  const { useProfileQuery, isAuthenticated } = useAuth();
  const { setAuth, clearAuth } = useAuthStore();

  // Try to load user profile if token exists in localStorage (session bootstrapping)
  const token = localStorage.getItem('accessToken');
  const { data, isLoading, isError } = useProfileQuery(!!token);

  useEffect(() => {
    if (data) {
      const savedFarmId = localStorage.getItem('activeFarmId');
      const defaultFarmId = data.farms.some((f) => f.id === savedFarmId)
        ? savedFarmId
        : (data.farms[0]?.id || null);
      
      setAuth(
        {
          id: data.user.id,
          email: data.user.email,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          role: data.farms.find((f) => f.id === defaultFarmId)?.role || 'USER',
        },
        token || '',
        defaultFarmId,
      );
    } else if (isError) {
      clearAuth();
    }
  }, [data, isError]);

  // Render full screen loader during session bootstrap
  if (!!token && isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070b13]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin mx-auto" />
          <p className="text-zinc-400 text-sm">Initializing secure session...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Protected Routes (Requires Authentication & Active Tenant) */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout>
            <DashboardPage />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/animals" element={
        <ProtectedRoute>
          <DashboardLayout>
            <AnimalListPage />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/animals/:id" element={
        <ProtectedRoute>
          <DashboardLayout>
            <AnimalDetailsPage />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/health" element={
        <ProtectedRoute>
          <DashboardLayout>
            <HealthPage />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/inventory" element={
        <ProtectedRoute>
          <DashboardLayout>
            <InventoryPage />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/finance" element={
        <ProtectedRoute>
          <DashboardLayout>
            <FinancePage />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/reports" element={
        <ProtectedRoute>
          <DashboardLayout>
            <ReportsPage />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute>
          <DashboardLayout>
            <FarmsConfigPage />
          </DashboardLayout>
        </ProtectedRoute>
      } />

      {/* Tenant Selector Page (Requires Authentication but NO active tenant) */}
      <Route path="/farms" element={
        <ProtectedRoute>
          <FarmsPage />
        </ProtectedRoute>
      } />

      {/* Redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../services/dashboardApi';
import { useAuthStore } from '../../../store/authStore';

export function useDashboard() {
  const { activeFarmId } = useAuthStore();

  const dashboardQuery = useQuery({
    queryKey: ['dashboard', activeFarmId],
    queryFn: () => dashboardApi.getDashboard(),
    enabled: !!activeFarmId, // Only fetch if we have an active farm
    refetchInterval: 30000, // Poll every 30 seconds for real-time operations
  });

  return {
    data: dashboardQuery.data,
    isLoading: dashboardQuery.isLoading,
    isError: dashboardQuery.isError,
    error: dashboardQuery.error,
    refetch: dashboardQuery.refetch,
  };
}

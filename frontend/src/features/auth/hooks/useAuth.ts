import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/authApi';
import type { RegisterPayload, LoginPayload } from '../services/authApi';
import { useAuthStore } from '../../../store/authStore';

export function useAuth() {
  const navigate = useNavigate();
  const { user, accessToken, activeFarmId, isAuthenticated, setAuth, clearAuth, setActiveFarmId } = useAuthStore();

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: () => {
      // On success, redirect to login page
      navigate('/login');
    },
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (data) => {
      // 1. Fetch profile to resolve farms
      try {
        // Set temp auth token so getMe works
        localStorage.setItem('accessToken', data.accessToken);
        
        const profile = await authApi.getMe();
        
        // 2. Select default farm if user only has one
        let defaultFarmId = null;
        if (profile.farms && profile.farms.length > 0) {
          // Check if there is already a saved activeFarmId
          const savedFarmId = localStorage.getItem('activeFarmId');
          const farmExists = profile.farms.some(f => f.id === savedFarmId);
          defaultFarmId = farmExists ? savedFarmId : profile.farms[0].id;
        }

        // 3. Save profile and tokens in store
        const resolvedUser = {
          id: profile.user.id,
          email: profile.user.email,
          firstName: profile.user.firstName,
          lastName: profile.user.lastName,
          role: profile.farms.find(f => f.id === defaultFarmId)?.role || 'USER',
        };

        setAuth(resolvedUser, data.accessToken, defaultFarmId);

        // 4. Redirect based on farm assignment
        if (profile.farms.length === 0) {
          navigate('/farms'); // No farm -> Create a farm
        } else if (profile.farms.length === 1) {
          navigate('/dashboard'); // Only one farm -> Auto enter
        } else {
          navigate('/farms'); // Multiple farms -> Show selector
        }
      } catch (err) {
        clearAuth();
      }
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      clearAuth();
      navigate('/login');
    },
    onError: () => {
      // Force clear state anyway if logout endpoint fails
      clearAuth();
      navigate('/login');
    },
  });

  // Load user profile query (session bootstrap)
  const useProfileQuery = (enabled: boolean) => useQuery({
    queryKey: ['me'],
    queryFn: authApi.getMe,
    enabled,
    retry: false,
    staleTime: Infinity,
  });

  const selectFarm = (farmId: string, farmsList: any[]) => {
    const matchedFarm = farmsList.find((f) => f.id === farmId);
    if (matchedFarm && user) {
      setActiveFarmId(farmId);
      // Update role in store
      useAuthStore.setState({
        user: { ...user, role: matchedFarm.role },
      });
      navigate('/dashboard');
    }
  };

  return {
    user,
    accessToken,
    activeFarmId,
    isAuthenticated,
    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
    
    selectFarm,
    useProfileQuery,
  };
}

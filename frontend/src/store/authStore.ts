import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string; // The active role on the selected farm, or global role
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  activeFarmId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  setAuth: (user: User, token: string, farmId: string | null) => void;
  setActiveFarmId: (farmId: string) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  activeFarmId: localStorage.getItem('activeFarmId'),
  isAuthenticated: !!localStorage.getItem('accessToken'),
  isLoading: false,

  setAuth: (user, token, farmId) => {
    localStorage.setItem('accessToken', token);
    if (farmId) {
      localStorage.setItem('activeFarmId', farmId);
    } else {
      localStorage.removeItem('activeFarmId');
    }
    set({
      user,
      accessToken: token,
      activeFarmId: farmId,
      isAuthenticated: true,
    });
  },

  setActiveFarmId: (farmId) => {
    localStorage.setItem('activeFarmId', farmId);
    set({ activeFarmId: farmId });
  },

  clearAuth: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('activeFarmId');
    set({
      user: null,
      accessToken: null,
      activeFarmId: null,
      isAuthenticated: false,
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),
}));

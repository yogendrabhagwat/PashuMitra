import { apiClient } from '../../../lib/axios';

export interface RegisterPayload {
  email: string;
  passwordHash?: string; // mapping
  password?: string;
  firstName: string;
  lastName: string;
}

export interface LoginPayload {
  email: string;
  password?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface UserFarmMapping {
  id: string;
  name: string;
  code: string;
  role: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface MeResponse {
  user: AuthUser;
  farms: UserFarmMapping[];
}

export const authApi = {
  register: async (payload: RegisterPayload): Promise<AuthUser> => {
    const response = await apiClient.post<AuthUser>('/auth/register', payload);
    return response.data;
  },

  login: async (payload: any): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', payload);
    return response.data;
  },

  logout: async (): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post<{ success: boolean; message: string }>('/auth/logout');
    return response.data;
  },

  getMe: async (): Promise<MeResponse> => {
    const response = await apiClient.get<MeResponse>('/auth/me');
    return response.data;
  },
};

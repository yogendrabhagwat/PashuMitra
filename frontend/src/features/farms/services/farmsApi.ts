import { apiClient } from '../../../lib/axios';

export interface Farm {
  id: string;
  name: string;
  code: string;
  address?: string;
  role: string;
}

export interface Shed {
  id: string;
  farmId: string;
  name: string;
  code: string;
}

export interface Pen {
  id: string;
  shedId: string;
  name: string;
  capacity: number;
}

export interface FarmUser {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  role: string;
}

export const farmsApi = {
  createFarm: async (payload: { name: string; code: string; address?: string }): Promise<Farm> => {
    const response = await apiClient.post<Farm>('/farms', payload);
    return response.data;
  },

  getUserFarms: async (): Promise<Farm[]> => {
    const response = await apiClient.get<Farm[]>('/farms');
    return response.data;
  },

  getSheds: async (): Promise<Shed[]> => {
    const response = await apiClient.get<Shed[]>('/sheds');
    return response.data;
  },

  createShed: async (payload: { name: string; code: string }): Promise<Shed> => {
    const response = await apiClient.post<Shed>('/sheds', payload);
    return response.data;
  },

  deleteShed: async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/sheds/${id}`);
    return response.data;
  },

  getPens: async (shedId: string): Promise<Pen[]> => {
    const response = await apiClient.get<Pen[]>(`/pens/shed/${shedId}`);
    return response.data;
  },

  createPen: async (payload: { shedId: string; name: string; capacity: number }): Promise<Pen> => {
    const response = await apiClient.post<Pen>('/pens', payload);
    return response.data;
  },

  deletePen: async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/pens/${id}`);
    return response.data;
  },

  getFarmUsers: async (): Promise<FarmUser[]> => {
    const response = await apiClient.get<FarmUser[]>('/farms/users');
    return response.data;
  },

  assignUser: async (payload: { email: string; roleName: string }): Promise<any> => {
    const response = await apiClient.post('/farms/assign', payload);
    return response.data;
  },

  unassignUser: async (userId: string): Promise<any> => {
    const response = await apiClient.delete(`/farms/assign/${userId}`);
    return response.data;
  },
};

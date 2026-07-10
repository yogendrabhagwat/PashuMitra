import { apiClient } from '../../../lib/axios';

export const dashboardApi = {
  getDashboard: async (): Promise<any> => {
    const response = await apiClient.get<any>('/dashboard');
    return response.data;
  },
};

import { apiClient } from '../../../lib/axios';

export interface HealthRecord {
  id: string;
  farmId: string;
  animalId: string;
  diagnosedAt: string;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  veterinarianId?: string;
  status: 'UNDER_TREATMENT' | 'RECOVERED' | 'CHRONIC';
  createdAt: string;
  animal?: { earTag: string; name?: string; species: string; breed?: string };
  veterinarian?: { firstName: string; lastName: string };
}

export interface PaginatedHealth {
  items: HealthRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const healthApi = {
  createRecord: async (payload: {
    animalId: string;
    diagnosedAt: string;
    symptoms: string;
    diagnosis: string;
    treatment: string;
    status?: string;
  }): Promise<HealthRecord> => {
    const response = await apiClient.post<HealthRecord>('/health', payload);
    return response.data;
  },

  getRecords: async (params: any): Promise<PaginatedHealth> => {
    const response = await apiClient.get<PaginatedHealth>('/health', { params });
    return response.data;
  },

  updateRecord: async (id: string, payload: any): Promise<HealthRecord> => {
    const response = await apiClient.put<HealthRecord>(`/health/${id}`, payload);
    return response.data;
  },

  deleteRecord: async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/health/${id}`);
    return response.data;
  },
};

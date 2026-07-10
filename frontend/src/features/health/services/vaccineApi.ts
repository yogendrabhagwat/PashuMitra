import { apiClient } from '../../../lib/axios';

export interface Vaccination {
  id: string;
  farmId: string;
  animalId: string;
  vaccineName: string;
  administeredAt: string;
  dueDate?: string;
  batchNumber?: string;
  administeredById: string;
  animal?: { earTag: string; name?: string };
  administeredBy?: { firstName: string; lastName: string };
}

export interface Deworming {
  id: string;
  farmId: string;
  animalId: string;
  medicineName: string;
  administeredAt: string;
  dosage?: number;
  dueDate?: string;
  administeredById: string;
  animal?: { earTag: string; name?: string };
  administeredBy?: { firstName: string; lastName: string };
}

export const vaccineApi = {
  createVaccination: async (payload: {
    animalId: string;
    vaccineName: string;
    administeredAt: string;
    dueDate?: string;
    batchNumber?: string;
  }): Promise<Vaccination> => {
    const response = await apiClient.post<Vaccination>('/vaccinations', payload);
    return response.data;
  },

  getVaccinations: async (params?: any): Promise<Vaccination[]> => {
    const response = await apiClient.get<Vaccination[]>('/vaccinations', { params });
    return response.data;
  },

  deleteVaccination: async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/vaccinations/${id}`);
    return response.data;
  },

  createDeworming: async (payload: {
    animalId: string;
    medicineName: string;
    administeredAt: string;
    dosage?: number;
    dueDate?: string;
  }): Promise<Deworming> => {
    const response = await apiClient.post<Deworming>('/deworming', payload);
    return response.data;
  },

  getDewormings: async (params?: any): Promise<Deworming[]> => {
    const response = await apiClient.get<Deworming[]>('/deworming', { params });
    return response.data;
  },

  deleteDeworming: async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/deworming/${id}`);
    return response.data;
  },
};

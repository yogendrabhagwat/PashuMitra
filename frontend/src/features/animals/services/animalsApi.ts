import { apiClient } from '../../../lib/axios';

export interface Animal {
  id: string;
  farmId: string;
  shedId?: string;
  penId?: string;
  earTag: string;
  name?: string;
  qrCode: string;
  rfid?: string;
  species: string;
  breed?: string;
  gender: 'MALE' | 'FEMALE' | 'CASTRATED';
  color?: string;
  dateOfBirth: string;
  birthWeight?: number;
  currentWeight?: number;
  status: 'ACTIVE' | 'SOLD' | 'SICK' | 'DEAD' | 'QUARANTINED';
  fatherId?: string;
  motherId?: string;
  photoUrl?: string;
  createdAt: string;
  shed?: { name: string; code: string };
  pen?: { name: string };
  father?: { id: string; earTag: string; name?: string; breed?: string };
  mother?: { id: string; earTag: string; name?: string; breed?: string };
  weightRecords?: Array<{ id: string; weight: number; recordedAt: string }>;
}

export interface PaginatedAnimals {
  items: Animal[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PedigreeNode {
  id: string;
  earTag: string;
  name?: string;
  species: string;
  breed?: string;
  gender: string;
  status: string;
  photoUrl?: string;
  father: PedigreeNode | null;
  mother: PedigreeNode | null;
}

export const animalsApi = {
  createAnimal: async (payload: any): Promise<Animal> => {
    const response = await apiClient.post<Animal>('/animals', payload);
    return response.data;
  },

  getAnimals: async (params: any): Promise<PaginatedAnimals> => {
    const response = await apiClient.get<PaginatedAnimals>('/animals', { params });
    return response.data;
  },

  getAnimal: async (id: string): Promise<Animal> => {
    const response = await apiClient.get<Animal>(`/animals/${id}`);
    return response.data;
  },

  updateAnimal: async (id: string, payload: any): Promise<Animal> => {
    const response = await apiClient.put<Animal>(`/animals/${id}`, payload);
    return response.data;
  },

  deleteAnimal: async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/animals/${id}`);
    return response.data;
  },

  getPedigree: async (id: string, depth = 7): Promise<PedigreeNode> => {
    const response = await apiClient.get<PedigreeNode>(`/animals/${id}/pedigree`, {
      params: { depth },
    });
    return response.data;
  },
};

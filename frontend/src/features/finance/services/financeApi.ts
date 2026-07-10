import { apiClient } from '../../../lib/axios';

export interface FinancialTransaction {
  id: string;
  farmId: string;
  type: 'INCOME' | 'EXPENSE';
  category: 'ANIMAL_SALE' | 'ANIMAL_PURCHASE' | 'FEED_PURCHASE' | 'MEDICINE_PURCHASE' | 'LABOUR' | 'UTILITIES' | 'OTHER';
  amount: number;
  transactionDate: string;
  description?: string;
  recordedById: string;
  recordedBy?: { firstName: string; lastName: string };
}

export interface PaginatedFinance {
  items: FinancialTransaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const financeApi = {
  createTransaction: async (payload: {
    type: string;
    category: string;
    amount: number;
    transactionDate: string;
    description?: string;
  }): Promise<FinancialTransaction> => {
    const response = await apiClient.post<FinancialTransaction>('/finance', payload);
    return response.data;
  },

  getTransactions: async (params?: any): Promise<PaginatedFinance> => {
    const response = await apiClient.get<PaginatedFinance>('/finance', { params });
    return response.data;
  },

  deleteTransaction: async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/finance/${id}`);
    return response.data;
  },
};

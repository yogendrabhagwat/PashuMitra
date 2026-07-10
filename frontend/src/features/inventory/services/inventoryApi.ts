import { apiClient } from '../../../lib/axios';

export interface InventoryItem {
  id: string;
  farmId: string;
  name: string;
  category: 'FEED' | 'MEDICINE' | 'VACCINE' | 'EQUIPMENT' | 'OTHER';
  quantity: number;
  unit: string;
  reorderLevel: number;
}

export interface InventoryTransaction {
  id: string;
  farmId: string;
  inventoryItemId: string;
  type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT';
  quantity: number;
  cost?: number;
  transactionDate: string;
  reference?: string;
  performedById: string;
  inventoryItem?: { name: string; category: string; unit: string };
  performedBy?: { firstName: string; lastName: string };
}

export const inventoryApi = {
  createItem: async (payload: {
    name: string;
    category: string;
    unit: string;
    reorderLevel: number;
  }): Promise<InventoryItem> => {
    const response = await apiClient.post<InventoryItem>('/inventory', payload);
    return response.data;
  },

  getItems: async (category?: string): Promise<InventoryItem[]> => {
    const response = await apiClient.get<InventoryItem[]>('/inventory', {
      params: { category },
    });
    return response.data;
  },

  logTransaction: async (payload: {
    inventoryItemId: string;
    type: string;
    quantity: number;
    cost?: number;
    transactionDate: string;
    reference?: string;
  }): Promise<any> => {
    const response = await apiClient.post('/inventory/transaction', payload);
    return response.data;
  },

  getTransactionHistory: async (itemId?: string): Promise<InventoryTransaction[]> => {
    const response = await apiClient.get<InventoryTransaction[]>('/inventory/transactions', {
      params: { itemId },
    });
    return response.data;
  },
};

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../services/inventoryApi';
import { useAuthStore } from '../../../store/authStore';

export function useInventory() {
  const queryClient = useQueryClient();
  const { activeFarmId } = useAuthStore();

  const useInventoryItemsQuery = (category?: string) => useQuery({
    queryKey: ['inventoryItems', activeFarmId, category],
    queryFn: () => inventoryApi.getItems(category),
    enabled: !!activeFarmId,
  });

  const useTransactionHistoryQuery = (itemId?: string) => useQuery({
    queryKey: ['inventoryTransactions', activeFarmId, itemId],
    queryFn: () => inventoryApi.getTransactionHistory(itemId),
    enabled: !!activeFarmId,
  });

  const createItemMutation = useMutation({
    mutationFn: inventoryApi.createItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventoryItems', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const logTransactionMutation = useMutation({
    mutationFn: inventoryApi.logTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventoryItems', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['inventoryTransactions', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  return {
    useInventoryItemsQuery,
    useTransactionHistoryQuery,

    createItem: createItemMutation.mutate,
    isCreatingItem: createItemMutation.isPending,
    createItemError: createItemMutation.error,

    logTransaction: logTransactionMutation.mutate,
    isLoggingTransaction: logTransactionMutation.isPending,
    transactionError: logTransactionMutation.error,
  };
}

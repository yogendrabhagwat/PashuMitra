import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { financeApi } from '../services/financeApi';
import { useAuthStore } from '../../../store/authStore';

export function useFinance() {
  const queryClient = useQueryClient();
  const { activeFarmId } = useAuthStore();

  const useTransactionsQuery = (params?: any) => useQuery({
    queryKey: ['financeTransactions', activeFarmId, params],
    queryFn: () => financeApi.getTransactions(params),
    enabled: !!activeFarmId,
  });

  const createTransactionMutation = useMutation({
    mutationFn: financeApi.createTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financeTransactions', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: financeApi.deleteTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financeTransactions', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  return {
    useTransactionsQuery,

    createTransaction: createTransactionMutation.mutate,
    isLoggingTransaction: createTransactionMutation.isPending,
    transactionError: createTransactionMutation.error,

    deleteTransaction: deleteTransactionMutation.mutate,
    isDeletingTransaction: deleteTransactionMutation.isPending,
  };
}

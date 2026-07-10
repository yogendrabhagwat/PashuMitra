import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { healthApi } from '../services/healthApi';
import { useAuthStore } from '../../../store/authStore';

export function useHealth() {
  const queryClient = useQueryClient();
  const { activeFarmId } = useAuthStore();

  const useHealthListQuery = (params: any) => useQuery({
    queryKey: ['health', activeFarmId, params],
    queryFn: () => healthApi.getRecords(params),
    enabled: !!activeFarmId,
  });

  const createRecordMutation = useMutation({
    mutationFn: healthApi.createRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['animals', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['animal', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const updateRecordMutation = useMutation({
    mutationFn: (variables: { id: string; payload: any }) => 
      healthApi.updateRecord(variables.id, variables.payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['health', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['animals', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['animal', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const deleteRecordMutation = useMutation({
    mutationFn: healthApi.deleteRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['animals', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['animal', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  return {
    useHealthListQuery,
    createRecord: createRecordMutation.mutate,
    isCreating: createRecordMutation.isPending,
    createError: createRecordMutation.error,

    updateRecord: updateRecordMutation.mutate,
    isUpdating: updateRecordMutation.isPending,

    deleteRecord: deleteRecordMutation.mutate,
    isDeleting: deleteRecordMutation.isPending,
  };
}

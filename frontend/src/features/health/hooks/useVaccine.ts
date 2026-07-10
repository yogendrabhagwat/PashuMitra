import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vaccineApi } from '../services/vaccineApi';
import { useAuthStore } from '../../../store/authStore';

export function useVaccine() {
  const queryClient = useQueryClient();
  const { activeFarmId } = useAuthStore();

  const useVaccinationsQuery = (params?: any) => useQuery({
    queryKey: ['vaccinations', activeFarmId, params],
    queryFn: () => vaccineApi.getVaccinations(params),
    enabled: !!activeFarmId,
  });

  const useDewormingsQuery = (params?: any) => useQuery({
    queryKey: ['dewormings', activeFarmId, params],
    queryFn: () => vaccineApi.getDewormings(params),
    enabled: !!activeFarmId,
  });

  const createVaccinationMutation = useMutation({
    mutationFn: vaccineApi.createVaccination,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vaccinations', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const deleteVaccinationMutation = useMutation({
    mutationFn: vaccineApi.deleteVaccination,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vaccinations', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const createDewormingMutation = useMutation({
    mutationFn: vaccineApi.createDeworming,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dewormings', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const deleteDewormingMutation = useMutation({
    mutationFn: vaccineApi.deleteDeworming,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dewormings', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  return {
    useVaccinationsQuery,
    useDewormingsQuery,

    createVaccination: createVaccinationMutation.mutate,
    isCreatingVaccine: createVaccinationMutation.isPending,
    vaccineError: createVaccinationMutation.error,
    
    deleteVaccination: deleteVaccinationMutation.mutate,

    createDeworming: createDewormingMutation.mutate,
    isCreatingDewormer: createDewormingMutation.isPending,
    dewormerError: createDewormingMutation.error,

    deleteDeworming: deleteDewormingMutation.mutate,
  };
}

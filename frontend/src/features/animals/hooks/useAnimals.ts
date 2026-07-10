import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { animalsApi } from '../services/animalsApi';
import { useAuthStore } from '../../../store/authStore';

export function useAnimals() {
  const queryClient = useQueryClient();
  const { activeFarmId } = useAuthStore();

  // Queries
  const useAnimalsListQuery = (params: any) => useQuery({
    queryKey: ['animals', activeFarmId, params],
    queryFn: () => animalsApi.getAnimals(params),
    enabled: !!activeFarmId,
  });

  const useAnimalDetailsQuery = (id: string) => useQuery({
    queryKey: ['animal', activeFarmId, id],
    queryFn: () => animalsApi.getAnimal(id),
    enabled: !!activeFarmId && !!id,
  });

  const usePedigreeQuery = (id: string, depth = 7) => useQuery({
    queryKey: ['pedigree', activeFarmId, id, depth],
    queryFn: () => animalsApi.getPedigree(id, depth),
    enabled: !!activeFarmId && !!id,
  });

  // Mutations
  const createAnimalMutation = useMutation({
    mutationFn: animalsApi.createAnimal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['animals', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const updateAnimalMutation = useMutation({
    mutationFn: (variables: { id: string; payload: any }) => 
      animalsApi.updateAnimal(variables.id, variables.payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['animals', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['animal', activeFarmId, variables.id] });
      queryClient.invalidateQueries({ queryKey: ['pedigree', activeFarmId, variables.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const deleteAnimalMutation = useMutation({
    mutationFn: animalsApi.deleteAnimal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['animals', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  return {
    useAnimalsListQuery,
    useAnimalDetailsQuery,
    usePedigreeQuery,

    createAnimal: createAnimalMutation.mutate,
    isCreating: createAnimalMutation.isPending,
    createError: createAnimalMutation.error,

    updateAnimal: updateAnimalMutation.mutate,
    isUpdating: updateAnimalMutation.isPending,
    updateError: updateAnimalMutation.error,

    deleteAnimal: deleteAnimalMutation.mutate,
    isDeleting: deleteAnimalMutation.isPending,
  };
}

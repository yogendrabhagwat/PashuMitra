import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { farmsApi } from '../services/farmsApi';
import { useAuthStore } from '../../../store/authStore';

export function useFarms() {
  const queryClient = useQueryClient();
  const { activeFarmId } = useAuthStore();

  // Queries
  const useFarmsListQuery = () => useQuery({
    queryKey: ['farms'],
    queryFn: farmsApi.getUserFarms,
  });

  const useShedsQuery = () => useQuery({
    queryKey: ['sheds', activeFarmId],
    queryFn: farmsApi.getSheds,
    enabled: !!activeFarmId,
  });

  const usePensQuery = (shedId: string) => useQuery({
    queryKey: ['pens', activeFarmId, shedId],
    queryFn: () => farmsApi.getPens(shedId),
    enabled: !!activeFarmId && !!shedId,
  });

  const useFarmUsersQuery = () => useQuery({
    queryKey: ['farmUsers', activeFarmId],
    queryFn: farmsApi.getFarmUsers,
    enabled: !!activeFarmId,
  });

  // Mutations
  const createFarmMutation = useMutation({
    mutationFn: farmsApi.createFarm,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['farms'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });

  const createShedMutation = useMutation({
    mutationFn: farmsApi.createShed,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sheds', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const deleteShedMutation = useMutation({
    mutationFn: farmsApi.deleteShed,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sheds', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const createPenMutation = useMutation({
    mutationFn: farmsApi.createPen,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['pens', activeFarmId, variables.shedId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const deletePenMutation = useMutation({
    mutationFn: farmsApi.deletePen,
    onSuccess: () => {
      // Invalidate all pens query for the farm since we delete a pen
      queryClient.invalidateQueries({ queryKey: ['pens', activeFarmId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', activeFarmId] });
    },
  });

  const assignUserMutation = useMutation({
    mutationFn: farmsApi.assignUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['farmUsers', activeFarmId] });
    },
  });

  const unassignUserMutation = useMutation({
    mutationFn: farmsApi.unassignUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['farmUsers', activeFarmId] });
    },
  });

  return {
    useFarmsListQuery,
    useShedsQuery,
    usePensQuery,
    useFarmUsersQuery,

    createFarm: createFarmMutation.mutate,
    isCreatingFarm: createFarmMutation.isPending,
    createFarmError: createFarmMutation.error,

    createShed: createShedMutation.mutate,
    isCreatingShed: createShedMutation.isPending,

    deleteShed: deleteShedMutation.mutate,
    isDeletingShed: deleteShedMutation.isPending,

    createPen: createPenMutation.mutate,
    isCreatingPen: createPenMutation.isPending,

    deletePen: deletePenMutation.mutate,
    isDeletingPen: deletePenMutation.isPending,

    assignUser: assignUserMutation.mutate,
    isAssigningUser: assignUserMutation.isPending,
    assignUserError: assignUserMutation.error,

    unassignUser: unassignUserMutation.mutate,
    isUnassigningUser: unassignUserMutation.isPending,
  };
}

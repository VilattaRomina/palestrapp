import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as bouldersService from '@/services/bouldersService';
import type { GuardarBoulderInput } from '@/services/types';
import { murosResumenQueryKey } from './useMuros';

export const bouldersQueryKey = (muroFotoId: string) =>
  ['boulders', muroFotoId] as const;
export const bouldersListadoQueryKey = ['boulders', 'listado'] as const;

export function useBoulders(muroFotoId: string | undefined) {
  return useQuery({
    queryKey: bouldersQueryKey(muroFotoId ?? 'nuevo'),
    queryFn: () => bouldersService.getBoulders(muroFotoId ?? ''),
    enabled: Boolean(muroFotoId),
  });
}

export function useBouldersListado(enabled = true) {
  return useQuery({
    queryKey: bouldersListadoQueryKey,
    queryFn: bouldersService.getBouldersListado,
    enabled,
  });
}

export function useGuardarBoulder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: GuardarBoulderInput) => bouldersService.guardarBoulder(input),
    onSuccess: (_boulder, variables) => {
      void queryClient.invalidateQueries({
        queryKey: bouldersQueryKey(variables.muroFotoId),
      });
      void queryClient.invalidateQueries({ queryKey: bouldersListadoQueryKey });
      void queryClient.invalidateQueries({ queryKey: murosResumenQueryKey });
    },
  });
}

export function useCambiarVisibilidadBoulder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      visible,
    }: {
      id: string;
      visible: boolean;
      muroFotoId: string;
    }) => bouldersService.setBoulderVisible(id, visible),
    onSuccess: (_boulder, variables) => {
      void queryClient.invalidateQueries({
        queryKey: bouldersQueryKey(variables.muroFotoId),
      });
      void queryClient.invalidateQueries({ queryKey: bouldersListadoQueryKey });
      void queryClient.invalidateQueries({ queryKey: murosResumenQueryKey });
    },
  });
}

export function useEliminarBoulder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; muroFotoId: string }) =>
      bouldersService.eliminarBoulder(id),
    onSuccess: (_resultado, variables) => {
      void queryClient.invalidateQueries({
        queryKey: bouldersQueryKey(variables.muroFotoId),
      });
      void queryClient.invalidateQueries({ queryKey: bouldersListadoQueryKey });
      void queryClient.invalidateQueries({ queryKey: murosResumenQueryKey });
    },
  });
}

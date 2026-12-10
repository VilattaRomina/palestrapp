import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as bouldersService from '@/services/bouldersService';
import type { GuardarBoulderInput } from '@/services/types';
import { murosResumenQueryKey } from './useMuros';

export const bouldersQueryKey = (muroFotoId: string) =>
  ['boulders', muroFotoId] as const;
export const bouldersListadoQueryKey = ['boulders', 'listado'] as const;
export const bouldersDisponiblesQueryKey = ['boulders', 'disponibles'] as const;
export const boulderQueryKey = (id: string) => ['boulders', 'detalle', id] as const;

export function useBoulders(muroFotoId: string | undefined) {
  return useQuery({
    queryKey: bouldersQueryKey(muroFotoId ?? 'nuevo'),
    queryFn: () => bouldersService.getBoulders(muroFotoId ?? ''),
    enabled: Boolean(muroFotoId),
  });
}

export function useBoulder(id: string | undefined) {
  return useQuery({
    queryKey: boulderQueryKey(id ?? 'nuevo'),
    queryFn: () => bouldersService.getBoulder(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useBouldersListado(enabled = true) {
  return useQuery({
    queryKey: bouldersListadoQueryKey,
    queryFn: bouldersService.getBouldersListado,
    enabled,
  });
}

export function useBouldersDisponibles() {
  return useQuery({
    queryKey: bouldersDisponiblesQueryKey,
    queryFn: bouldersService.getBouldersDisponibles,
  });
}

export function useGuardarBoulder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: GuardarBoulderInput) => bouldersService.guardarBoulder(input),
    onSuccess: (boulder, variables) => {
      void queryClient.invalidateQueries({
        queryKey: bouldersQueryKey(variables.muroFotoId),
      });
      void queryClient.invalidateQueries({ queryKey: bouldersListadoQueryKey });
      void queryClient.invalidateQueries({ queryKey: bouldersDisponiblesQueryKey });
      void queryClient.invalidateQueries({ queryKey: boulderQueryKey(boulder.id) });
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
      void queryClient.invalidateQueries({ queryKey: bouldersDisponiblesQueryKey });
      void queryClient.invalidateQueries({ queryKey: boulderQueryKey(variables.id) });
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
      void queryClient.invalidateQueries({ queryKey: bouldersDisponiblesQueryKey });
      void queryClient.invalidateQueries({ queryKey: boulderQueryKey(variables.id) });
      void queryClient.invalidateQueries({ queryKey: murosResumenQueryKey });
    },
  });
}

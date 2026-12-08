import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as murosService from '@/services/murosService';
import type { GuardarMuroInput } from '@/services/types';

export const murosQueryKey = ['muros'] as const;
export const murosResumenQueryKey = ['muros', 'resumen'] as const;
export const muroQueryKey = (id: string) => ['muros', id] as const;
export const fotosQueryKey = (muroId: string) => ['muros', muroId, 'fotos'] as const;
export const fotosGaleriaQueryKey = ['muros', 'fotos'] as const;

export function useMuros() {
  return useQuery({
    queryKey: murosQueryKey,
    queryFn: murosService.getMuros,
  });
}

export function useMurosResumen() {
  return useQuery({
    queryKey: murosResumenQueryKey,
    queryFn: murosService.getMurosResumen,
  });
}

export function useMuro(id: string | undefined) {
  return useQuery({
    queryKey: muroQueryKey(id ?? 'nuevo'),
    queryFn: () => murosService.getMuro(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useFotos(muroId: string | undefined) {
  return useQuery({
    queryKey: fotosQueryKey(muroId ?? 'nuevo'),
    queryFn: () => murosService.getFotos(muroId ?? ''),
    enabled: Boolean(muroId),
  });
}

export function useFotosGaleria() {
  return useQuery({
    queryKey: fotosGaleriaQueryKey,
    queryFn: murosService.getFotosGaleria,
  });
}

export function useGuardarMuro() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: GuardarMuroInput) => murosService.guardarMuro(input),
    onSuccess: (muro) => {
      void queryClient.invalidateQueries({ queryKey: murosQueryKey });
      void queryClient.invalidateQueries({ queryKey: muroQueryKey(muro.id) });
      void queryClient.invalidateQueries({ queryKey: ['boulders', 'listado'] });
    },
  });
}

export function useDarDeBajaMuro() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => murosService.darDeBajaMuro(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: murosQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['boulders', 'listado'] });
    },
  });
}

export function useEliminarFoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; muroId: string }) => murosService.eliminarFoto(id),
    onSuccess: (_resultado, variables) => {
      void queryClient.invalidateQueries({ queryKey: fotosQueryKey(variables.muroId) });
      void queryClient.invalidateQueries({ queryKey: muroQueryKey(variables.muroId) });
      void queryClient.invalidateQueries({ queryKey: murosResumenQueryKey });
      void queryClient.invalidateQueries({ queryKey: fotosGaleriaQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['boulders'] });
    },
  });
}

export function useSubirFoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ muroId, archivo }: { muroId: string; archivo: File }) =>
      murosService.subirFoto(muroId, archivo),
    onSuccess: (_foto, variables) => {
      void queryClient.invalidateQueries({ queryKey: fotosQueryKey(variables.muroId) });
      void queryClient.invalidateQueries({ queryKey: muroQueryKey(variables.muroId) });
      void queryClient.invalidateQueries({ queryKey: murosResumenQueryKey });
      void queryClient.invalidateQueries({ queryKey: fotosGaleriaQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['boulders'] });
    },
  });
}

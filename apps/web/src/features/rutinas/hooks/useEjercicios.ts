import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ejerciciosService from '@/services/ejerciciosService';
import type { ActualizarEjercicioInput, CrearEjercicioInput } from '@/services/types';

export const ejerciciosQueryKey = ['ejercicios'] as const;

export function useEjercicios() {
  return useQuery({
    queryKey: ejerciciosQueryKey,
    queryFn: ejerciciosService.getEjercicios,
  });
}

export function useCrearEjercicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CrearEjercicioInput) => ejerciciosService.crearEjercicio(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
  });
}

export function useActualizarEjercicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarEjercicioInput }) =>
      ejerciciosService.actualizarEjercicio(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
  });
}

export function useArchivarEjercicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ejerciciosService.archivarEjercicio(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
  });
}

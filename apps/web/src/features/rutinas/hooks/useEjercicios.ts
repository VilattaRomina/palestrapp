import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toastError, toastExito } from '@/lib/toast';
import * as ejerciciosService from '@/services/ejerciciosService';
import type {
  ActualizarEjercicioInput,
  CrearEjercicioInput,
} from '@/services/types';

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
      toastExito('Ejercicio creado');
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
    onError: (error) => {
      toastError(error, 'No se pudo crear el ejercicio');
    },
  });
}

export function useActualizarEjercicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarEjercicioInput }) =>
      ejerciciosService.actualizarEjercicio(id, input),
    onSuccess: () => {
      toastExito('Ejercicio actualizado');
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['rutinas'] });
    },
    onError: (error) => {
      toastError(error, 'No se pudo actualizar el ejercicio');
    },
  });
}

export function useArchivarEjercicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ejerciciosService.archivarEjercicio(id),
    onSuccess: () => {
      toastExito('Ejercicio archivado');
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
    onError: (error) => {
      toastError(error, 'No se pudo archivar el ejercicio');
    },
  });
}

export function useDuplicarEjercicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ejerciciosService.duplicarEjercicio(id),
    onSuccess: () => {
      toastExito('Ejercicio duplicado');
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
    onError: (error) => {
      toastError(error, 'No se pudo duplicar el ejercicio');
    },
  });
}

export function useEliminarEjercicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ejerciciosService.eliminarEjercicio(id),
    onSuccess: () => {
      toastExito('Ejercicio eliminado');
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['rutinas'] });
    },
    onError: (error) => {
      toastError(error, 'No se pudo eliminar el ejercicio');
    },
  });
}

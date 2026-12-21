import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toastError, toastExito } from '@/lib/toast';
import * as medicionesService from '@/services/medicionesService';
import type { ActualizarMedicionInput, CrearMedicionInput } from '@/services/types';

export const medicionesQueryKey = (alumnoId: string | undefined) =>
  ['alumnos', alumnoId ?? 'desconocido', 'mediciones'] as const;

export function useMediciones(alumnoId: string | undefined) {
  return useQuery({
    queryKey: medicionesQueryKey(alumnoId),
    queryFn: () => medicionesService.getMediciones(alumnoId ?? ''),
    enabled: Boolean(alumnoId),
  });
}

export function useCrearMedicion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CrearMedicionInput) => medicionesService.crearMedicion(input),
    onSuccess: (medicion) => {
      toastExito('Medición registrada');
      void queryClient.invalidateQueries({
        queryKey: medicionesQueryKey(medicion.alumnoId),
      });
    },
    onError: (error) => {
      toastError(error, 'No se pudo registrar la medición');
    },
  });
}

export function useActualizarMedicion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarMedicionInput }) =>
      medicionesService.actualizarMedicion(id, input),
    onSuccess: (medicion) => {
      toastExito('Medición actualizada');
      void queryClient.invalidateQueries({
        queryKey: medicionesQueryKey(medicion.alumnoId),
      });
    },
    onError: (error) => {
      toastError(error, 'No se pudo actualizar la medición');
    },
  });
}

export function useEliminarMedicion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; alumnoId: string }) =>
      medicionesService.eliminarMedicion(id),
    onSuccess: (_data, { alumnoId }) => {
      toastExito('Medición eliminada');
      void queryClient.invalidateQueries({ queryKey: medicionesQueryKey(alumnoId) });
    },
    onError: (error) => {
      toastError(error, 'No se pudo eliminar la medición');
    },
  });
}

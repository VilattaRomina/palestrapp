import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toastError, toastExito } from '@/lib/toast';
import * as rutinasService from '@/services/rutinasService';
import { ejerciciosQueryKey } from './useEjercicios';
import type { GuardarRutinaInput } from '@/services/types';

export const rutinasQueryKey = ['rutinas'] as const;
export const rutinaQueryKey = (id: string) => ['rutinas', id] as const;
export const alumnosParaAsignarQueryKey = ['rutinas', 'alumnos'] as const;

export function useRutinas() {
  return useQuery({
    queryKey: rutinasQueryKey,
    queryFn: rutinasService.getRutinasConAlumno,
  });
}

export function useRutinaDetalle(id: string | undefined) {
  return useQuery({
    queryKey: rutinaQueryKey(id ?? 'nueva'),
    queryFn: () => rutinasService.getRutinaDetalle(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useAlumnosParaAsignar() {
  return useQuery({
    queryKey: alumnosParaAsignarQueryKey,
    queryFn: rutinasService.getAlumnosParaAsignar,
  });
}

export function useGuardarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: GuardarRutinaInput) => rutinasService.guardarRutina(input),
    onSuccess: (rutina) => {
      void queryClient.invalidateQueries({ queryKey: rutinasQueryKey });
      void queryClient.invalidateQueries({ queryKey: rutinaQueryKey(rutina.id) });
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
  });
}

export function useDuplicarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      alumnoId,
      reemplazarActiva,
    }: {
      id: string;
      alumnoId: string;
      reemplazarActiva?: boolean;
    }) => rutinasService.duplicarRutina(id, { alumnoId, reemplazarActiva: reemplazarActiva ?? false }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rutinasQueryKey });
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
  });
}

export function useEliminarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rutinasService.eliminarRutina(id),
    onSuccess: (_data, id) => {
      toastExito('Rutina eliminada');
      void queryClient.invalidateQueries({ queryKey: rutinasQueryKey });
      void queryClient.invalidateQueries({ queryKey: rutinaQueryKey(id) });
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
    onError: (error) => {
      toastError(error, 'No se pudo eliminar la rutina');
    },
  });
}

export function useAsignarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      alumnoId,
      rutinaId,
      reemplazarActiva,
    }: {
      alumnoId: string;
      rutinaId: string;
      reemplazarActiva?: boolean;
    }) => rutinasService.asignarRutina(alumnoId, rutinaId, reemplazarActiva),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rutinasQueryKey });
    },
  });
}

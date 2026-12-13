import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toastError, toastExito } from '@/lib/toast';
import * as rutinasService from '@/services/rutinasService';
import { ejerciciosQueryKey } from './useEjercicios';
import type { GuardarRutinaInput } from '@/services/types';

export const rutinasQueryKey = ['rutinas'] as const;
export const rutinaQueryKey = (id: string) => ['rutinas', id] as const;
export const alumnosParaAsignarQueryKey = ['rutinas', 'alumnos'] as const;

function invalidarRutinas(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: rutinasQueryKey });
  void queryClient.invalidateQueries({ queryKey: ['alumnos'] });
  void queryClient.invalidateQueries({ queryKey: ['alumno'] });
}

export function useRutinas(opciones?: { enabled?: boolean }) {
  return useQuery({
    queryKey: rutinasQueryKey,
    queryFn: rutinasService.getRutinasConAlumno,
    enabled: opciones?.enabled ?? true,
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
      invalidarRutinas(queryClient);
      void queryClient.invalidateQueries({ queryKey: rutinaQueryKey(rutina.id) });
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
  });
}

export function useDuplicarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, alumnoId }: { id: string; alumnoId: string }) =>
      rutinasService.duplicarRutina(id, { alumnoId }),
    onSuccess: (rutina) => {
      invalidarRutinas(queryClient);
      void queryClient.invalidateQueries({ queryKey: rutinaQueryKey(rutina.id) });
    },
  });
}

export function useEliminarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rutinasService.eliminarRutina(id),
    onSuccess: (_data, id) => {
      toastExito('Rutina eliminada');
      invalidarRutinas(queryClient);
      void queryClient.invalidateQueries({ queryKey: rutinaQueryKey(id) });
      void queryClient.invalidateQueries({ queryKey: ejerciciosQueryKey });
    },
    onError: (error) => {
      toastError(error, 'No se pudo eliminar la rutina');
    },
  });
}

export function useActualizarRutinaActiva() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, activa }: { id: string; activa: boolean }) =>
      rutinasService.actualizarRutinaActiva(id, activa),
    onSuccess: (rutina) => {
      toastExito(rutina.activa ? 'Rutina activada' : 'Rutina desactivada');
      invalidarRutinas(queryClient);
      void queryClient.invalidateQueries({ queryKey: rutinaQueryKey(rutina.id) });
    },
    onError: (error) => {
      toastError(error, 'No se pudo actualizar la rutina');
    },
  });
}

export function useAsignarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ alumnoId, rutinaId }: { alumnoId: string; rutinaId: string }) =>
      rutinasService.asignarRutina(alumnoId, rutinaId),
    onSuccess: () => {
      invalidarRutinas(queryClient);
    },
  });
}

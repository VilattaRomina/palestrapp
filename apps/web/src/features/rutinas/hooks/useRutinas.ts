import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as rutinasService from '@/services/rutinasService';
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
    },
  });
}

export function useDuplicarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rutinasService.duplicarRutina(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rutinasQueryKey });
    },
  });
}

export function useAsignarRutina() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ alumnoId, rutinaId }: { alumnoId: string; rutinaId: string }) =>
      rutinasService.asignarRutina(alumnoId, rutinaId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rutinasQueryKey });
    },
  });
}

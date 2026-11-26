import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as asistenciaService from '@/services/asistenciaService';
import type { RegistrarAsistenciaInput } from '@/services/types';
import { alumnoQueryKey, alumnosQueryKey } from './useAlumnos';

export const asistenciasQueryKey = (alumnoId: string) =>
  ['alumnos', alumnoId, 'asistencias'] as const;

export function useAsistencias(alumnoId: string | undefined) {
  return useQuery({
    queryKey: asistenciasQueryKey(alumnoId ?? 'desconocido'),
    queryFn: () => asistenciaService.getAsistencias(alumnoId ?? ''),
    enabled: Boolean(alumnoId),
  });
}

function invalidarEstadoAlumno(
  queryClient: ReturnType<typeof useQueryClient>,
  alumnoId: string,
) {
  void queryClient.invalidateQueries({ queryKey: alumnosQueryKey });
  void queryClient.invalidateQueries({ queryKey: alumnoQueryKey(alumnoId) });
}

export function useRegistrarAsistencia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegistrarAsistenciaInput) =>
      asistenciaService.registrarAsistencia(input),
    onSuccess: (asistencia) => {
      invalidarEstadoAlumno(queryClient, asistencia.alumnoId);
      void queryClient.invalidateQueries({
        queryKey: asistenciasQueryKey(asistencia.alumnoId),
      });
    },
  });
}

export function useEliminarAsistencia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; alumnoId: string }) =>
      asistenciaService.eliminarAsistencia(id),
    onSuccess: (_data, { alumnoId }) => {
      invalidarEstadoAlumno(queryClient, alumnoId);
      void queryClient.invalidateQueries({ queryKey: asistenciasQueryKey(alumnoId) });
    },
  });
}

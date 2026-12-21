import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toastError, toastExito } from '@/lib/toast';
import * as asistenciaService from '@/services/asistenciaService';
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

export interface AnularAsistenciaVariables {
  id: string;
  alumnoId: string;
  motivo?: string | undefined;
}

export function useAnularAsistencia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, motivo }: AnularAsistenciaVariables) =>
      asistenciaService.anularAsistencia(id, motivo ? { motivo } : {}),
    onSuccess: (_data, { alumnoId }) => {
      toastExito('Asistencia anulada');
      invalidarEstadoAlumno(queryClient, alumnoId);
      void queryClient.invalidateQueries({ queryKey: asistenciasQueryKey(alumnoId) });
    },
    onError: (error) => {
      toastError(error, 'No se pudo anular la asistencia');
    },
  });
}

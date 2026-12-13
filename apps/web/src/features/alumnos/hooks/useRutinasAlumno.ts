import { useQuery } from '@tanstack/react-query';
import * as rutinasService from '@/services/rutinasService';

export const rutinasAlumnoQueryKey = (alumnoId: string | undefined) =>
  ['alumnos', alumnoId ?? 'desconocido', 'rutinas'] as const;

export function useRutinasAlumno(alumnoId: string | undefined) {
  return useQuery({
    queryKey: rutinasAlumnoQueryKey(alumnoId),
    queryFn: () => rutinasService.getRutinas(alumnoId ?? ''),
    enabled: Boolean(alumnoId),
  });
}

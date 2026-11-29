import { useQuery } from '@tanstack/react-query';
import * as rutinasService from '@/services/rutinasService';

export const miRutinaQueryKey = (alumnoId: string | undefined) =>
  ['alumno', alumnoId ?? 'sin-alumno', 'rutina-activa'] as const;

export function useMiRutina(alumnoId: string | undefined) {
  return useQuery({
    queryKey: miRutinaQueryKey(alumnoId),
    queryFn: () => rutinasService.getRutinaActivaAlumno(alumnoId ?? ''),
    enabled: Boolean(alumnoId),
  });
}

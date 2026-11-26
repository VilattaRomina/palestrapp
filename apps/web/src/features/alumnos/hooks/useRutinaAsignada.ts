import { useQuery } from '@tanstack/react-query';
import * as rutinasService from '@/services/rutinasService';

export function useRutinaAsignada(alumnoId: string | undefined) {
  return useQuery({
    queryKey: ['alumnos', alumnoId ?? 'desconocido', 'rutina-asignada'],
    queryFn: async () => {
      const rutinas = await rutinasService.getRutinas(alumnoId ?? '');
      return rutinas.find((rutina) => rutina.activa) ?? null;
    },
    enabled: Boolean(alumnoId),
  });
}

import { useQuery } from '@tanstack/react-query';
import * as rutinasService from '@/services/rutinasService';

export const misRutinasQueryKey = (alumnoId: string | undefined) =>
  ['alumno', alumnoId ?? 'sin-alumno', 'rutinas'] as const;

export function useMisRutinas(alumnoId: string | undefined) {
  return useQuery({
    queryKey: misRutinasQueryKey(alumnoId),
    queryFn: () => rutinasService.getRutinas(alumnoId ?? ''),
    enabled: Boolean(alumnoId),
  });
}

export const miRutinaDetalleQueryKey = (rutinaId: string | undefined) =>
  ['alumno', 'rutinas', rutinaId ?? 'sin-rutina'] as const;

export function useMiRutinaDetalle(rutinaId: string | undefined) {
  return useQuery({
    queryKey: miRutinaDetalleQueryKey(rutinaId),
    queryFn: () => rutinasService.getRutinaDetalle(rutinaId ?? ''),
    enabled: Boolean(rutinaId),
  });
}

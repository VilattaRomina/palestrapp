import { useQuery } from '@tanstack/react-query';
import * as alumnosService from '@/services/alumnosService';

export const miEstadoQueryKey = (usuarioId: string | undefined) =>
  ['alumno', 'mi-estado', usuarioId ?? 'sin-usuario'] as const;

export function useMiEstado(usuarioId: string | undefined) {
  return useQuery({
    queryKey: miEstadoQueryKey(usuarioId),
    queryFn: () => alumnosService.getAlumnoEstadoPorUsuario(usuarioId ?? ''),
    enabled: Boolean(usuarioId),
  });
}

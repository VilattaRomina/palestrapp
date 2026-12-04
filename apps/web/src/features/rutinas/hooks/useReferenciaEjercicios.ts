import { useQuery } from '@tanstack/react-query';
import { getReferenciaEjercicios } from '@/services/referenciaEjerciciosService';

export const referenciaEjerciciosQueryKey = ['referencia-ejercicios'] as const;

export function useReferenciaEjercicios() {
  return useQuery({
    queryKey: referenciaEjerciciosQueryKey,
    queryFn: getReferenciaEjercicios,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

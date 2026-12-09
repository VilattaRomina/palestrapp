import { useQuery } from '@tanstack/react-query';
import * as ejerciciosService from '@/services/ejerciciosService';

export const ejerciciosQueryKey = ['ejercicios'] as const;

export function useEjercicios() {
  return useQuery({
    queryKey: ejerciciosQueryKey,
    queryFn: ejerciciosService.getEjercicios,
  });
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as alumnosService from '@/services/alumnosService';
import type { ActualizarAlumnoInput, CrearAlumnoInput } from '@/services/types';

export const alumnosQueryKey = ['alumnos'] as const;
export const alumnoQueryKey = (id: string) => ['alumnos', id] as const;

export function useAlumnos() {
  return useQuery({
    queryKey: alumnosQueryKey,
    queryFn: alumnosService.getAlumnos,
  });
}

export function useAlumno(id: string | undefined) {
  return useQuery({
    queryKey: alumnoQueryKey(id ?? 'desconocido'),
    queryFn: () => alumnosService.getAlumno(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useCrearAlumno() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CrearAlumnoInput) => alumnosService.crearAlumno(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: alumnosQueryKey });
    },
  });
}

export function useActualizarAlumno() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarAlumnoInput }) =>
      alumnosService.actualizarAlumno(id, input),
    onSuccess: (alumno) => {
      void queryClient.invalidateQueries({ queryKey: alumnosQueryKey });
      void queryClient.invalidateQueries({ queryKey: alumnoQueryKey(alumno.id) });
    },
  });
}

export function useDarDeBajaAlumno() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => alumnosService.darDeBajaAlumno(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: alumnosQueryKey });
      void queryClient.invalidateQueries({ queryKey: alumnoQueryKey(id) });
    },
  });
}

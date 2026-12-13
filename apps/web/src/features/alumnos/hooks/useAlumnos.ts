import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toastError, toastExito } from '@/lib/toast';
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
      toastExito('Alumno creado. Compartí el link de invitación.');
      void queryClient.invalidateQueries({ queryKey: alumnosQueryKey });
    },
    onError: (error) => {
      toastError(error, 'No se pudo crear el alumno');
    },
  });
}

export function useActualizarAlumno() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarAlumnoInput }) =>
      alumnosService.actualizarAlumno(id, input),
    onSuccess: (alumno) => {
      toastExito('Datos guardados');
      void queryClient.invalidateQueries({ queryKey: alumnosQueryKey });
      void queryClient.invalidateQueries({ queryKey: alumnoQueryKey(alumno.id) });
    },
    onError: (error) => {
      toastError(error, 'No se pudo guardar los datos del alumno');
    },
  });
}

export function useRegenerarInvitacion() {
  return useMutation({
    mutationFn: (id: string) => alumnosService.regenerarInvitacion(id),
    onSuccess: () => {
      toastExito('Link generado');
    },
    onError: (error) => {
      toastError(error, 'No se pudo generar el link');
    },
  });
}

export function useDarDeBajaAlumno() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => alumnosService.darDeBajaAlumno(id),
    onSuccess: (_data, id) => {
      toastExito('Alumno eliminado');
      void queryClient.invalidateQueries({ queryKey: alumnosQueryKey });
      void queryClient.invalidateQueries({ queryKey: alumnoQueryKey(id) });
    },
    onError: (error) => {
      toastError(error, 'No se pudo eliminar al alumno');
    },
  });
}

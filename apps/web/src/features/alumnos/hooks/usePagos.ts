import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as pagosService from '@/services/pagosService';
import type { ActualizarPagoInput, RegistrarPagoInput } from '@/services/types';
import { alumnoQueryKey, alumnosQueryKey } from './useAlumnos';

export const pagosQueryKey = (alumnoId: string) => ['alumnos', alumnoId, 'pagos'] as const;

export function usePagos(alumnoId: string | undefined) {
  return useQuery({
    queryKey: pagosQueryKey(alumnoId ?? 'desconocido'),
    queryFn: () => pagosService.getPagos(alumnoId ?? ''),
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

export function useRegistrarPago() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegistrarPagoInput) => pagosService.registrarPago(input),
    onSuccess: (pago) => {
      invalidarEstadoAlumno(queryClient, pago.alumnoId);
      void queryClient.invalidateQueries({ queryKey: pagosQueryKey(pago.alumnoId) });
    },
  });
}

export function useActualizarPago() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarPagoInput }) =>
      pagosService.actualizarPago(id, input),
    onSuccess: (pago) => {
      invalidarEstadoAlumno(queryClient, pago.alumnoId);
      void queryClient.invalidateQueries({ queryKey: pagosQueryKey(pago.alumnoId) });
    },
  });
}

export function useEliminarPago() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; alumnoId: string }) =>
      pagosService.eliminarPago(id),
    onSuccess: (_data, { alumnoId }) => {
      invalidarEstadoAlumno(queryClient, alumnoId);
      void queryClient.invalidateQueries({ queryKey: pagosQueryKey(alumnoId) });
    },
  });
}

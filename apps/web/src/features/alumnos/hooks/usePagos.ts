import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toastError, toastExito } from '@/lib/toast';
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
      toastExito('Pago registrado');
      invalidarEstadoAlumno(queryClient, pago.alumnoId);
      void queryClient.invalidateQueries({ queryKey: pagosQueryKey(pago.alumnoId) });
    },
    onError: (error) => {
      toastError(error, 'No se pudo registrar el pago');
    },
  });
}

export function useActualizarPago() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarPagoInput }) =>
      pagosService.actualizarPago(id, input),
    onSuccess: (pago) => {
      toastExito('Pago actualizado');
      invalidarEstadoAlumno(queryClient, pago.alumnoId);
      void queryClient.invalidateQueries({ queryKey: pagosQueryKey(pago.alumnoId) });
    },
    onError: (error) => {
      toastError(error, 'No se pudo actualizar el pago');
    },
  });
}

export function useEliminarPago() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; alumnoId: string }) =>
      pagosService.eliminarPago(id),
    onSuccess: (_data, { alumnoId }) => {
      toastExito('Pago eliminado');
      invalidarEstadoAlumno(queryClient, alumnoId);
      void queryClient.invalidateQueries({ queryKey: pagosQueryKey(alumnoId) });
    },
    onError: (error) => {
      toastError(error, 'No se pudo eliminar el pago');
    },
  });
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toastErrorMensaje, toastExito } from '@/lib/toast';
import * as asistenciaService from '@/services/asistenciaService';
import type { AlumnoEstado, RegistrarMiAsistenciaInput } from '@/services/types';
import { mensajeErrorAsistencia } from '../lib/asistencia';
import { miEstadoQueryKey } from './useMiEstado';

export function useRegistrarMiAsistencia(usuarioId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegistrarMiAsistenciaInput) =>
      asistenciaService.registrarMiAsistencia(input),
    onSuccess: () => {
      toastExito('Asistencia registrada');

      if (!usuarioId) {
        return;
      }

      queryClient.setQueryData<AlumnoEstado | null>(miEstadoQueryKey(usuarioId), (actual) =>
        actual ? { ...actual, asistioHoy: true } : actual,
      );
      void queryClient.invalidateQueries({ queryKey: miEstadoQueryKey(usuarioId) });
    },
    onError: (error) => {
      toastErrorMensaje(mensajeErrorAsistencia(error));
    },
  });
}

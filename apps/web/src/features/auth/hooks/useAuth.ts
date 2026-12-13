import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import {
  clasificarErrorEnlace,
  ejecutarUnaVez,
  type ErrorEnlaceInfo,
  type ParametrosEnlace,
} from '@/lib/enlace';
import { toastError, toastErrorMensaje, toastExito } from '@/lib/toast';
import * as authService from '@/services/authService';

export function useSetup() {
  return useQuery({
    queryKey: ['auth-setup'],
    queryFn: authService.consultarSetup,
    staleTime: 60_000,
  });
}

export function useCrearProfe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.crearProfe,
    onSuccess: () => {
      toastExito('Cuenta creada');
      queryClient.removeQueries({ queryKey: ['auth-setup'] });
    },
    onError: (error) => {
      toastError(error, 'No se pudo crear la cuenta');
    },
  });
}

export function useRecuperarPassword() {
  return useMutation({
    mutationFn: (input: { email: string; captchaToken?: string }) =>
      authService.resetPassword(input.email, input.captchaToken),
    onSuccess: () => {
      toastExito('Si existe una cuenta con ese email, te enviamos un link');
    },
    onError: (error) => {
      toastErrorMensaje(
        error instanceof Error ? error.message : 'No se pudo enviar el email de recuperación',
      );
    },
  });
}

export function useRestablecerPassword() {
  return useMutation({
    mutationFn: authService.updatePassword,
    onSuccess: () => {
      toastExito('Contraseña actualizada');
    },
    onError: (error) => {
      toastErrorMensaje(
        error instanceof Error ? error.message : 'No se pudo actualizar la contraseña',
      );
    },
  });
}

export function useCrearContrasena() {
  return useMutation({
    mutationFn: authService.updatePassword,
    onSuccess: () => {
      toastExito('Contraseña creada. Ya podés iniciar sesión.');
    },
    onError: (error) => {
      toastErrorMensaje(
        error instanceof Error ? error.message : 'No se pudo crear la contraseña',
      );
    },
  });
}

export type EstadoVerificacionEnlace = 'inicial' | 'verificando' | 'verificado' | 'error';

export interface VerificacionEnlace {
  estado: EstadoVerificacionEnlace;
  error: ErrorEnlaceInfo | null;
  continuar: () => Promise<void>;
}

/**
 * Controla la verificación explícita de un enlace. No dispara verifyOtp hasta
 * que se llama a `continuar`, y lo protege contra doble ejecución.
 */
export function useVerificacionEnlace(
  parametros: ParametrosEnlace | null,
): VerificacionEnlace {
  const [estado, setEstado] = useState<EstadoVerificacionEnlace>('inicial');
  const [error, setError] = useState<ErrorEnlaceInfo | null>(null);

  const verificar = useMemo(
    () =>
      ejecutarUnaVez(async () => {
        if (!parametros) {
          throw new Error('Enlace inválido');
        }

        await authService.verificarEnlace(parametros.token_hash, parametros.type);
      }),
    [parametros],
  );

  const continuar = useCallback(async () => {
    if (!parametros) {
      return;
    }

    setError(null);
    setEstado('verificando');

    try {
      await verificar();
      setEstado('verificado');
    } catch (errorVerificacion) {
      setError(clasificarErrorEnlace(errorVerificacion));
      setEstado('error');
    }
  }, [parametros, verificar]);

  return { estado, error, continuar };
}

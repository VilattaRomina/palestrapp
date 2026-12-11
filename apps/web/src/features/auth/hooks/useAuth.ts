import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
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

export type EstadoLinkRecuperacion = 'cargando' | 'invalido' | 'listo';

export function useLinkRecuperacion(): EstadoLinkRecuperacion {
  const [estado, setEstado] = useState<EstadoLinkRecuperacion>('cargando');

  useEffect(() => {
    let activo = true;

    authService
      .getSession()
      .then((sesion) => {
        if (activo) {
          setEstado(sesion ? 'listo' : 'invalido');
        }
      })
      .catch(() => {
        if (activo) {
          setEstado('invalido');
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  return estado;
}

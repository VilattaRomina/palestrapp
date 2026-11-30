import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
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
      queryClient.removeQueries({ queryKey: ['auth-setup'] });
    },
  });
}

export function useRecuperarPassword() {
  return useMutation({
    mutationFn: (email: string) => authService.resetPassword(email),
  });
}

export function useRestablecerPassword() {
  return useMutation({
    mutationFn: authService.updatePassword,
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

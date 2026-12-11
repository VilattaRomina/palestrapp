import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as authService from '@/services/authService';
import type { SesionAuth } from '@/services/authService';
import * as usuariosService from '@/services/usuariosService';
import type { LoginInput } from '@/services/authSchemas';
import { resolverAcceso } from './lib/acceso';
import {
  SesionContext,
  type EstadoSesion,
  type SesionContextValue,
} from './sesion-context';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<SesionAuth | null | undefined>(undefined);
  const [sessionError, setSessionError] = useState<Error | null>(null);

  useEffect(() => {
    let activo = true;

    authService
      .getSession()
      .then((actual) => {
        if (activo) {
          setSession(actual);
        }
      })
      .catch((error: unknown) => {
        if (!activo) {
          return;
        }

        setSession(null);
        setSessionError(
          error instanceof Error ? error : new Error('No se pudo recuperar la sesión'),
        );
      });

    const unsubscribe = authService.onAuthStateChange((actual) => {
      if (!activo) {
        return;
      }

      setSessionError(null);
      setSession(actual);
    });

    return () => {
      activo = false;
      unsubscribe();
    };
  }, []);

  const userId = session?.user.id;

  const accesoQuery = useQuery({
    queryKey: ['acceso', userId],
    queryFn: async () => {
      if (!userId) {
        throw new Error('No hay sesión');
      }

      return usuariosService.getAccesoUsuario(userId);
    },
    enabled: Boolean(userId),
    retry: 1,
  });

  const usuario = accesoQuery.data?.usuario ?? null;
  const resultado = resolverAcceso({
    usuario,
    alumnoActivo: accesoQuery.data?.alumnoActivo ?? null,
  });

  let estado: EstadoSesion;

  if (session === undefined) {
    estado = 'cargando';
  } else if (sessionError) {
    estado = 'error';
  } else if (session === null) {
    estado = 'sin-sesion';
  } else if (accesoQuery.isPending) {
    estado = 'cargando';
  } else if (accesoQuery.isError) {
    estado = 'error';
  } else if (resultado === 'sin-acceso') {
    estado = 'sin-acceso';
  } else {
    estado = 'autenticado';
  }

  const error =
    sessionError ?? (accesoQuery.error instanceof Error ? accesoQuery.error : null);

  const iniciarSesion = useCallback(async (input: LoginInput, captchaToken?: string) => {
    const nuevaSesion = await authService.signIn(input, captchaToken);
    setSessionError(null);
    setSession(nuevaSesion);
  }, []);

  const cerrarSesion = useCallback(async () => {
    try {
      await authService.signOut();
    } catch {
      setSession(null);
    }

    setSession(null);
    setSessionError(null);
    queryClient.clear();
  }, [queryClient]);

  const reintentar = useCallback(() => {
    setSessionError(null);

    void authService
      .getSession()
      .then((actual) => setSession(actual))
      .catch((sessionFailure: unknown) => {
        setSession(null);
        setSessionError(
          sessionFailure instanceof Error
            ? sessionFailure
            : new Error('No se pudo recuperar la sesión'),
        );
      });

    if (userId) {
      void queryClient.invalidateQueries({ queryKey: ['acceso', userId] });
    }
  }, [queryClient, userId]);

  const value = useMemo<SesionContextValue>(
    () => ({
      estado,
      usuario,
      error,
      iniciarSesion,
      cerrarSesion,
      reintentar,
    }),
    [estado, usuario, error, iniciarSesion, cerrarSesion, reintentar],
  );

  return <SesionContext.Provider value={value}>{children}</SesionContext.Provider>;
}

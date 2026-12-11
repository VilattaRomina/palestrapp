import { createContext } from 'react';
import type { LoginInput } from '@/services/authSchemas';
import type { Usuario } from '@/services/types';

export type EstadoSesion = 'cargando' | 'sin-sesion' | 'sin-acceso' | 'autenticado' | 'error';

export interface SesionContextValue {
  estado: EstadoSesion;
  usuario: Usuario | null;
  error: Error | null;
  iniciarSesion: (input: LoginInput, captchaToken?: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
  reintentar: () => void;
}

export const SesionContext = createContext<SesionContextValue | null>(null);

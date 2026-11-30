import type { EstadoPago, Rol } from '@pale/shared';
import type { UserClient } from './lib/supabase';

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_ANON_KEY: string;
  CORS_ORIGIN: string;
}

export interface AuthContext {
  userId: string;
  email: string;
  rol: Rol;
}

export interface ApiBindings {
  Bindings: Env;
  Variables: {
    auth: AuthContext | undefined;
    user: UserClient | undefined;
  };
}

export interface AlumnoDto {
  id: string;
  usuarioId: string;
  plan: string;
  clasesPorPeriodo: number;
  fechaAlta: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AsistenciaDto {
  id: string;
  alumnoId: string;
  fecha: string;
  createdAt: string;
  updatedAt: string;
}

export interface AlumnoEstadoDto {
  id: string;
  usuarioId: string;
  nombre: string;
  email: string;
  plan: string;
  clasesPorPeriodo: number;
  fechaAlta: string;
  activo: boolean;
  clasesRestantes: number;
  periodoVigente: string;
  estadoPeriodoVigente: EstadoPago | null;
  alDia: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PagoDto {
  id: string;
  alumnoId: string;
  periodo: string;
  monto: number;
  fecha: string;
  estado: EstadoPago;
  createdAt: string;
  updatedAt: string;
}

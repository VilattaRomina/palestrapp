import type { Rol } from '@pale/shared';

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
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

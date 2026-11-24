export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Rol = 'profe' | 'alumno';

export type EstadoPago = 'pagado' | 'pendiente';

type UsuarioRow = {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  created_at: string;
  updated_at: string;
};

type UsuarioInsert = {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  created_at?: string;
  updated_at?: string;
};

type UsuarioUpdate = {
  nombre?: string;
  email?: string;
  rol?: Rol;
  updated_at?: string;
};

export type AlumnoRow = {
  id: string;
  usuario_id: string;
  plan: string;
  clases_por_periodo: number;
  fecha_alta: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
};

type AlumnoInsert = {
  id?: string;
  usuario_id: string;
  plan: string;
  clases_por_periodo: number;
  fecha_alta?: string;
  activo?: boolean;
  created_at?: string;
  updated_at?: string;
};

type AlumnoUpdate = {
  plan?: string;
  clases_por_periodo?: number;
  fecha_alta?: string;
  activo?: boolean;
  updated_at?: string;
};

type PagoRow = {
  id: string;
  alumno_id: string;
  periodo: string;
  monto: number;
  fecha: string;
  estado: EstadoPago;
  created_at: string;
  updated_at: string;
};

type PagoInsert = {
  id?: string;
  alumno_id: string;
  periodo: string;
  monto: number;
  fecha?: string;
  estado?: EstadoPago;
  created_at?: string;
  updated_at?: string;
};

type PagoUpdate = {
  periodo?: string;
  monto?: number;
  fecha?: string;
  estado?: EstadoPago;
  updated_at?: string;
};

export type AsistenciaRow = {
  id: string;
  alumno_id: string;
  fecha: string;
  created_at: string;
  updated_at: string;
};

type AsistenciaInsert = {
  id?: string;
  alumno_id: string;
  fecha?: string;
  created_at?: string;
  updated_at?: string;
};

type AsistenciaUpdate = {
  fecha?: string;
  updated_at?: string;
};

export interface Database {
  public: {
    Tables: {
      usuario: {
        Row: UsuarioRow;
        Insert: UsuarioInsert;
        Update: UsuarioUpdate;
        Relationships: [];
      };
      alumno: {
        Row: AlumnoRow;
        Insert: AlumnoInsert;
        Update: AlumnoUpdate;
        Relationships: [];
      };
      pago: {
        Row: PagoRow;
        Insert: PagoInsert;
        Update: PagoUpdate;
        Relationships: [];
      };
      asistencia: {
        Row: AsistenciaRow;
        Insert: AsistenciaInsert;
        Update: AsistenciaUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      clases_restantes: {
        Args: { p_alumno_id: string };
        Returns: number;
      };
      current_rol: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      registrar_asistencia: {
        Args: { p_alumno_id: string; p_fecha: string };
        Returns: AsistenciaRow;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

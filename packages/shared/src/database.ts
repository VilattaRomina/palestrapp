export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Rol = 'profe' | 'alumno';

export type EstadoPago = 'pagado' | 'pendiente';

export type UsuarioRow = {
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

export type PagoRow = {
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

export type EjercicioRow = {
  id: string;
  nombre: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
};

type EjercicioInsert = {
  id?: string;
  nombre: string;
  activo?: boolean;
  created_at?: string;
  updated_at?: string;
};

type EjercicioUpdate = {
  nombre?: string;
  activo?: boolean;
  updated_at?: string;
};

export type RutinaRow = {
  id: string;
  alumno_id: string;
  nombre: string;
  activa: boolean;
  created_at: string;
  updated_at: string;
};

type RutinaInsert = {
  id?: string;
  alumno_id: string;
  nombre: string;
  activa?: boolean;
  created_at?: string;
  updated_at?: string;
};

type RutinaUpdate = {
  alumno_id?: string;
  nombre?: string;
  activa?: boolean;
  updated_at?: string;
};

export type RutinaEjercicioRow = {
  id: string;
  rutina_id: string;
  ejercicio_id: string;
  orden: number;
  series: number;
  repeticiones: number | null;
  duracion_segundos: number | null;
  descanso_segundos: number | null;
  notas: string | null;
  created_at: string;
  updated_at: string;
};

type RutinaEjercicioInsert = {
  id?: string;
  rutina_id: string;
  ejercicio_id: string;
  orden: number;
  series: number;
  repeticiones?: number | null;
  duracion_segundos?: number | null;
  descanso_segundos?: number | null;
  notas?: string | null;
  created_at?: string;
  updated_at?: string;
};

type RutinaEjercicioUpdate = {
  rutina_id?: string;
  ejercicio_id?: string;
  orden?: number;
  series?: number;
  repeticiones?: number | null;
  duracion_segundos?: number | null;
  descanso_segundos?: number | null;
  notas?: string | null;
  updated_at?: string;
};

export type AlumnoEstadoRow = {
  id: string;
  usuario_id: string;
  nombre: string;
  email: string;
  plan: string;
  clases_por_periodo: number;
  fecha_alta: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
  clases_restantes: number;
  periodo_vigente: string;
  estado_periodo_vigente: EstadoPago | null;
  al_dia: boolean;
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
      ejercicio: {
        Row: EjercicioRow;
        Insert: EjercicioInsert;
        Update: EjercicioUpdate;
        Relationships: [];
      };
      rutina: {
        Row: RutinaRow;
        Insert: RutinaInsert;
        Update: RutinaUpdate;
        Relationships: [];
      };
      rutina_ejercicio: {
        Row: RutinaEjercicioRow;
        Insert: RutinaEjercicioInsert;
        Update: RutinaEjercicioUpdate;
        Relationships: [];
      };
    };
    Views: {
      alumno_estado: {
        Row: AlumnoEstadoRow;
        Relationships: [];
      };
    };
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
      guardar_rutina: {
        Args: {
          p_rutina_id: string | null;
          p_alumno_id: string;
          p_nombre: string;
          p_items: Json;
        };
        Returns: RutinaRow;
      };
      duplicar_rutina: {
        Args: { p_rutina_id: string };
        Returns: RutinaRow;
      };
      asignar_rutina: {
        Args: { p_rutina_id: string; p_alumno_id: string };
        Returns: RutinaRow;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

import type { CategoriaEjercicio, MedidaEjercicio } from './ejercicios';
import type {
  CriterioResumenMedicion,
  FormatoMedicion,
  ManoMedicion,
} from './mediciones';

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
  apellido: string;
  email: string;
  rol: Rol;
  created_at: string;
  updated_at: string;
};

type UsuarioInsert = {
  id: string;
  nombre: string;
  apellido?: string;
  email: string;
  rol: Rol;
  created_at?: string;
  updated_at?: string;
};

type UsuarioUpdate = {
  nombre?: string;
  apellido?: string;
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
  anulada_en: string | null;
  anulada_por: string | null;
  motivo_anulacion: string | null;
  created_at: string;
  updated_at: string;
};

type AsistenciaInsert = {
  id?: string;
  alumno_id: string;
  fecha?: string;
  anulada_en?: string | null;
  anulada_por?: string | null;
  motivo_anulacion?: string | null;
  created_at?: string;
  updated_at?: string;
};

type AsistenciaUpdate = {
  fecha?: string;
  anulada_en?: string | null;
  anulada_por?: string | null;
  motivo_anulacion?: string | null;
  updated_at?: string;
};

export type EjercicioRow = {
  id: string;
  nombre: string;
  categoria: CategoriaEjercicio;
  medida: MedidaEjercicio;
  es_base: boolean;
  activo: boolean;
  created_at: string;
  updated_at: string;
};

type EjercicioInsert = {
  id?: string;
  nombre: string;
  categoria?: CategoriaEjercicio;
  medida?: MedidaEjercicio;
  es_base?: boolean;
  activo?: boolean;
  created_at?: string;
  updated_at?: string;
};

type EjercicioUpdate = {
  nombre?: string;
  categoria?: CategoriaEjercicio;
  medida?: MedidaEjercicio;
  es_base?: boolean;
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

export type RutinaGrupoRow = {
  id: string;
  rutina_id: string;
  titulo: string;
  nota: string | null;
  orden: number;
  created_at: string;
  updated_at: string;
};

type RutinaGrupoInsert = {
  id?: string;
  rutina_id: string;
  titulo: string;
  nota?: string | null;
  orden: number;
  created_at?: string;
  updated_at?: string;
};

type RutinaGrupoUpdate = {
  rutina_id?: string;
  titulo?: string;
  nota?: string | null;
  orden?: number;
  updated_at?: string;
};

export type RutinaEjercicioRow = {
  id: string;
  rutina_id: string;
  grupo_id: string;
  ejercicio_id: string | null;
  nombre_libre: string | null;
  orden: number;
  series: number;
  repeticiones: number | null;
  duracion: string | null;
  descanso: string | null;
  notas: string | null;
  created_at: string;
  updated_at: string;
};

type RutinaEjercicioInsert = {
  id?: string;
  rutina_id: string;
  grupo_id: string;
  ejercicio_id?: string | null;
  nombre_libre?: string | null;
  orden: number;
  series: number;
  repeticiones?: number | null;
  duracion?: string | null;
  descanso?: string | null;
  notas?: string | null;
  created_at?: string;
  updated_at?: string;
};

type RutinaEjercicioUpdate = {
  rutina_id?: string;
  grupo_id?: string;
  ejercicio_id?: string | null;
  nombre_libre?: string | null;
  orden?: number;
  series?: number;
  repeticiones?: number | null;
  duracion?: string | null;
  descanso?: string | null;
  notas?: string | null;
  updated_at?: string;
};

export type TipoMarcador = 'salida' | 'mano' | 'pie' | 'final';

export type MuroRow = {
  id: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
};

type MuroInsert = {
  id?: string;
  nombre: string;
  descripcion?: string | null;
  activo?: boolean;
  created_at?: string;
  updated_at?: string;
};

type MuroUpdate = {
  nombre?: string;
  descripcion?: string | null;
  activo?: boolean;
  updated_at?: string;
};

export type MuroFotoRow = {
  id: string;
  muro_id: string;
  path: string;
  thumb_path: string;
  orden: number;
  created_at: string;
  updated_at: string;
};

type MuroFotoInsert = {
  id?: string;
  muro_id: string;
  path: string;
  thumb_path: string;
  orden: number;
  created_at?: string;
  updated_at?: string;
};

type MuroFotoUpdate = {
  muro_id?: string;
  path?: string;
  thumb_path?: string;
  orden?: number;
  updated_at?: string;
};

export type BoulderRow = {
  id: string;
  muro_foto_id: string;
  nombre: string;
  grado: string;
  activo: boolean;
  visible: boolean;
  fecha_vencimiento: string | null;
  created_at: string;
  updated_at: string;
};

type BoulderInsert = {
  id?: string;
  muro_foto_id: string;
  nombre: string;
  grado: string;
  activo?: boolean;
  visible?: boolean;
  fecha_vencimiento?: string | null;
  created_at?: string;
  updated_at?: string;
};

type BoulderUpdate = {
  muro_foto_id?: string;
  nombre?: string;
  grado?: string;
  activo?: boolean;
  visible?: boolean;
  fecha_vencimiento?: string | null;
  updated_at?: string;
};

export type BoulderMarcadorRow = {
  id: string;
  boulder_id: string;
  tipo: TipoMarcador;
  x: number;
  y: number;
  rx: number;
  ry: number;
  created_at: string;
  updated_at: string;
};

type BoulderMarcadorInsert = {
  id?: string;
  boulder_id: string;
  tipo: TipoMarcador;
  x: number;
  y: number;
  rx: number;
  ry: number;
  created_at?: string;
  updated_at?: string;
};

type BoulderMarcadorUpdate = {
  boulder_id?: string;
  tipo?: TipoMarcador;
  x?: number;
  y?: number;
  rx?: number;
  ry?: number;
  updated_at?: string;
};

export type MedicionTipoRow = {
  codigo: string;
  nombre: string;
  formato: FormatoMedicion;
  unidad: string | null;
  min_valor: number | null;
  max_valor: number | null;
  permite_mano: boolean;
  permite_borde: boolean;
  permite_peso_corporal: boolean;
  criterio_resumen: CriterioResumenMedicion;
  calcula_fuerza_relativa: boolean;
  orden: number;
  activo: boolean;
  created_at: string;
  updated_at: string;
};

type MedicionTipoInsert = {
  codigo: string;
  nombre: string;
  formato: FormatoMedicion;
  unidad?: string | null;
  min_valor?: number | null;
  max_valor?: number | null;
  permite_mano?: boolean;
  permite_borde?: boolean;
  permite_peso_corporal?: boolean;
  criterio_resumen?: CriterioResumenMedicion;
  calcula_fuerza_relativa?: boolean;
  orden?: number;
  activo?: boolean;
  created_at?: string;
  updated_at?: string;
};

type MedicionTipoUpdate = {
  nombre?: string;
  formato?: FormatoMedicion;
  unidad?: string | null;
  min_valor?: number | null;
  max_valor?: number | null;
  permite_mano?: boolean;
  permite_borde?: boolean;
  permite_peso_corporal?: boolean;
  criterio_resumen?: CriterioResumenMedicion;
  calcula_fuerza_relativa?: boolean;
  orden?: number;
  activo?: boolean;
  updated_at?: string;
};

export type MedicionRow = {
  id: string;
  alumno_id: string;
  fecha: string;
  tipo: string;
  valor_numerico: number | null;
  valor_grado: string | null;
  valor_texto: string | null;
  unidad: string | null;
  mano: ManoMedicion | null;
  borde_mm: number | null;
  peso_corporal_kg: number | null;
  nota: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

type MedicionInsert = {
  id?: string;
  alumno_id: string;
  fecha?: string;
  tipo: string;
  valor_numerico?: number | null;
  valor_grado?: string | null;
  valor_texto?: string | null;
  unidad?: string | null;
  mano?: ManoMedicion | null;
  borde_mm?: number | null;
  peso_corporal_kg?: number | null;
  nota?: string | null;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
};

type MedicionUpdate = {
  fecha?: string;
  tipo?: string;
  valor_numerico?: number | null;
  valor_grado?: string | null;
  valor_texto?: string | null;
  unidad?: string | null;
  mano?: ManoMedicion | null;
  borde_mm?: number | null;
  peso_corporal_kg?: number | null;
  nota?: string | null;
  updated_at?: string;
};

export type AlumnoEstadoRow = {
  id: string;
  usuario_id: string;
  nombre: string;
  apellido: string;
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
  asistio_hoy: boolean;
  asistencias_periodo: number;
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
      rutina_grupo: {
        Row: RutinaGrupoRow;
        Insert: RutinaGrupoInsert;
        Update: RutinaGrupoUpdate;
        Relationships: [];
      };
      rutina_ejercicio: {
        Row: RutinaEjercicioRow;
        Insert: RutinaEjercicioInsert;
        Update: RutinaEjercicioUpdate;
        Relationships: [];
      };
      muro: {
        Row: MuroRow;
        Insert: MuroInsert;
        Update: MuroUpdate;
        Relationships: [];
      };
      muro_foto: {
        Row: MuroFotoRow;
        Insert: MuroFotoInsert;
        Update: MuroFotoUpdate;
        Relationships: [];
      };
      boulder: {
        Row: BoulderRow;
        Insert: BoulderInsert;
        Update: BoulderUpdate;
        Relationships: [];
      };
      boulder_marcador: {
        Row: BoulderMarcadorRow;
        Insert: BoulderMarcadorInsert;
        Update: BoulderMarcadorUpdate;
        Relationships: [];
      };
      medicion_tipo: {
        Row: MedicionTipoRow;
        Insert: MedicionTipoInsert;
        Update: MedicionTipoUpdate;
        Relationships: [];
      };
      medicion: {
        Row: MedicionRow;
        Insert: MedicionInsert;
        Update: MedicionUpdate;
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
      registrar_mi_asistencia: {
        Args: { p_rutina_id: string | null };
        Returns: AsistenciaRow;
      };
      actualizar_alumno: {
        Args: {
          p_alumno_id: string;
          p_nombre: string;
          p_apellido: string;
          p_plan: string;
          p_clases_por_periodo: number;
          p_fecha_alta: string;
        };
        Returns: AlumnoRow;
      };
      guardar_rutina: {
        Args: {
          p_rutina_id: string | null;
          p_alumno_id: string;
          p_nombre: string;
          p_grupos: Json;
        };
        Returns: RutinaRow;
      };
      duplicar_rutina: {
        Args: {
          p_rutina_id: string;
          p_alumno_id: string;
        };
        Returns: RutinaRow;
      };
      asignar_rutina: {
        Args: {
          p_rutina_id: string;
          p_alumno_id: string;
        };
        Returns: RutinaRow;
      };
      guardar_boulder: {
        Args: {
          p_boulder_id: string | null;
          p_muro_foto_id: string;
          p_nombre: string;
          p_grado: string;
          p_marcadores: Json;
          p_fecha_vencimiento: string | null;
        };
        Returns: BoulderRow;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

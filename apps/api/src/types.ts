import type {
  CategoriaEjercicio,
  CriterioResumenMedicion,
  EstadoPago,
  FormatoMedicion,
  Grado,
  ManoMedicion,
  MedidaEjercicio,
  Rol,
  TipoMarcador,
} from '@pale/shared';
import type { UserClient } from './lib/supabase';

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_ANON_KEY: string;
  /** Orígenes permitidos: URLs exactas o patrones `https://*.dominio`. */
  CORS_ORIGIN: string[];
  /** Origin del frontend, para armar los links de invitación y recuperación. */
  FRONTEND_URL: string;
  /**
   * Binding de rate limiting de Cloudflare. En tests y en `parseEnv` puede no
   * estar; en producción `wrangler.toml` lo define.
   */
  AUTH_RATE_LIMITER?: RateLimit;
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

export interface UsuarioDto {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  createdAt: string;
  updatedAt: string;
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

export interface CrearAlumnoResponse {
  alumno: AlumnoDto;
  /** Link de invitación para que el alumno defina su contraseña. */
  linkInvitacion: string;
}

export interface RegenerarInvitacionResponse {
  /** Link de invitación nuevo; invalida cualquier link anterior. */
  linkInvitacion: string;
}

export interface AsistenciaDto {
  id: string;
  alumnoId: string;
  fecha: string;
  anuladaEn?: string;
  anuladaPor?: string;
  motivoAnulacion?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AlumnoEstadoDto {
  id: string;
  usuarioId: string;
  nombre: string;
  apellido: string;
  email: string;
  plan: string;
  clasesPorPeriodo: number;
  fechaAlta: string;
  activo: boolean;
  clasesRestantes: number;
  periodoVigente: string;
  estadoPeriodoVigente: EstadoPago | null;
  alDia: boolean;
  asistioHoy: boolean;
  asistenciasPeriodo: number;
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

export interface EjercicioDto {
  id: string;
  nombre: string;
  categoria: CategoriaEjercicio;
  medida: MedidaEjercicio;
  esBase: boolean;
  activo: boolean;
  rutinasCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RutinaDto {
  id: string;
  alumnoId: string;
  nombre: string;
  activa: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RutinaResumenDto extends RutinaDto {
  ejerciciosCount: number;
}

export interface RutinaGrupoDto {
  id: string;
  rutinaId: string;
  titulo: string;
  nota?: string;
  orden: number;
  createdAt: string;
  updatedAt: string;
}

export interface RutinaEjercicioDto {
  id: string;
  rutinaId: string;
  grupoId: string;
  ejercicioId: string | null;
  nombreLibre?: string;
  ejercicioNombre: string;
  orden: number;
  series: number;
  repeticiones?: number;
  duracion?: string;
  descanso?: string;
  notas?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RutinaDetalleDto {
  rutina: RutinaDto;
  grupos: RutinaGrupoDto[];
  ejercicios: RutinaEjercicioDto[];
}

export interface RutinaConAlumnoDto extends RutinaDto {
  alumnoNombre: string;
  alumnoEmail: string;
}

export interface AlumnoOpcionDto {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
}

export interface MuroDto {
  id: string;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MuroResumenDto extends MuroDto {
  thumbPath?: string;
  totalBoulders: number;
}

export interface MuroFotoDto {
  id: string;
  muroId: string;
  path: string;
  thumbPath: string;
  orden: number;
  createdAt: string;
  updatedAt: string;
}

export interface MuroFotoGaleriaDto extends MuroFotoDto {
  muroNombre: string;
}

export interface MarcadorDto {
  id: string;
  boulderId: string;
  tipo: TipoMarcador;
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface BoulderDto {
  id: string;
  muroFotoId: string;
  nombre: string;
  grado: Grado;
  activo: boolean;
  visible: boolean;
  fechaVencimiento?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BoulderConMarcadoresDto extends BoulderDto {
  marcadores: MarcadorDto[];
}

export interface BoulderListadoDto extends BoulderConMarcadoresDto {
  muroId: string;
  muroNombre: string;
  fotoOrden: number;
  path: string;
  thumbPath: string;
}

export interface TipoMedicionDto {
  codigo: string;
  nombre: string;
  formato: FormatoMedicion;
  unidad?: string;
  minValor?: number;
  maxValor?: number;
  permiteMano: boolean;
  permiteBorde: boolean;
  permitePesoCorporal: boolean;
  criterioResumen: CriterioResumenMedicion;
  calculaFuerzaRelativa: boolean;
  orden: number;
  activo: boolean;
}

export interface MedicionDto {
  id: string;
  alumnoId: string;
  fecha: string;
  tipo: string;
  valorNumerico?: number;
  valorGrado?: string;
  valorTexto?: string;
  unidad?: string;
  mano?: ManoMedicion;
  bordeMm?: number;
  pesoCorporalKg?: number;
  nota?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FichaMedicionesDto {
  tipos: TipoMedicionDto[];
  mediciones: MedicionDto[];
}

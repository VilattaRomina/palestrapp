import type {
  CategoriaEjercicio,
  Grado,
  MedidaEjercicio,
  Rol,
  TipoMarcador,
} from '@pale/shared';

type IsoDate = string;

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface AccesoUsuario {
  usuario: Usuario | null;
  alumnoActivo: boolean | null;
}

export interface Alumno {
  id: string;
  usuarioId: string;
  plan: string;
  clasesPorPeriodo: number;
  fechaAlta: IsoDate;
  activo: boolean;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface AlumnoEstado {
  id: string;
  usuarioId: string;
  nombre: string;
  email: string;
  plan: string;
  clasesPorPeriodo: number;
  fechaAlta: IsoDate;
  activo: boolean;
  clasesRestantes: number;
  periodoVigente: string;
  estadoPeriodoVigente: EstadoPago | null;
  alDia: boolean;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface CrearAlumnoInput {
  nombre: string;
  email: string;
  plan: string;
  clasesPorPeriodo: number;
  fechaAlta: IsoDate;
}

export interface AlumnoInvitacion {
  alumno: Alumno;
  /** Link de invitación para que el alumno defina su contraseña. */
  linkInvitacion: string;
}

export interface ActualizarAlumnoInput {
  plan: string;
  clasesPorPeriodo: number;
  fechaAlta: IsoDate;
}

export type EstadoPago = 'pagado' | 'pendiente';

export interface Pago {
  id: string;
  alumnoId: string;
  periodo: string;
  monto: number;
  fecha: IsoDate;
  estado: EstadoPago;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface RegistrarPagoInput {
  alumnoId: string;
  periodo: string;
  monto: number;
  fecha: IsoDate;
  estado?: EstadoPago;
}

export interface ActualizarPagoInput {
  periodo: string;
  monto: number;
  fecha: IsoDate;
  estado: EstadoPago;
}

export interface Asistencia {
  id: string;
  alumnoId: string;
  fecha: IsoDate;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface RegistrarAsistenciaInput {
  alumnoId: string;
  fecha: IsoDate;
}

export interface Ejercicio {
  id: string;
  nombre: string;
  activo: boolean;
  esBase: boolean;
  categoria: CategoriaEjercicio;
  medida: MedidaEjercicio;
  imagenUrl?: string | undefined;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface CrearEjercicioInput {
  nombre: string;
  categoria?: CategoriaEjercicio | undefined;
  medida?: MedidaEjercicio | undefined;
  imagenUrl?: string | undefined;
}

export interface ActualizarEjercicioInput {
  nombre: string;
  categoria?: CategoriaEjercicio | undefined;
  medida?: MedidaEjercicio | undefined;
  imagenUrl?: string | null | undefined;
}

export interface RutinaEjercicio {
  id: string;
  rutinaId: string;
  ejercicioId: string;
  ejercicioNombre: string;
  ejercicioActivo: boolean;
  ejercicioImagenUrl?: string | undefined;
  orden: number;
  series: number;
  repeticiones?: number | undefined;
  duracionSegundos?: number | undefined;
  descansoSegundos?: number | undefined;
  notas?: string | undefined;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface RutinaEjercicioInput {
  ejercicioId: string;
  series: number;
  repeticiones?: number | undefined;
  duracionSegundos?: number | undefined;
  descansoSegundos?: number | undefined;
  notas?: string | undefined;
}

export interface Rutina {
  id: string;
  alumnoId: string;
  nombre: string;
  activa: boolean;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface RutinaConAlumno extends Rutina {
  alumnoNombre: string;
}

export interface RutinaDetalle {
  rutina: Rutina;
  ejercicios: RutinaEjercicio[];
}

export interface GuardarRutinaInput {
  id?: string;
  alumnoId: string;
  nombre: string;
  ejercicios: RutinaEjercicioInput[];
}

export interface AlumnoOpcion {
  id: string;
  nombre: string;
}

export interface Muro {
  id: string;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface MuroResumen extends Muro {
  thumbUrl?: string;
  totalBoulders: number;
}

export interface CrearMuroInput {
  nombre: string;
  descripcion?: string | undefined;
}

export interface GuardarMuroInput extends CrearMuroInput {
  id?: string | undefined;
}

export interface MuroFoto {
  id: string;
  muroId: string;
  path: string;
  thumbPath: string;
  orden: number;
  url: string;
  thumbUrl: string;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface MuroFotoGaleria extends MuroFoto {
  muroNombre: string;
}

export interface Boulder {
  id: string;
  muroFotoId: string;
  nombre: string;
  grado: Grado;
  activo: boolean;
  visible: boolean;
  fechaVencimiento?: string | undefined;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface BoulderConMarcadores extends Boulder {
  marcadores: Marcador[];
}

export interface BoulderListado extends BoulderConMarcadores {
  muroId: string;
  muroNombre: string;
  fotoOrden: number;
  url: string;
  thumbUrl: string;
}

export interface GuardarBoulderInput {
  id?: string | undefined;
  muroFotoId: string;
  nombre: string;
  grado: Grado;
  fechaVencimiento?: string | null | undefined;
  marcadores: MarcadorInput[];
}

export type { TipoMarcador };

export interface Marcador {
  id: string;
  boulderId: string;
  tipo: TipoMarcador;
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface MarcadorInput {
  tipo: TipoMarcador;
  x: number;
  y: number;
  rx: number;
  ry: number;
}

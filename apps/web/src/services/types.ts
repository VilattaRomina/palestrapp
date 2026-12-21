import type {
  CategoriaEjercicio,
  CriterioResumenMedicion,
  FormatoMedicion,
  Grado,
  ManoMedicion,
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
  apellido: string;
  email: string;
  plan: string;
  clasesPorPeriodo: number;
  fechaAlta: IsoDate;
  activo: boolean;
  clasesRestantes: number;
  periodoVigente: string;
  estadoPeriodoVigente: EstadoPago | null;
  alDia: boolean;
  asistioHoy: boolean;
  asistenciasPeriodo: number;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface CrearAlumnoInput {
  nombre: string;
  apellido: string;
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

export interface RegenerarInvitacion {
  /** Link nuevo para que el alumno cree o restablezca su contraseña. */
  linkInvitacion: string;
}

export interface ActualizarAlumnoInput {
  nombre: string;
  apellido: string;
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
  anuladaEn?: IsoDate | undefined;
  anuladaPor?: string | undefined;
  motivoAnulacion?: string | undefined;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface RegistrarMiAsistenciaInput {
  rutinaId?: string | undefined;
}

export interface AnularAsistenciaInput {
  motivo?: string | undefined;
}

export interface Ejercicio {
  id: string;
  nombre: string;
  categoria: CategoriaEjercicio;
  medida: MedidaEjercicio;
  esBase: boolean;
  activo: boolean;
  rutinasCount: number;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface CrearEjercicioInput {
  nombre: string;
  categoria: CategoriaEjercicio;
  medida: MedidaEjercicio;
}

export type ActualizarEjercicioInput = CrearEjercicioInput;

export interface RutinaGrupo {
  id: string;
  rutinaId: string;
  titulo: string;
  nota?: string | undefined;
  orden: number;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface RutinaEjercicio {
  id: string;
  rutinaId: string;
  grupoId: string;
  ejercicioId: string | null;
  nombreLibre?: string | undefined;
  ejercicioNombre: string;
  orden: number;
  series: number;
  repeticiones?: number | undefined;
  duracion?: string | undefined;
  descanso?: string | undefined;
  notas?: string | undefined;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface RutinaEjercicioInput {
  ejercicioId?: string | undefined;
  nombreLibre?: string | undefined;
  guardarEnBiblioteca?: boolean | undefined;
  categoria?: CategoriaEjercicio | undefined;
  medida?: MedidaEjercicio | undefined;
  series: number;
  repeticiones?: number | undefined;
  duracion?: string | undefined;
  descanso?: string | undefined;
  notas?: string | undefined;
}

export interface RutinaGrupoInput {
  titulo: string;
  nota?: string | undefined;
  ejercicios: RutinaEjercicioInput[];
}

export interface Rutina {
  id: string;
  alumnoId: string;
  nombre: string;
  activa: boolean;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface RutinaResumen extends Rutina {
  ejerciciosCount: number;
}

export interface RutinaConAlumno extends Rutina {
  alumnoNombre: string;
  alumnoEmail: string;
}

export interface RutinaDetalle {
  rutina: Rutina;
  grupos: RutinaGrupo[];
  ejercicios: RutinaEjercicio[];
}

export interface GuardarRutinaInput {
  id?: string;
  alumnoId: string;
  nombre: string;
  grupos: RutinaGrupoInput[];
}

export interface AlumnoOpcion {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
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

export interface TipoMedicion {
  codigo: string;
  nombre: string;
  formato: FormatoMedicion;
  unidad?: string | undefined;
  minValor?: number | undefined;
  maxValor?: number | undefined;
  permiteMano: boolean;
  permiteBorde: boolean;
  permitePesoCorporal: boolean;
  criterioResumen: CriterioResumenMedicion;
  calculaFuerzaRelativa: boolean;
  orden: number;
  activo: boolean;
}

export interface Medicion {
  id: string;
  alumnoId: string;
  fecha: IsoDate;
  tipo: string;
  valorNumerico?: number | undefined;
  valorGrado?: string | undefined;
  valorTexto?: string | undefined;
  unidad?: string | undefined;
  mano?: ManoMedicion | undefined;
  bordeMm?: number | undefined;
  pesoCorporalKg?: number | undefined;
  nota?: string | undefined;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface FichaMediciones {
  tipos: TipoMedicion[];
  mediciones: Medicion[];
}

export interface CrearMedicionInput {
  alumnoId: string;
  fecha: IsoDate;
  tipo: string;
  valorNumerico?: number | undefined;
  valorGrado?: string | undefined;
  valorTexto?: string | undefined;
  mano?: ManoMedicion | undefined;
  bordeMm?: number | undefined;
  pesoCorporalKg?: number | undefined;
  nota?: string | undefined;
}

export type ActualizarMedicionInput = Omit<CrearMedicionInput, 'alumnoId'>;

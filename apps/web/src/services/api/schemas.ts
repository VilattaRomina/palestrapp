import {
  CATEGORIAS_EJERCICIO,
  CRITERIOS_RESUMEN_MEDICION,
  FORMATOS_MEDICION,
  GRADOS,
  MANOS_MEDICION,
  MEDIDAS_EJERCICIO,
} from '@pale/shared';
import { z } from 'zod';

export const usuarioSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  email: z.email(),
  rol: z.enum(['profe', 'alumno']),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const setupSchema = z.object({
  hayProfe: z.boolean(),
});

export const alumnoSchema = z.object({
  id: z.uuid(),
  usuarioId: z.uuid(),
  plan: z.string(),
  clasesPorPeriodo: z.number().int(),
  fechaAlta: z.iso.date(),
  activo: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const crearAlumnoResponseSchema = z.object({
  alumno: alumnoSchema,
  linkInvitacion: z.string().min(1),
});

export const regenerarInvitacionResponseSchema = z.object({
  linkInvitacion: z.string().min(1),
});

export const asistenciaSchema = z.object({
  id: z.uuid(),
  alumnoId: z.uuid(),
  fecha: z.iso.date(),
  anuladaEn: z.iso.datetime({ offset: true }).optional(),
  anuladaPor: z.uuid().optional(),
  motivoAnulacion: z.string().optional(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const alumnoEstadoSchema = alumnoSchema.extend({
  nombre: z.string(),
  apellido: z.string(),
  email: z.email(),
  clasesRestantes: z.number().int(),
  periodoVigente: z.string(),
  estadoPeriodoVigente: z.enum(['pagado', 'pendiente']).nullable(),
  alDia: z.boolean(),
  asistioHoy: z.boolean(),
  asistenciasPeriodo: z.number().int(),
});

export const pagoSchema = z.object({
  id: z.uuid(),
  alumnoId: z.uuid(),
  periodo: z.string(),
  monto: z.number(),
  fecha: z.iso.date(),
  estado: z.enum(['pagado', 'pendiente']),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const alumnosEstadoSchema = z.array(alumnoEstadoSchema);
export const pagosSchema = z.array(pagoSchema);
export const asistenciasSchema = z.array(asistenciaSchema);

export const ejercicioSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  categoria: z.enum(CATEGORIAS_EJERCICIO),
  medida: z.enum(MEDIDAS_EJERCICIO),
  esBase: z.boolean(),
  activo: z.boolean(),
  rutinasCount: z.number().int(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const rutinaSchema = z.object({
  id: z.uuid(),
  alumnoId: z.uuid(),
  nombre: z.string(),
  activa: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const rutinaResumenSchema = rutinaSchema.extend({
  ejerciciosCount: z.number().int(),
});

export const rutinaGrupoSchema = z.object({
  id: z.uuid(),
  rutinaId: z.uuid(),
  titulo: z.string(),
  nota: z.string().optional(),
  orden: z.number().int(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const rutinaEjercicioSchema = z.object({
  id: z.uuid(),
  rutinaId: z.uuid(),
  grupoId: z.uuid(),
  ejercicioId: z.uuid().nullable(),
  nombreLibre: z.string().optional(),
  ejercicioNombre: z.string(),
  orden: z.number().int(),
  series: z.number().int(),
  repeticiones: z.number().int().optional(),
  duracion: z.string().optional(),
  descanso: z.string().optional(),
  notas: z.string().optional(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const rutinaDetalleSchema = z.object({
  rutina: rutinaSchema,
  grupos: z.array(rutinaGrupoSchema),
  ejercicios: z.array(rutinaEjercicioSchema),
});

export const rutinaConAlumnoSchema = rutinaSchema.extend({
  alumnoNombre: z.string(),
  alumnoEmail: z.string(),
});

export const alumnoOpcionSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  apellido: z.string(),
  email: z.email(),
});

export const ejerciciosSchema = z.array(ejercicioSchema);
export const rutinasSchema = z.array(rutinaSchema);
export const rutinasResumenSchema = z.array(rutinaResumenSchema);
export const rutinasConAlumnoSchema = z.array(rutinaConAlumnoSchema);
export const rutinasEjerciciosSchema = z.array(rutinaEjercicioSchema);
export const alumnosOpcionSchema = z.array(alumnoOpcionSchema);

export const muroSchema = z.object({
  id: z.uuid(),
  nombre: z.string(),
  descripcion: z.string().optional(),
  activo: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const muroResumenSchema = muroSchema.extend({
  thumbPath: z.string().optional(),
  totalBoulders: z.number().int(),
});

export const muroFotoSchema = z.object({
  id: z.uuid(),
  muroId: z.uuid(),
  path: z.string(),
  thumbPath: z.string(),
  orden: z.number().int(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const muroFotoGaleriaSchema = muroFotoSchema.extend({
  muroNombre: z.string(),
});

export const marcadorSchema = z.object({
  id: z.uuid(),
  boulderId: z.uuid(),
  tipo: z.enum(['salida', 'mano', 'pie', 'final']),
  x: z.number(),
  y: z.number(),
  rx: z.number(),
  ry: z.number(),
});

export const boulderSchema = z.object({
  id: z.uuid(),
  muroFotoId: z.uuid(),
  nombre: z.string(),
  grado: z.enum(GRADOS),
  activo: z.boolean(),
  visible: z.boolean(),
  fechaVencimiento: z.iso.date().optional(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const boulderConMarcadoresSchema = boulderSchema.extend({
  marcadores: z.array(marcadorSchema),
});

export const boulderListadoSchema = boulderConMarcadoresSchema.extend({
  muroId: z.uuid(),
  muroNombre: z.string(),
  fotoOrden: z.number().int(),
  path: z.string(),
  thumbPath: z.string(),
});

export const murosSchema = z.array(muroSchema);
export const murosResumenSchema = z.array(muroResumenSchema);
export const muroFotosSchema = z.array(muroFotoSchema);
export const muroFotosGaleriaSchema = z.array(muroFotoGaleriaSchema);
export const bouldersSchema = z.array(boulderSchema);
export const bouldersConMarcadoresSchema = z.array(boulderConMarcadoresSchema);
export const bouldersListadoSchema = z.array(boulderListadoSchema);

export const tipoMedicionSchema = z.object({
  codigo: z.string(),
  nombre: z.string(),
  formato: z.enum(FORMATOS_MEDICION),
  unidad: z.string().optional(),
  minValor: z.number().optional(),
  maxValor: z.number().optional(),
  permiteMano: z.boolean(),
  permiteBorde: z.boolean(),
  permitePesoCorporal: z.boolean(),
  criterioResumen: z.enum(CRITERIOS_RESUMEN_MEDICION),
  calculaFuerzaRelativa: z.boolean(),
  orden: z.number().int(),
  activo: z.boolean(),
});

export const medicionSchema = z.object({
  id: z.uuid(),
  alumnoId: z.uuid(),
  fecha: z.iso.date(),
  tipo: z.string(),
  valorNumerico: z.number().optional(),
  valorGrado: z.string().optional(),
  valorTexto: z.string().optional(),
  unidad: z.string().optional(),
  mano: z.enum(MANOS_MEDICION).optional(),
  bordeMm: z.number().int().optional(),
  pesoCorporalKg: z.number().optional(),
  nota: z.string().optional(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const fichaMedicionesSchema = z.object({
  tipos: z.array(tipoMedicionSchema),
  mediciones: z.array(medicionSchema),
});

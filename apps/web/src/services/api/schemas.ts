import { z } from 'zod';

export const alumnoSchema = z.object({
  id: z.uuid(),
  usuarioId: z.uuid(),
  plan: z.string(),
  clasesPorPeriodo: z.number().int(),
  fechaAlta: z.iso.date(),
  activo: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const asistenciaSchema = z.object({
  id: z.uuid(),
  alumnoId: z.uuid(),
  fecha: z.iso.date(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const alumnoEstadoSchema = alumnoSchema.extend({
  nombre: z.string(),
  email: z.email(),
  clasesRestantes: z.number().int(),
  periodoVigente: z.string(),
  estadoPeriodoVigente: z.enum(['pagado', 'pendiente']).nullable(),
  alDia: z.boolean(),
});

export const pagoSchema = z.object({
  id: z.uuid(),
  alumnoId: z.uuid(),
  periodo: z.string(),
  monto: z.number(),
  fecha: z.iso.date(),
  estado: z.enum(['pagado', 'pendiente']),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const alumnosEstadoSchema = z.array(alumnoEstadoSchema);
export const pagosSchema = z.array(pagoSchema);
export const asistenciasSchema = z.array(asistenciaSchema);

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

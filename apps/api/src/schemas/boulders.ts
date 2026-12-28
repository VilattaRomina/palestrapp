import { GRADOS } from '@pale/shared';
import { z } from 'zod';

export const gradoSchema = z.enum(GRADOS);

export const tipoMarcadorSchema = z.enum(['salida', 'mano', 'pie', 'top']);

export const marcadorInputSchema = z.object({
  tipo: tipoMarcadorSchema,
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  rx: z.number().gt(0).lte(0.5),
  ry: z.number().gt(0).lte(0.5),
  secuencia: z.number().int().positive().max(32767).optional(),
});

export const guardarBoulderSchema = z.object({
  muroFotoId: z.uuid(),
  nombre: z.string().trim().min(1).max(80),
  grado: gradoSchema,
  fechaVencimiento: z.iso.date().nullable().optional(),
  marcadores: z.array(marcadorInputSchema).max(50),
});

export type GuardarBoulderRequest = z.infer<typeof guardarBoulderSchema>;

export const visibilidadBoulderSchema = z.object({
  visible: z.boolean(),
});

export type VisibilidadBoulderRequest = z.infer<typeof visibilidadBoulderSchema>;

export const bouldersQuerySchema = z.object({
  muroFotoId: z.uuid(),
});

export type BouldersQuery = z.infer<typeof bouldersQuerySchema>;

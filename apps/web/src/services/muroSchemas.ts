import { GRADOS } from '@pale/shared';
import { z } from 'zod';

export const muroSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(80),
  descripcion: z.string().trim().max(500).optional(),
});

export const crearMuroSchema = muroSchema;
export const actualizarMuroSchema = muroSchema;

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
  id: z.uuid().optional(),
  muroFotoId: z.uuid(),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(80),
  grado: gradoSchema,
  fechaVencimiento: z.iso.date().nullable().optional(),
  marcadores: z.array(marcadorInputSchema).max(50, 'Máximo 50 marcadores por boulder'),
});

export const visibilidadBoulderSchema = z.object({
  visible: z.boolean(),
});

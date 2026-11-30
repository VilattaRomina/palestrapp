import { z } from 'zod';

export const muroInputSchema = z.object({
  nombre: z.string().trim().min(1).max(80),
  descripcion: z.string().trim().max(500).optional(),
});

export type MuroInput = z.infer<typeof muroInputSchema>;

export const crearMuroSchema = muroInputSchema;
export const actualizarMuroSchema = muroInputSchema;

export const crearFotoSchema = z.object({
  path: z.string().trim().min(1).max(300),
  thumbPath: z.string().trim().min(1).max(300),
});

export type CrearFotoRequest = z.infer<typeof crearFotoSchema>;

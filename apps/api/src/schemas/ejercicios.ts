import { z } from 'zod';

export const crearEjercicioSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
});

export type CrearEjercicioRequest = z.infer<typeof crearEjercicioSchema>;

export const actualizarEjercicioSchema = crearEjercicioSchema;

export type ActualizarEjercicioRequest = z.infer<typeof actualizarEjercicioSchema>;

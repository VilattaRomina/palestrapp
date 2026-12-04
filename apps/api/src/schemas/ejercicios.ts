import { CATEGORIAS_EJERCICIO, MEDIDAS_EJERCICIO } from '@pale/shared';
import { z } from 'zod';

const categoriaSchema = z.enum(CATEGORIAS_EJERCICIO);
const medidaSchema = z.enum(MEDIDAS_EJERCICIO);

export const crearEjercicioSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
  categoria: categoriaSchema.default('escalada'),
  medida: medidaSchema.default('repeticiones'),
  imagenUrl: z.url().optional(),
});

export type CrearEjercicioRequest = z.infer<typeof crearEjercicioSchema>;

export const actualizarEjercicioSchema = z.object({
  nombre: z.string().trim().min(1).max(120),
  categoria: categoriaSchema.optional(),
  medida: medidaSchema.optional(),
  imagenUrl: z.url().nullable().optional(),
});

export type ActualizarEjercicioRequest = z.infer<typeof actualizarEjercicioSchema>;

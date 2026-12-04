import { z } from 'zod';

export const referenciaEjercicioSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  force: z.string().nullish(),
  level: z.string().nullish(),
  mechanic: z.string().nullish(),
  equipment: z.string().nullish(),
  primaryMuscles: z.array(z.string()),
  secondaryMuscles: z.array(z.string()),
  instructions: z.array(z.string()),
  category: z.string().min(1),
  images: z.array(z.string()),
});

export type ReferenciaEjercicio = z.infer<typeof referenciaEjercicioSchema>;

const referenciasSchema = z.array(referenciaEjercicioSchema);

const RUTA_DATASET = `${import.meta.env.BASE_URL}referencia/free-exercise-db.json`;
const BASE_IMAGENES =
  'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/';

export async function getReferenciaEjercicios(): Promise<ReferenciaEjercicio[]> {
  const respuesta = await fetch(RUTA_DATASET);

  if (!respuesta.ok) {
    throw new Error('No se pudo cargar la referencia de ejercicios');
  }

  const datos: unknown = await respuesta.json();

  return referenciasSchema.parse(datos);
}

export function imagenReferencia(imagen: string): string {
  return `${BASE_IMAGENES}${imagen}`;
}

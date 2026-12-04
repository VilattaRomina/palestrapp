import { CATEGORIAS_EJERCICIO, MEDIDAS_EJERCICIO } from '@pale/shared';
import { z } from 'zod';

const categoriaSchema = z.enum(CATEGORIAS_EJERCICIO);
const medidaSchema = z.enum(MEDIDAS_EJERCICIO);

export const crearEjercicioSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  categoria: categoriaSchema.optional(),
  medida: medidaSchema.optional(),
  imagenUrl: z.url().optional(),
});

export const actualizarEjercicioSchema = crearEjercicioSchema.extend({
  imagenUrl: z.url().nullable().optional(),
});

export const rutinaEjercicioInputSchema = z
  .object({
    ejercicioId: z.uuid(),
    series: z.number().int().positive('Las series deben ser mayores a 0'),
    repeticiones: z.number().int().positive('Las repeticiones deben ser mayores a 0').optional(),
    duracionSegundos: z
      .number()
      .int()
      .positive('La duración debe ser mayor a 0')
      .optional(),
    descansoSegundos: z.number().int().min(0).optional(),
    notas: z.string().trim().max(500).optional(),
  })
  .refine(
    (item) =>
      (item.repeticiones !== undefined) !== (item.duracionSegundos !== undefined),
    {
      message: 'Indicá repeticiones o duración, pero no ambas',
      path: ['repeticiones'],
    },
  );

export const guardarRutinaSchema = z.object({
  id: z.uuid().optional(),
  alumnoId: z.uuid(),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  ejercicios: z
    .array(rutinaEjercicioInputSchema)
    .min(1, 'Agregá al menos un ejercicio'),
});

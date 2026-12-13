import { CATEGORIAS_EJERCICIO, ETIQUETAS_RUTINA, MEDIDAS_EJERCICIO } from '@pale/shared';
import { z } from 'zod';

const categoriaSchema = z.enum(CATEGORIAS_EJERCICIO);
const medidaSchema = z.enum(MEDIDAS_EJERCICIO);
const etiquetaSchema = z.enum(ETIQUETAS_RUTINA);

export const crearEjercicioSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  categoria: categoriaSchema,
  medida: medidaSchema,
});

export const actualizarEjercicioSchema = crearEjercicioSchema;

export const rutinaEjercicioInputSchema = z
  .object({
    ejercicioId: z.uuid().optional(),
    nombreLibre: z.string().trim().min(1).max(80).optional(),
    guardarEnBiblioteca: z.boolean().optional(),
    categoria: categoriaSchema.optional(),
    medida: medidaSchema.optional(),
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
    (item) => (item.ejercicioId !== undefined) !== (item.nombreLibre !== undefined),
    {
      message: 'Indicá un ejercicio del catálogo o un nombre libre, pero no ambos',
      path: ['ejercicioId'],
    },
  )
  .refine(
    (item) =>
      !item.guardarEnBiblioteca ||
      item.ejercicioId !== undefined ||
      (item.categoria !== undefined && item.medida !== undefined),
    {
      message: 'Elegí categoría y medida para guardar el ejercicio libre',
      path: ['categoria'],
    },
  )
  .refine(
    (item) =>
      (item.repeticiones !== undefined) !== (item.duracionSegundos !== undefined),
    {
      message: 'Indicá repeticiones o duración, pero no ambas',
      path: ['repeticiones'],
    },
  );

export const rutinaGrupoInputSchema = z.object({
  titulo: z.string().trim().min(1, 'El título del grupo es obligatorio').max(120),
  nota: z.string().trim().max(500).optional(),
  ejercicios: z.array(rutinaEjercicioInputSchema),
});

export const guardarRutinaSchema = z
  .object({
    id: z.uuid().optional(),
    alumnoId: z.uuid(),
    nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
    etiqueta: etiquetaSchema.nullable().optional(),
    grupos: z.array(rutinaGrupoInputSchema).min(1, 'Agregá al menos un grupo'),
  })
  .refine(({ grupos }) => grupos.some((grupo) => grupo.ejercicios.length > 0), {
    message: 'Agregá al menos un ejercicio',
    path: ['grupos'],
  });

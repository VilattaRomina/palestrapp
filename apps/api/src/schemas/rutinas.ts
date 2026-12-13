import { CATEGORIAS_EJERCICIO, ETIQUETAS_RUTINA, MEDIDAS_EJERCICIO } from '@pale/shared';
import { z } from 'zod';

export const rutinaEjercicioInputSchema = z
  .object({
    ejercicioId: z.uuid().optional(),
    nombreLibre: z.string().trim().min(1).max(80).optional(),
    guardarEnBiblioteca: z.boolean().optional(),
    categoria: z.enum(CATEGORIAS_EJERCICIO).optional(),
    medida: z.enum(MEDIDAS_EJERCICIO).optional(),
    series: z.number().int().positive(),
    repeticiones: z.number().int().positive().optional(),
    duracionSegundos: z.number().int().positive().optional(),
    descansoSegundos: z.number().int().min(0).optional(),
    notas: z.string().trim().max(500).optional(),
  })
  .refine(
    (item) => (item.ejercicioId !== undefined) !== (item.nombreLibre !== undefined),
    { message: 'Indicá un ejercicio del catálogo o un nombre libre, pero no ambos' },
  )
  .refine(
    (item) =>
      !item.guardarEnBiblioteca ||
      item.ejercicioId !== undefined ||
      (item.categoria !== undefined && item.medida !== undefined),
    {
      message: 'Elegí categoría y medida para guardar el ejercicio libre en la biblioteca',
      path: ['categoria'],
    },
  )
  .refine(
    (item) => (item.repeticiones !== undefined) !== (item.duracionSegundos !== undefined),
    { message: 'Indicá repeticiones o duración, pero no ambas' },
  );

export const rutinaGrupoInputSchema = z.object({
  titulo: z.string().trim().min(1).max(120),
  nota: z.string().trim().max(500).optional(),
  ejercicios: z.array(rutinaEjercicioInputSchema),
});

export const guardarRutinaSchema = z
  .object({
    id: z.uuid().optional(),
    alumnoId: z.uuid(),
    nombre: z.string().trim().min(1).max(120),
    etiqueta: z.enum(ETIQUETAS_RUTINA).nullable().optional(),
    grupos: z.array(rutinaGrupoInputSchema).min(1),
  })
  .refine(({ grupos }) => grupos.some((grupo) => grupo.ejercicios.length > 0), {
    message: 'Agregá al menos un ejercicio',
    path: ['grupos'],
  });

export type GuardarRutinaRequest = z.infer<typeof guardarRutinaSchema>;

export const duplicarRutinaSchema = z.object({
  alumnoId: z.uuid(),
});

export type DuplicarRutinaRequest = z.infer<typeof duplicarRutinaSchema>;

export const asignarRutinaSchema = z.object({
  alumnoId: z.uuid(),
});

export type AsignarRutinaRequest = z.infer<typeof asignarRutinaSchema>;

export const actualizarRutinaActivaSchema = z.object({
  activa: z.boolean(),
});

export type ActualizarRutinaActivaRequest = z.infer<typeof actualizarRutinaActivaSchema>;

export const rutinasQuerySchema = z.object({
  alumnoId: z.uuid(),
});

export type RutinasQuery = z.infer<typeof rutinasQuerySchema>;

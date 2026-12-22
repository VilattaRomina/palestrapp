import { MEDICION_DECIMALES_MAX, MEDICION_RANGOS } from '@pale/shared';
import { z } from 'zod';

export const MEDICION_FECHA_MIN = '2000-01-01';

function fechaHoyIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function hastaDosDecimales(valor: number): boolean {
  const escala = 10 ** MEDICION_DECIMALES_MAX;
  return Math.abs(valor * escala - Math.round(valor * escala)) < 1e-8;
}

const fechaSchema = z.iso
  .date('Ingresá una fecha válida')
  .refine(
    (fecha) => fecha >= MEDICION_FECHA_MIN && fecha <= fechaHoyIso(),
    'La fecha debe ser entre el 2000-01-01 y hoy',
  );

function numeroOpcional(
  min: number,
  max: number,
  mensaje: string,
) {
  return z
    .number('Ingresá un valor numérico')
    .finite('Ingresá un valor numérico')
    .refine(hastaDosDecimales, 'Usá hasta 2 decimales')
    .min(min, mensaje)
    .max(max, mensaje)
    .optional();
}

const medicionCamposSchema = z.object({
  fecha: fechaSchema,
  pesoKg: numeroOpcional(
    MEDICION_RANGOS.pesoKg.min,
    MEDICION_RANGOS.pesoKg.max,
    'Ingresá un peso entre 20 y 250 kg',
  ),
  fuerzaMaxDerechaKg: numeroOpcional(
    MEDICION_RANGOS.fuerzaKg.min,
    MEDICION_RANGOS.fuerzaKg.max,
    'Ingresá una fuerza entre 0 y 300 kg',
  ),
  fuerzaMaxIzquierdaKg: numeroOpcional(
    MEDICION_RANGOS.fuerzaKg.min,
    MEDICION_RANGOS.fuerzaKg.max,
    'Ingresá una fuerza entre 0 y 300 kg',
  ),
  relacionFuerzaPesoDerechaPct: numeroOpcional(
    MEDICION_RANGOS.porcentaje.min,
    MEDICION_RANGOS.porcentaje.max,
    'Ingresá un porcentaje entre 0 y 500',
  ),
  relacionFuerzaPesoIzquierdaPct: numeroOpcional(
    MEDICION_RANGOS.porcentaje.min,
    MEDICION_RANGOS.porcentaje.max,
    'Ingresá un porcentaje entre 0 y 500',
  ),
  simetriaPct: numeroOpcional(
    MEDICION_RANGOS.porcentaje.min,
    MEDICION_RANGOS.porcentaje.max,
    'Ingresá un porcentaje entre 0 y 500',
  ),
});

export const crearMedicionSchema = medicionCamposSchema.extend({
  alumnoId: z.uuid('Alumno inválido'),
});

export type CrearMedicionRequest = z.infer<typeof crearMedicionSchema>;

export const actualizarMedicionSchema = medicionCamposSchema;

export type ActualizarMedicionRequest = z.infer<typeof actualizarMedicionSchema>;

export const medicionesQuerySchema = z.object({
  alumnoId: z.uuid(),
});

export type MedicionesQuery = z.infer<typeof medicionesQuerySchema>;

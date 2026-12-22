import { MEDICION_DECIMALES_MAX, MEDICION_RANGOS } from '@pale/shared';
import { z } from 'zod';
import type { ActualizarMedicionInput, Medicion } from '@/services/types';
import { formatearDecimal } from './ficha';

export const FECHA_MINIMA_MEDICION = '2000-01-01';

export function fechaHoyIso(): string {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

const formularioBaseSchema = z.object({
  fecha: z.string(),
  pesoKg: z.string(),
  fuerzaMaxDerechaKg: z.string(),
  fuerzaMaxIzquierdaKg: z.string(),
  relacionFuerzaPesoDerechaPct: z.string(),
  relacionFuerzaPesoIzquierdaPct: z.string(),
  simetriaPct: z.string(),
});

export type MedicionFormValues = z.infer<typeof formularioBaseSchema>;

export function valoresVacios(fecha = fechaHoyIso()): MedicionFormValues {
  return {
    fecha,
    pesoKg: '',
    fuerzaMaxDerechaKg: '',
    fuerzaMaxIzquierdaKg: '',
    relacionFuerzaPesoDerechaPct: '',
    relacionFuerzaPesoIzquierdaPct: '',
    simetriaPct: '',
  };
}

export function valoresIniciales(): MedicionFormValues {
  return valoresVacios();
}

function parseDecimal(valor: string): {
  numero: number | null;
  error?: string;
} {
  const normalizado = valor.trim().replace(',', '.');

  if (normalizado === '') {
    return { numero: null };
  }

  if (!/^\d+(\.\d+)?$/.test(normalizado)) {
    return {
      numero: null,
      error: 'Ingresá un valor numérico válido con coma o punto',
    };
  }

  const decimales = normalizado.split('.')[1]?.length ?? 0;

  if (decimales > MEDICION_DECIMALES_MAX) {
    return { numero: null, error: 'Usá hasta 2 decimales' };
  }

  const numero = Number(normalizado);

  if (!Number.isFinite(numero)) {
    return { numero: null, error: 'Ingresá un valor numérico válido' };
  }

  return { numero };
}

const CAMPOS_NUMERICOS = [
  {
    campo: 'pesoKg',
    min: MEDICION_RANGOS.pesoKg.min,
    max: MEDICION_RANGOS.pesoKg.max,
    mensaje: 'Ingresá un peso entre 20 y 250 kg',
  },
  {
    campo: 'fuerzaMaxDerechaKg',
    min: MEDICION_RANGOS.fuerzaKg.min,
    max: MEDICION_RANGOS.fuerzaKg.max,
    mensaje: 'Ingresá una fuerza entre 0 y 300 kg',
  },
  {
    campo: 'fuerzaMaxIzquierdaKg',
    min: MEDICION_RANGOS.fuerzaKg.min,
    max: MEDICION_RANGOS.fuerzaKg.max,
    mensaje: 'Ingresá una fuerza entre 0 y 300 kg',
  },
  {
    campo: 'relacionFuerzaPesoDerechaPct',
    min: MEDICION_RANGOS.porcentaje.min,
    max: MEDICION_RANGOS.porcentaje.max,
    mensaje: 'Ingresá un porcentaje entre 0 y 500',
  },
  {
    campo: 'relacionFuerzaPesoIzquierdaPct',
    min: MEDICION_RANGOS.porcentaje.min,
    max: MEDICION_RANGOS.porcentaje.max,
    mensaje: 'Ingresá un porcentaje entre 0 y 500',
  },
  {
    campo: 'simetriaPct',
    min: MEDICION_RANGOS.porcentaje.min,
    max: MEDICION_RANGOS.porcentaje.max,
    mensaje: 'Ingresá un porcentaje entre 0 y 500',
  },
] as const;

export const medicionFormSchema = formularioBaseSchema.superRefine(
  (values, ctx) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.fecha)) {
      ctx.addIssue({
        code: 'custom',
        path: ['fecha'],
        message: 'Ingresá una fecha válida',
      });
    } else if (
      values.fecha < FECHA_MINIMA_MEDICION ||
      values.fecha > fechaHoyIso()
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['fecha'],
        message: 'La fecha debe ser entre el 2000-01-01 y hoy',
      });
    }

    for (const def of CAMPOS_NUMERICOS) {
      const { numero, error } = parseDecimal(values[def.campo]);

      if (error) {
        ctx.addIssue({
          code: 'custom',
          path: [def.campo],
          message: error,
        });
        continue;
      }

      if (numero === null) {
        continue;
      }

      if (numero < def.min || numero > def.max) {
        ctx.addIssue({
          code: 'custom',
          path: [def.campo],
          message: def.mensaje,
        });
      }
    }
  },
);

export function aInputMedicion(
  values: MedicionFormValues,
): ActualizarMedicionInput {
  const input: ActualizarMedicionInput = { fecha: values.fecha };

  for (const def of CAMPOS_NUMERICOS) {
    const { numero } = parseDecimal(values[def.campo]);

    if (numero !== null) {
      input[def.campo] = numero;
    }
  }

  return input;
}

export function aValoresFormulario(medicion: Medicion): MedicionFormValues {
  return {
    fecha: medicion.fecha,
    pesoKg:
      medicion.pesoKg !== undefined ? formatearDecimal(medicion.pesoKg) : '',
    fuerzaMaxDerechaKg:
      medicion.fuerzaMaxDerechaKg !== undefined
        ? formatearDecimal(medicion.fuerzaMaxDerechaKg)
        : '',
    fuerzaMaxIzquierdaKg:
      medicion.fuerzaMaxIzquierdaKg !== undefined
        ? formatearDecimal(medicion.fuerzaMaxIzquierdaKg)
        : '',
    relacionFuerzaPesoDerechaPct:
      medicion.relacionFuerzaPesoDerechaPct !== undefined
        ? formatearDecimal(medicion.relacionFuerzaPesoDerechaPct)
        : '',
    relacionFuerzaPesoIzquierdaPct:
      medicion.relacionFuerzaPesoIzquierdaPct !== undefined
        ? formatearDecimal(medicion.relacionFuerzaPesoIzquierdaPct)
        : '',
    simetriaPct:
      medicion.simetriaPct !== undefined
        ? formatearDecimal(medicion.simetriaPct)
        : '',
  };
}

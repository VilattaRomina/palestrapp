import {
  esGradoValido,
  MANOS_MEDICION,
  type ManoMedicion,
} from '@pale/shared';
import { z } from 'zod';
import type { ActualizarMedicionInput, Medicion, TipoMedicion } from '@/services/types';
import { formatearNumero } from './ficha';

export const FECHA_MINIMA_MEDICION = '2000-01-01';

export function fechaHoyIso(): string {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

const formularioBaseSchema = z.object({
  fecha: z.string(),
  tipo: z.string(),
  valorNumerico: z.string(),
  valorGrado: z.string(),
  valorTexto: z.string(),
  mano: z.string(),
  bordeMm: z.string(),
  pesoCorporalKg: z.string(),
  nota: z.string(),
});

export type MedicionFormValues = z.infer<typeof formularioBaseSchema>;

export function valoresVacios(fecha: string, tipo: string): MedicionFormValues {
  return {
    fecha,
    tipo,
    valorNumerico: '',
    valorGrado: '',
    valorTexto: '',
    mano: '',
    bordeMm: '',
    pesoCorporalKg: '',
    nota: '',
  };
}

export function valoresIniciales(tipo?: TipoMedicion): MedicionFormValues {
  return valoresVacios(fechaHoyIso(), tipo?.codigo ?? '');
}

function parseDecimal(valor: string): number | null {
  const normalizado = valor.trim().replace(',', '.');

  if (normalizado === '') {
    return null;
  }

  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : null;
}

function aMano(valor: string): ManoMedicion | undefined {
  return MANOS_MEDICION.find((mano) => mano === valor);
}

export function crearMedicionFormSchema(tipos: TipoMedicion[]) {
  return formularioBaseSchema.superRefine((values, ctx) => {
    const errorFecha = (message: string) => {
      ctx.addIssue({ code: 'custom', path: ['fecha'], message });
    };

    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.fecha)) {
      errorFecha('Ingresá una fecha válida');
    } else if (
      values.fecha < FECHA_MINIMA_MEDICION ||
      values.fecha > fechaHoyIso()
    ) {
      errorFecha('La fecha debe ser entre el 2000-01-01 y hoy');
    }

    if (!values.tipo) {
      ctx.addIssue({
        code: 'custom',
        path: ['tipo'],
        message: 'Elegí un tipo de medición',
      });
      return;
    }

    const tipo = tipos.find((item) => item.codigo === values.tipo);

    if (!tipo) {
      ctx.addIssue({
        code: 'custom',
        path: ['tipo'],
        message: 'El tipo de medición no existe',
      });
      return;
    }

    if (tipo.formato === 'numero') {
      const valor = parseDecimal(values.valorNumerico);

      if (valor === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['valorNumerico'],
          message: 'Ingresá un valor numérico',
        });
      } else if (
        (tipo.minValor !== undefined && valor < tipo.minValor) ||
        (tipo.maxValor !== undefined && valor > tipo.maxValor)
      ) {
        const minimo = tipo.minValor === undefined ? '' : formatearNumero(tipo.minValor);
        const maximo = tipo.maxValor === undefined ? '' : formatearNumero(tipo.maxValor);
        ctx.addIssue({
          code: 'custom',
          path: ['valorNumerico'],
          message: `Ingresá un valor entre ${minimo} y ${maximo}${tipo.unidad ? ` ${tipo.unidad}` : ''}`,
        });
      }
    } else if (tipo.formato === 'grado') {
      if (!values.valorGrado) {
        ctx.addIssue({
          code: 'custom',
          path: ['valorGrado'],
          message: 'Elegí un grado',
        });
      } else if (!esGradoValido(values.valorGrado)) {
        ctx.addIssue({
          code: 'custom',
          path: ['valorGrado'],
          message: 'Elegí un grado válido',
        });
      }
    } else {
      const texto = values.valorTexto.trim();

      if (!texto) {
        ctx.addIssue({
          code: 'custom',
          path: ['valorTexto'],
          message: 'Ingresá el texto',
        });
      } else if (texto.length > 500) {
        ctx.addIssue({
          code: 'custom',
          path: ['valorTexto'],
          message: 'El texto no puede superar los 500 caracteres',
        });
      }
    }

    if (tipo.permiteMano && values.mano && aMano(values.mano) === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['mano'],
        message: 'Elegí una mano válida',
      });
    }

    if (tipo.permiteBorde && values.bordeMm.trim() !== '') {
      const borde = parseDecimal(values.bordeMm);

      if (
        borde === null ||
        !Number.isInteger(borde) ||
        borde < 1 ||
        borde > 100
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['bordeMm'],
          message: 'Ingresá un borde entre 1 y 100 mm',
        });
      }
    }

    if (tipo.permitePesoCorporal && values.pesoCorporalKg.trim() !== '') {
      const peso = parseDecimal(values.pesoCorporalKg);

      if (peso === null || peso < 20 || peso > 300) {
        ctx.addIssue({
          code: 'custom',
          path: ['pesoCorporalKg'],
          message: 'Ingresá un peso corporal entre 20 y 300 kg',
        });
      }
    }

    if (values.nota.trim().length > 500) {
      ctx.addIssue({
        code: 'custom',
        path: ['nota'],
        message: 'La nota no puede superar los 500 caracteres',
      });
    }
  });
}

function notaOpcional(valor: string): string | undefined {
  const nota = valor.trim();
  return nota ? nota : undefined;
}

export function aInputMedicion(
  values: MedicionFormValues,
  tipo: TipoMedicion,
): ActualizarMedicionInput {
  const nota = notaOpcional(values.nota);
  const mano = tipo.permiteMano ? aMano(values.mano) : undefined;
  const bordeMm = tipo.permiteBorde ? parseDecimal(values.bordeMm) : null;
  const pesoCorporalKg = tipo.permitePesoCorporal
    ? parseDecimal(values.pesoCorporalKg)
    : null;
  const base = {
    fecha: values.fecha,
    tipo: tipo.codigo,
    ...(nota === undefined ? {} : { nota }),
    ...(mano === undefined ? {} : { mano }),
    ...(bordeMm === null ? {} : { bordeMm }),
    ...(pesoCorporalKg === null ? {} : { pesoCorporalKg }),
  };

  if (tipo.formato === 'numero') {
    const valorNumerico = parseDecimal(values.valorNumerico);
    return {
      ...base,
      ...(valorNumerico === null ? {} : { valorNumerico }),
    };
  }

  if (tipo.formato === 'grado') {
    const valorGrado = values.valorGrado.trim();
    return {
      ...base,
      ...(valorGrado ? { valorGrado } : {}),
    };
  }

  const valorTexto = values.valorTexto.trim();
  return {
    ...base,
    ...(valorTexto ? { valorTexto } : {}),
  };
}

export function aValoresFormulario(medicion: Medicion): MedicionFormValues {
  return {
    fecha: medicion.fecha,
    tipo: medicion.tipo,
    valorNumerico:
      medicion.valorNumerico !== undefined ? String(medicion.valorNumerico) : '',
    valorGrado: medicion.valorGrado ?? '',
    valorTexto: medicion.valorTexto ?? '',
    mano: medicion.mano ?? '',
    bordeMm: medicion.bordeMm !== undefined ? String(medicion.bordeMm) : '',
    pesoCorporalKg:
      medicion.pesoCorporalKg !== undefined ? String(medicion.pesoCorporalKg) : '',
    nota: medicion.nota ?? '',
  };
}

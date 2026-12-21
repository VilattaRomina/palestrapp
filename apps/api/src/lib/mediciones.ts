import { esGradoValido } from '@pale/shared';
import type { ManoMedicion, MedicionTipoRow } from '@pale/shared';
import { ApiError } from './errors';
import type { MedicionCamposRequest } from '../schemas/mediciones';

export interface MedicionNormalizada {
  valor_numerico: number | null;
  valor_grado: string | null;
  valor_texto: string | null;
  unidad: string | null;
  mano: ManoMedicion | null;
  borde_mm: number | null;
  peso_corporal_kg: number | null;
  nota: string | null;
}

function invalida(mensaje: string): never {
  throw new ApiError(400, 'MEDICION_INVALIDA', mensaje);
}

export function validarMedicionContraTipo(
  tipo: MedicionTipoRow,
  input: MedicionCamposRequest,
): MedicionNormalizada {
  if (input.mano !== undefined && !tipo.permite_mano) {
    invalida('El tipo de medición no admite indicar la mano');
  }

  if (input.bordeMm !== undefined && !tipo.permite_borde) {
    invalida('El tipo de medición no admite indicar el borde');
  }

  if (input.pesoCorporalKg !== undefined && !tipo.permite_peso_corporal) {
    invalida('El tipo de medición no admite indicar el peso corporal');
  }

  let valorNumerico: number | null = null;
  let valorGrado: string | null = null;
  let valorTexto: string | null = null;
  let unidad: string | null = null;

  if (tipo.formato === 'numero') {
    if (
      input.valorNumerico === undefined ||
      input.valorGrado !== undefined ||
      input.valorTexto !== undefined
    ) {
      invalida('Ingresá un valor numérico para este tipo de medición');
    }

    if (tipo.min_valor === null || tipo.max_valor === null || tipo.unidad === null) {
      throw new ApiError(500, 'INTERNAL_ERROR', 'El tipo de medición está mal configurado');
    }

    if (input.valorNumerico < tipo.min_valor || input.valorNumerico > tipo.max_valor) {
      invalida(
        `Ingresá un valor entre ${tipo.min_valor} y ${tipo.max_valor} ${tipo.unidad}`,
      );
    }

    valorNumerico = input.valorNumerico;
    unidad = tipo.unidad;
  } else if (tipo.formato === 'grado') {
    if (
      input.valorGrado === undefined ||
      input.valorNumerico !== undefined ||
      input.valorTexto !== undefined
    ) {
      invalida('Elegí un grado para este tipo de medición');
    }

    if (!esGradoValido(input.valorGrado)) {
      invalida('Elegí un grado válido de la escala francesa');
    }

    valorGrado = input.valorGrado;
  } else {
    if (
      input.valorTexto === undefined ||
      input.valorNumerico !== undefined ||
      input.valorGrado !== undefined
    ) {
      invalida('Ingresá un texto para este tipo de medición');
    }

    valorTexto = input.valorTexto;
  }

  return {
    valor_numerico: valorNumerico,
    valor_grado: valorGrado,
    valor_texto: valorTexto,
    unidad,
    mano: input.mano ?? null,
    borde_mm: input.bordeMm ?? null,
    peso_corporal_kg: input.pesoCorporalKg ?? null,
    nota: input.nota ?? null,
  };
}

import type { MedicionRow, MedicionTipoRow } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import type { UserClient } from '../lib/supabase';
import {
  actualizarMedicion,
  crearMedicion,
  eliminarMedicion,
  getMediciones,
} from './mediciones';

const alumnoId = '11111111-1111-4111-8111-111111111111';
const medicionId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const profeId = '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55';

const tipoNumero: MedicionTipoRow = {
  codigo: 'tindeq_fuerza_maxima',
  nombre: 'Tindeq fuerza máxima',
  formato: 'numero',
  unidad: 'kg',
  min_valor: 0.1,
  max_valor: 300,
  permite_mano: true,
  permite_borde: true,
  permite_peso_corporal: true,
  criterio_resumen: 'mayor',
  calcula_fuerza_relativa: true,
  orden: 10,
  activo: true,
  created_at: '2026-12-21T10:00:00.000Z',
  updated_at: '2026-12-21T10:00:00.000Z',
};

const tipoPesoInactivo: MedicionTipoRow = {
  codigo: 'peso_corporal',
  nombre: 'Peso corporal',
  formato: 'numero',
  unidad: 'kg',
  min_valor: 20,
  max_valor: 300,
  permite_mano: false,
  permite_borde: false,
  permite_peso_corporal: false,
  criterio_resumen: 'ultima',
  calcula_fuerza_relativa: false,
  orden: 30,
  activo: false,
  created_at: '2026-12-21T10:00:00.000Z',
  updated_at: '2026-12-21T10:00:00.000Z',
};

const tipoGrado: MedicionTipoRow = {
  ...tipoNumero,
  codigo: 'grado_maximo_boulder',
  nombre: 'Grado máximo en boulder',
  formato: 'grado',
  unidad: null,
  min_valor: null,
  max_valor: null,
  permite_mano: false,
  permite_borde: false,
  permite_peso_corporal: false,
  calcula_fuerza_relativa: false,
  orden: 60,
};

const filaNumerica: MedicionRow = {
  id: medicionId,
  alumno_id: alumnoId,
  fecha: '2026-12-21',
  tipo: 'tindeq_fuerza_maxima',
  valor_numerico: 45.5,
  valor_grado: null,
  valor_texto: null,
  unidad: 'kg',
  mano: 'derecha',
  borde_mm: 20,
  peso_corporal_kg: 72.5,
  nota: 'Buena sesión',
  created_by: profeId,
  created_at: '2026-12-21T10:00:00.000Z',
  updated_at: '2026-12-21T10:00:00.000Z',
};

const filaGrado: MedicionRow = {
  ...filaNumerica,
  id: '44444444-4444-4444-8444-444444444444',
  tipo: 'grado_maximo_boulder',
  valor_numerico: null,
  valor_grado: '7b+',
  unidad: null,
  mano: null,
  borde_mm: null,
  peso_corporal_kg: null,
  nota: null,
};

function clienteGet(tipos: MedicionTipoRow[], mediciones: MedicionRow[]) {
  const tipoOrder2 = vi.fn().mockResolvedValue({ data: tipos, error: null });
  const tipoOrder1 = vi.fn(() => ({ order: tipoOrder2 }));
  const tipoSelect = vi.fn(() => ({ order: tipoOrder1 }));

  const medicionOrder2 = vi.fn().mockResolvedValue({ data: mediciones, error: null });
  const medicionOrder1 = vi.fn(() => ({ order: medicionOrder2 }));
  const medicionEq = vi.fn(() => ({ order: medicionOrder1 }));
  const medicionSelect = vi.fn(() => ({ eq: medicionEq }));

  const from = vi.fn((tabla: string) =>
    tabla === 'medicion_tipo'
      ? { select: tipoSelect }
      : { select: medicionSelect },
  );
  const client = { from } as unknown as UserClient;

  return { client, from, medicionEq, medicionOrder1, medicionOrder2 };
}

function clienteCrear(
  tipo: MedicionTipoRow | null,
  resultado: { data: MedicionRow | null; error: { message: string } | null },
) {
  const tipoMaybeSingle = vi.fn().mockResolvedValue({ data: tipo, error: null });
  const tipoEq = vi.fn(() => ({ maybeSingle: tipoMaybeSingle }));
  const tipoSelect = vi.fn(() => ({ eq: tipoEq }));

  const single = vi.fn().mockResolvedValue(resultado);
  const insert = vi.fn(() => ({ select: () => ({ single }) }));

  const from = vi.fn((tabla: string) =>
    tabla === 'medicion_tipo'
      ? { select: tipoSelect }
      : { insert },
  );
  const client = { from } as unknown as UserClient;

  return { client, insert };
}

function clienteActualizar(
  actual: MedicionRow | null,
  tipoNuevo: MedicionTipoRow | null,
  resultado: { data: MedicionRow | null; error: { message: string } | null },
) {
  const actualMaybeSingle = vi.fn().mockResolvedValue({ data: actual, error: null });
  const actualEq = vi.fn(() => ({ maybeSingle: actualMaybeSingle }));
  const medicionSelect = vi.fn(() => ({ eq: actualEq }));

  const tipoMaybeSingle = vi.fn().mockResolvedValue({ data: tipoNuevo, error: null });
  const tipoEq = vi.fn(() => ({ maybeSingle: tipoMaybeSingle }));
  const tipoSelect = vi.fn(() => ({ eq: tipoEq }));

  const updateMaybeSingle = vi.fn().mockResolvedValue(resultado);
  const update = vi.fn(() => ({
    eq: () => ({ select: () => ({ maybeSingle: updateMaybeSingle }) }),
  }));

  const from = vi.fn((tabla: string) =>
    tabla === 'medicion_tipo'
      ? { select: tipoSelect }
      : { select: medicionSelect, update },
  );
  const client = { from } as unknown as UserClient;

  return { client, update };
}

describe('getMediciones', () => {
  it('devuelve el catálogo y las mediciones ordenadas y mapeadas', async () => {
    const { client, medicionEq, medicionOrder1, medicionOrder2 } = clienteGet(
      [tipoNumero, tipoGrado],
      [filaGrado, filaNumerica],
    );

    const resultado = await getMediciones(client, alumnoId);

    expect(medicionEq).toHaveBeenCalledWith('alumno_id', alumnoId);
    expect(medicionOrder1).toHaveBeenCalledWith('fecha', { ascending: false });
    expect(medicionOrder2).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(resultado.tipos).toEqual([
      {
        codigo: 'tindeq_fuerza_maxima',
        nombre: 'Tindeq fuerza máxima',
        formato: 'numero',
        unidad: 'kg',
        minValor: 0.1,
        maxValor: 300,
        permiteMano: true,
        permiteBorde: true,
        permitePesoCorporal: true,
        criterioResumen: 'mayor',
        calculaFuerzaRelativa: true,
        orden: 10,
        activo: true,
      },
      {
        codigo: 'grado_maximo_boulder',
        nombre: 'Grado máximo en boulder',
        formato: 'grado',
        permiteMano: false,
        permiteBorde: false,
        permitePesoCorporal: false,
        criterioResumen: 'mayor',
        calculaFuerzaRelativa: false,
        orden: 60,
        activo: true,
      },
    ]);
    expect(resultado.mediciones).toEqual([
      {
        id: filaGrado.id,
        alumnoId,
        fecha: '2026-12-21',
        tipo: 'grado_maximo_boulder',
        valorGrado: '7b+',
        createdAt: filaGrado.created_at,
        updatedAt: filaGrado.updated_at,
      },
      {
        id: filaNumerica.id,
        alumnoId,
        fecha: '2026-12-21',
        tipo: 'tindeq_fuerza_maxima',
        valorNumerico: 45.5,
        unidad: 'kg',
        mano: 'derecha',
        bordeMm: 20,
        pesoCorporalKg: 72.5,
        nota: 'Buena sesión',
        createdAt: filaNumerica.created_at,
        updatedAt: filaNumerica.updated_at,
      },
    ]);
  });

  it('falla si no puede cargar el catálogo', async () => {
    const tipoOrder2 = vi.fn().mockResolvedValue({ data: null, error: { message: 'boom' } });
    const tipoOrder1 = vi.fn(() => ({ order: tipoOrder2 }));
    const tipoSelect = vi.fn(() => ({ order: tipoOrder1 }));
    const medicionOrder2 = vi.fn().mockResolvedValue({ data: [], error: null });
    const medicionOrder1 = vi.fn(() => ({ order: medicionOrder2 }));
    const medicionEq = vi.fn(() => ({ order: medicionOrder1 }));
    const medicionSelect = vi.fn(() => ({ eq: medicionEq }));
    const from = vi.fn((tabla: string) =>
      tabla === 'medicion_tipo' ? { select: tipoSelect } : { select: medicionSelect },
    );
    const client = { from } as unknown as UserClient;

    await expect(getMediciones(client, alumnoId)).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
    });
  });
});

describe('crearMedicion', () => {
  it('normaliza la medición contra el catálogo y guarda quién la creó', async () => {
    const { client, insert } = clienteCrear(tipoNumero, { data: filaNumerica, error: null });

    const resultado = await crearMedicion(
      client,
      {
        alumnoId,
        fecha: '2026-12-21',
        tipo: 'tindeq_fuerza_maxima',
        valorNumerico: 45.5,
        mano: 'derecha',
        bordeMm: 20,
        pesoCorporalKg: 72.5,
        nota: 'Buena sesión',
      },
      profeId,
    );

    expect(insert).toHaveBeenCalledWith({
      alumno_id: alumnoId,
      fecha: '2026-12-21',
      tipo: 'tindeq_fuerza_maxima',
      valor_numerico: 45.5,
      valor_grado: null,
      valor_texto: null,
      unidad: 'kg',
      mano: 'derecha',
      borde_mm: 20,
      peso_corporal_kg: 72.5,
      nota: 'Buena sesión',
      created_by: profeId,
    });
    expect(resultado).toMatchObject({
      id: medicionId,
      valorNumerico: 45.5,
      unidad: 'kg',
      pesoCorporalKg: 72.5,
    });
  });

  it('rechaza tipos inactivos sin insertar', async () => {
    const { client, insert } = clienteCrear(tipoPesoInactivo, {
      data: filaNumerica,
      error: null,
    });

    await expect(
      crearMedicion(
        client,
        {
          alumnoId,
          fecha: '2026-12-21',
          tipo: 'peso_corporal',
          valorNumerico: 70,
        },
        profeId,
      ),
    ).rejects.toMatchObject({ status: 400, code: 'MEDICION_TIPO_INACTIVO' });
    expect(insert).not.toHaveBeenCalled();
  });

  it('rechaza tipos inexistentes', async () => {
    const { client, insert } = clienteCrear(null, { data: filaNumerica, error: null });

    await expect(
      crearMedicion(
        client,
        { alumnoId, fecha: '2026-12-21', tipo: 'inexistente', valorNumerico: 10 },
        profeId,
      ),
    ).rejects.toMatchObject({ status: 400, code: 'MEDICION_TIPO_INVALIDO' });
    expect(insert).not.toHaveBeenCalled();
  });

  it('rechaza valores fuera de rango antes de escribir', async () => {
    const { client, insert } = clienteCrear(tipoNumero, {
      data: filaNumerica,
      error: null,
    });

    await expect(
      crearMedicion(
        client,
        {
          alumnoId,
          fecha: '2026-12-21',
          tipo: 'tindeq_fuerza_maxima',
          valorNumerico: 500,
        },
        profeId,
      ),
    ).rejects.toMatchObject({ status: 400, code: 'MEDICION_INVALIDA' });
    expect(insert).not.toHaveBeenCalled();
  });

  it('traduce errores de negocio del trigger a 400', async () => {
    const { client } = clienteCrear(tipoNumero, {
      data: null,
      error: { message: 'MEDICION_INVALIDA' },
    });

    await expect(
      crearMedicion(
        client,
        {
          alumnoId,
          fecha: '2026-12-21',
          tipo: 'tindeq_fuerza_maxima',
          valorNumerico: 45,
        },
        profeId,
      ),
    ).rejects.toMatchObject({ status: 400, code: 'MEDICION_INVALIDA' });
  });
});

describe('actualizarMedicion', () => {
  it('actualiza todos los campos y limpia los opcionales omitidos', async () => {
    const actualizada: MedicionRow = {
      ...filaGrado,
      id: medicionId,
    };
    const { client, update } = clienteActualizar(
      { ...filaNumerica, tipo: 'grado_maximo_boulder', valor_grado: '7a' },
      tipoGrado,
      { data: actualizada, error: null },
    );

    const resultado = await actualizarMedicion(client, medicionId, {
      fecha: '2026-12-20',
      tipo: 'grado_maximo_boulder',
      valorGrado: '7b+',
    });

    expect(update).toHaveBeenCalledWith({
      fecha: '2026-12-20',
      tipo: 'grado_maximo_boulder',
      valor_numerico: null,
      valor_grado: '7b+',
      valor_texto: null,
      unidad: null,
      mano: null,
      borde_mm: null,
      peso_corporal_kg: null,
      nota: null,
    });
    expect(resultado.valorGrado).toBe('7b+');
  });

  it('permite editar una medición de un tipo que luego se desactivó', async () => {
    const actual = {
      ...filaNumerica,
      tipo: 'peso_corporal',
      valor_numerico: 72,
    };
    const { client, update } = clienteActualizar(actual, tipoPesoInactivo, {
      data: { ...actual, valor_numerico: 73 },
      error: null,
    });

    await actualizarMedicion(client, medicionId, {
      fecha: '2026-12-21',
      tipo: 'peso_corporal',
      valorNumerico: 73,
    });

    expect(update).toHaveBeenCalled();
  });

  it('rechaza cambiar a un tipo inactivo', async () => {
    const { client, update } = clienteActualizar(filaNumerica, tipoPesoInactivo, {
      data: filaNumerica,
      error: null,
    });

    await expect(
      actualizarMedicion(client, medicionId, {
        fecha: '2026-12-21',
        tipo: 'peso_corporal',
        valorNumerico: 70,
      }),
    ).rejects.toMatchObject({ status: 400, code: 'MEDICION_TIPO_INACTIVO' });
    expect(update).not.toHaveBeenCalled();
  });

  it('devuelve 404 si la medición no existe', async () => {
    const { client, update } = clienteActualizar(null, tipoNumero, {
      data: filaNumerica,
      error: null,
    });

    await expect(
      actualizarMedicion(client, medicionId, {
        fecha: '2026-12-21',
        tipo: 'tindeq_fuerza_maxima',
        valorNumerico: 45,
      }),
    ).rejects.toMatchObject({ status: 404, code: 'MEDICION_NO_ENCONTRADA' });
    expect(update).not.toHaveBeenCalled();
  });

  it('devuelve 404 si la medición desaparece al actualizar', async () => {
    const { client } = clienteActualizar(filaNumerica, tipoNumero, {
      data: null,
      error: null,
    });

    await expect(
      actualizarMedicion(client, medicionId, {
        fecha: '2026-12-21',
        tipo: 'tindeq_fuerza_maxima',
        valorNumerico: 45,
      }),
    ).rejects.toMatchObject({ status: 404, code: 'MEDICION_NO_ENCONTRADA' });
  });
});

describe('eliminarMedicion', () => {
  it('elimina la medición existente', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: { id: medicionId }, error: null });
    const deleteFn = vi.fn(() => ({
      eq: () => ({ select: () => ({ maybeSingle }) }),
    }));
    const from = vi.fn(() => ({ delete: deleteFn }));
    const client = { from } as unknown as UserClient;

    await eliminarMedicion(client, medicionId);

    expect(from).toHaveBeenCalledWith('medicion');
    expect(deleteFn).toHaveBeenCalled();
  });

  it('devuelve 404 si la medición no existe', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const deleteFn = vi.fn(() => ({
      eq: () => ({ select: () => ({ maybeSingle }) }),
    }));
    const from = vi.fn(() => ({ delete: deleteFn }));
    const client = { from } as unknown as UserClient;

    await expect(eliminarMedicion(client, medicionId)).rejects.toMatchObject({
      status: 404,
      code: 'MEDICION_NO_ENCONTRADA',
    });
  });
});

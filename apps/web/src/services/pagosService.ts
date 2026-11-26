import type { PagoRow } from '@pale/shared';
import { supabase } from './supabase';
import { actualizarPagoSchema, registrarPagoSchema } from './pagosSchemas';
import type { ActualizarPagoInput, Pago, RegistrarPagoInput } from './types';

function toPago(row: PagoRow): Pago {
  return {
    id: row.id,
    alumnoId: row.alumno_id,
    periodo: row.periodo,
    monto: row.monto,
    fecha: row.fecha,
    estado: row.estado,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getPagos(alumnoId: string): Promise<Pago[]> {
  const { data, error } = await supabase
    .from('pago')
    .select('*')
    .eq('alumno_id', alumnoId)
    .order('periodo', { ascending: false })
    .order('fecha', { ascending: false });

  if (error) {
    throw new Error('No se pudieron cargar los pagos');
  }

  return data.map(toPago);
}

export async function registrarPago(input: RegistrarPagoInput): Promise<Pago> {
  const parsed = registrarPagoSchema.parse(input);

  const { data, error } = await supabase
    .from('pago')
    .insert({
      alumno_id: parsed.alumnoId,
      periodo: parsed.periodo,
      monto: parsed.monto,
      fecha: parsed.fecha,
      estado: parsed.estado,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error('No se pudo registrar el pago');
  }

  return toPago(data);
}

export async function actualizarPago(id: string, input: ActualizarPagoInput): Promise<Pago> {
  const parsed = actualizarPagoSchema.parse(input);

  const { data, error } = await supabase
    .from('pago')
    .update({
      periodo: parsed.periodo,
      monto: parsed.monto,
      fecha: parsed.fecha,
      estado: parsed.estado,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error('No se pudo actualizar el pago');
  }

  return toPago(data);
}

export async function eliminarPago(id: string): Promise<void> {
  const { error } = await supabase.from('pago').delete().eq('id', id);

  if (error) {
    throw new Error('No se pudo eliminar el pago');
  }
}

import { toPagoDto } from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type {
  ActualizarPagoRequest,
  RegistrarPagoRequest,
} from '../schemas/pagos';
import type { PagoDto } from '../types';

export async function getPagos(
  client: UserClient,
  alumnoId: string,
): Promise<PagoDto[]> {
  const { data, error } = await client
    .from('pago')
    .select('*')
    .eq('alumno_id', alumnoId)
    .order('periodo', { ascending: false })
    .order('fecha', { ascending: false });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los pagos');
  }

  return data.map(toPagoDto);
}

export async function registrarPago(
  client: UserClient,
  input: RegistrarPagoRequest,
): Promise<PagoDto> {
  const { data, error } = await client
    .from('pago')
    .insert({
      alumno_id: input.alumnoId,
      periodo: input.periodo,
      monto: input.monto,
      fecha: input.fecha,
      estado: input.estado,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo registrar el pago');
  }

  return toPagoDto(data);
}

export async function actualizarPago(
  client: UserClient,
  id: string,
  input: ActualizarPagoRequest,
): Promise<PagoDto> {
  const { data, error } = await client
    .from('pago')
    .update({
      periodo: input.periodo,
      monto: input.monto,
      fecha: input.fecha,
      estado: input.estado,
    })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar el pago');
  }

  if (!data) {
    throw new ApiError(404, 'PAGO_NO_ENCONTRADO', 'No se encontró el pago');
  }

  return toPagoDto(data);
}

export async function eliminarPago(client: UserClient, id: string): Promise<void> {
  const { data, error } = await client
    .from('pago')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar el pago');
  }

  if (!data) {
    throw new ApiError(404, 'PAGO_NO_ENCONTRADO', 'No se encontró el pago');
  }
}

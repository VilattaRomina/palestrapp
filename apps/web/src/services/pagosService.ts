import { apiRequest, apiRequestVoid } from './api/client';
import { pagoSchema, pagosSchema } from './api/schemas';
import { actualizarPagoSchema, registrarPagoSchema } from './pagosSchemas';
import type { ActualizarPagoInput, Pago, RegistrarPagoInput } from './types';

export function getPagos(alumnoId: string): Promise<Pago[]> {
  const query = encodeURIComponent(alumnoId);
  return apiRequest(`/pagos?alumnoId=${query}`, pagosSchema);
}

export function registrarPago(input: RegistrarPagoInput): Promise<Pago> {
  const parsed = registrarPagoSchema.parse(input);
  return apiRequest('/pagos', pagoSchema, { method: 'POST', body: parsed });
}

export function actualizarPago(id: string, input: ActualizarPagoInput): Promise<Pago> {
  const parsed = actualizarPagoSchema.parse(input);
  return apiRequest(`/pagos/${id}`, pagoSchema, { method: 'PATCH', body: parsed });
}

export function eliminarPago(id: string): Promise<void> {
  return apiRequestVoid(`/pagos/${id}`, { method: 'DELETE' });
}

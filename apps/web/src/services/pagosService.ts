import { notImplemented } from './notImplemented';
import type { Pago, RegistrarPagoInput } from './types';

export function getPagos(alumnoId: string): Promise<Pago[]> {
  return notImplemented('pagosService', 'getPagos', alumnoId);
}

export function registrarPago(input: RegistrarPagoInput): Promise<Pago> {
  return notImplemented('pagosService', 'registrarPago', input);
}

export function eliminarPago(id: string): Promise<void> {
  return notImplemented('pagosService', 'eliminarPago', id);
}

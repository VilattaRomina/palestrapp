export function notImplemented(servicio: string, operacion: string, ...args: unknown[]): never {
  void args;
  throw new Error(`${servicio}.${operacion} no implementado en la fase 0`);
}

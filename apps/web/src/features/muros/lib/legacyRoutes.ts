import type { Rol } from '@pale/shared';

export interface LegacyMuroRoute {
  rol: Rol | undefined;
  muroId?: string | undefined;
}

/**
 * Destino de las rutas legacy de muros. El profe conserva sus pantallas de
 * gestión; el alumno ya no tiene vista de muros y vuelve al listado de boulders.
 */
export function destinoLegacyMuros({ rol, muroId }: LegacyMuroRoute): string | null {
  if (!rol) {
    return null;
  }

  if (rol === 'profe') {
    return muroId ? `/boulders/muros/${muroId}` : '/boulders';
  }

  return '/alumno/boulders';
}

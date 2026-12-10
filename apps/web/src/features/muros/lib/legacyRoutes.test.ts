import { describe, expect, it } from 'vitest';
import { destinoLegacyMuros } from './legacyRoutes';

describe('destinoLegacyMuros', () => {
  it('redirige al alumno al listado de boulders', () => {
    expect(destinoLegacyMuros({ rol: 'alumno' })).toBe('/alumno/boulders');
    expect(destinoLegacyMuros({ rol: 'alumno', muroId: 'muro-1' })).toBe('/alumno/boulders');
  });

  it('conserva las rutas de gestión del profe', () => {
    expect(destinoLegacyMuros({ rol: 'profe' })).toBe('/boulders');
    expect(destinoLegacyMuros({ rol: 'profe', muroId: 'muro-1' })).toBe(
      '/boulders/muros/muro-1',
    );
  });

  it('no redirige mientras el rol todavía no está disponible', () => {
    expect(destinoLegacyMuros({ rol: undefined })).toBeNull();
  });
});

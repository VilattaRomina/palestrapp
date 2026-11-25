import { describe, expect, it } from 'vitest';
import type { Usuario } from '@/services/types';
import { destinoPorRol, resolverAcceso } from './acceso';

const profe: Usuario = {
  id: 'profe-1',
  nombre: 'Profe',
  email: 'profe@example.com',
  rol: 'profe',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const alumno: Usuario = {
  ...profe,
  id: 'alumno-1',
  nombre: 'Alumno',
  email: 'alumno@example.com',
  rol: 'alumno',
};

describe('resolverAcceso', () => {
  it('da acceso al profe sin mirar alumno', () => {
    expect(resolverAcceso({ usuario: profe, alumnoActivo: null })).toBe('profe');
  });

  it('da acceso al alumno activo', () => {
    expect(resolverAcceso({ usuario: alumno, alumnoActivo: true })).toBe('alumno');
  });

  it('niega el acceso al alumno inactivo', () => {
    expect(resolverAcceso({ usuario: alumno, alumnoActivo: false })).toBe('sin-acceso');
  });

  it('niega el acceso al alumno sin fila de alumno', () => {
    expect(resolverAcceso({ usuario: alumno, alumnoActivo: null })).toBe('sin-acceso');
  });

  it('niega el acceso si no hay fila de usuario', () => {
    expect(resolverAcceso({ usuario: null, alumnoActivo: null })).toBe('sin-acceso');
  });
});

describe('destinoPorRol', () => {
  it('manda al profe a alumnos', () => {
    expect(destinoPorRol('profe')).toBe('/alumnos');
  });

  it('manda al alumno a inicio', () => {
    expect(destinoPorRol('alumno')).toBe('/inicio');
  });
});

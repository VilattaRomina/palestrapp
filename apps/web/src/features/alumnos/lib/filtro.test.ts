import { describe, expect, it } from 'vitest';
import type { AlumnoEstado } from '@/services/types';
import { filtrarAlumnos } from './filtro';

function alumno(parcial: Partial<AlumnoEstado>): AlumnoEstado {
  return {
    id: parcial.id ?? 'a1',
    usuarioId: 'u1',
    nombre: parcial.nombre ?? 'Sofía Martínez',
    apellido: parcial.apellido ?? '',
    email: parcial.email ?? 'sofia@example.com',
    plan: 'Mensual',
    clasesPorPeriodo: 8,
    fechaAlta: '2026-01-01',
    activo: true,
    clasesRestantes: 6,
    periodoVigente: '2026-11',
    estadoPeriodoVigente: 'pagado',
    alDia: true,
    asistioHoy: false,
    asistenciasPeriodo: 2,
    createdAt: '2026-01-01T00:00:00+00:00',
    updatedAt: '2026-01-01T00:00:00+00:00',
    ...parcial,
  };
}

const alumnos: AlumnoEstado[] = [
  alumno({ id: '1', nombre: 'Sofía Martínez', email: 'sofia@example.com', alDia: true }),
  alumno({
    id: '2',
    nombre: 'Tomás Ríos',
    email: 'tomas@example.com',
    alDia: false,
    estadoPeriodoVigente: 'pendiente',
  }),
  alumno({ id: '3', nombre: 'Lucía Paz', email: 'lucia@example.com', alDia: true }),
];

describe('filtrarAlumnos', () => {
  it('devuelve todo con estado todos y sin búsqueda', () => {
    expect(filtrarAlumnos(alumnos, { busqueda: '', estado: 'todos' })).toHaveLength(3);
  });

  it('filtra al día y pendientes', () => {
    expect(filtrarAlumnos(alumnos, { busqueda: '', estado: 'al-dia' })).toHaveLength(2);
    expect(filtrarAlumnos(alumnos, { busqueda: '', estado: 'pendiente' })).toHaveLength(1);
  });

  it('busca por nombre sin distinguir mayúsculas ni acentos', () => {
    expect(filtrarAlumnos(alumnos, { busqueda: 'sofia', estado: 'todos' })).toHaveLength(1);
    expect(filtrarAlumnos(alumnos, { busqueda: 'SOFÍA', estado: 'todos' })).toHaveLength(1);
    expect(filtrarAlumnos(alumnos, { busqueda: '  lucía  ', estado: 'todos' })).toHaveLength(1);
  });

  it('busca por email', () => {
    expect(filtrarAlumnos(alumnos, { busqueda: 'tomas@', estado: 'todos' })).toHaveLength(1);
  });

  it('combina búsqueda y estado', () => {
    expect(filtrarAlumnos(alumnos, { busqueda: 'sofía', estado: 'al-dia' })).toHaveLength(1);
    expect(filtrarAlumnos(alumnos, { busqueda: 'tomás', estado: 'al-dia' })).toHaveLength(0);
    expect(filtrarAlumnos(alumnos, { busqueda: 'tomás', estado: 'pendiente' })).toHaveLength(1);
    expect(filtrarAlumnos(alumnos, { busqueda: '@', estado: 'todos' })).toHaveLength(3);
  });

  it('devuelve vacío si nada coincide', () => {
    expect(filtrarAlumnos(alumnos, { busqueda: 'zzz', estado: 'todos' })).toHaveLength(0);
  });
});

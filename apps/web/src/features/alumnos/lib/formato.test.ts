import { describe, expect, it } from 'vitest';
import {
  formatoFechaAsistencia,
  formatoFechaCorta,
  hoyIso,
  iniciales,
  mesActualPeriodo,
  nombreCompleto,
  nombreConEmail,
  nombrePeriodo,
  textoClasesRestantes,
  textoEstadoPeriodo,
} from './formato';

describe('iniciales', () => {
  it('toma la primera letra del nombre y del apellido', () => {
    expect(iniciales('Sofía Martínez')).toBe('SM');
  });

  it('toma solo la primera letra si hay un solo nombre', () => {
    expect(iniciales('Lucía')).toBe('L');
  });

  it('devuelve vacío sin nombre', () => {
    expect(iniciales('   ')).toBe('');
  });
});

describe('nombreCompleto', () => {
  it('une nombre y apellido', () => {
    expect(nombreCompleto({ nombre: 'Sofía', apellido: 'Martínez' })).toBe('Sofía Martínez');
  });

  it('tolera apellido vacío o ausente', () => {
    expect(nombreCompleto({ nombre: 'Lucía', apellido: '' })).toBe('Lucía');
    expect(nombreCompleto({ nombre: 'Lucía' })).toBe('Lucía');
  });

  it('agrega el email para distinguir homónimos', () => {
    expect(
      nombreConEmail({ nombre: 'Sofía', apellido: 'Martínez', email: 'sofia@example.com' }),
    ).toBe('Sofía Martínez · sofia@example.com');
  });
});

describe('formatoFechaCorta', () => {
  it('formatea como dd/mm', () => {
    expect(formatoFechaCorta('2026-11-17')).toBe('17/11');
  });

  it('rellena con cero', () => {
    expect(formatoFechaCorta('2026-03-05')).toBe('05/03');
  });

  it('devuelve el valor crudo si no es fecha ISO', () => {
    expect(formatoFechaCorta('ayer')).toBe('ayer');
  });
});

describe('formatoFechaAsistencia', () => {
  it('incluye el día de la semana en español', () => {
    expect(formatoFechaAsistencia('2026-11-17')).toBe('Mar 17/11');
    expect(formatoFechaAsistencia('2026-11-11')).toBe('Mié 11/11');
    expect(formatoFechaAsistencia('2026-11-16')).toBe('Lun 16/11');
    expect(formatoFechaAsistencia('2026-11-12')).toBe('Jue 12/11');
  });

  it('usa UTC para no correr de día', () => {
    expect(formatoFechaAsistencia('2026-01-01')).toBe('Jue 01/01');
  });
});

describe('nombrePeriodo', () => {
  it('convierte AAAA-MM al nombre del mes', () => {
    expect(nombrePeriodo('2026-11')).toBe('Noviembre');
    expect(nombrePeriodo('2026-01')).toBe('Enero');
    expect(nombrePeriodo('2026-12')).toBe('Diciembre');
  });

  it('devuelve el valor crudo si no es período', () => {
    expect(nombrePeriodo('noviembre')).toBe('noviembre');
  });
});

describe('textoClasesRestantes', () => {
  it('usa singular para una clase', () => {
    expect(textoClasesRestantes(1)).toBe('1 clase restante');
  });

  it('usa plural para el resto', () => {
    expect(textoClasesRestantes(0)).toBe('0 clases restantes');
    expect(textoClasesRestantes(8)).toBe('8 clases restantes');
  });
});

describe('textoEstadoPeriodo', () => {
  it('etiqueta cada estado', () => {
    expect(textoEstadoPeriodo('pagado')).toBe('Pagado');
    expect(textoEstadoPeriodo('pendiente')).toBe('Pendiente');
    expect(textoEstadoPeriodo(null)).toBe('Sin pago');
  });
});

describe('hoyIso y mesActualPeriodo', () => {
  it('generan fechas en formato ISO', () => {
    expect(hoyIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(mesActualPeriodo()).toMatch(/^\d{4}-\d{2}$/);
  });

  it('el período es el prefijo del día', () => {
    expect(hoyIso().slice(0, 7)).toBe(mesActualPeriodo());
  });
});

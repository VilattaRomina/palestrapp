import { describe, expect, it } from 'vitest';
import { aInput, desdeRutinaEjercicio, firmaRutina, type BorradorItem } from './borrador';

const base: BorradorItem = {
  id: 'temporal',
  ejercicioId: '00000000-0000-4000-8000-000000000001',
  ejercicioNombre: 'Dominadas',
  ejercicioActivo: true,
  series: 3,
  metrica: 'repeticiones',
};

describe('borrador de rutina', () => {
  it('convierte un ítem de repeticiones al input', () => {
    expect(aInput({ ...base, repeticiones: 8, descansoSegundos: 90, notas: '  ' })).toEqual({
      ejercicioId: base.ejercicioId,
      series: 3,
      repeticiones: 8,
      descansoSegundos: 90,
    });
  });

  it('convierte un ítem de duración al input', () => {
    expect(
      aInput({ ...base, metrica: 'duracion', duracionSegundos: 40, notas: 'Controlar cadera' }),
    ).toEqual({
      ejercicioId: base.ejercicioId,
      series: 3,
      duracionSegundos: 40,
      notas: 'Controlar cadera',
    });
  });

  it('reconstruye el borrador desde la rutina guardada', () => {
    expect(
      desdeRutinaEjercicio({
        id: 'item-1',
        rutinaId: 'rutina-1',
        ejercicioId: base.ejercicioId,
        ejercicioNombre: 'Dominadas',
        ejercicioActivo: false,
        orden: 0,
        series: 4,
        duracionSegundos: 30,
        descansoSegundos: 60,
        notas: 'Bajar controlado',
        createdAt: '2026-11-23T10:00:00.000Z',
        updatedAt: '2026-11-23T10:00:00.000Z',
      }),
    ).toEqual({
      id: 'item-1',
      ejercicioId: base.ejercicioId,
      ejercicioNombre: 'Dominadas',
      ejercicioActivo: false,
      series: 4,
      metrica: 'duracion',
      duracionSegundos: 30,
      descansoSegundos: 60,
      notas: 'Bajar controlado',
    });
  });
});

describe('firmaRutina', () => {
  it('no cambia cuando el borrador se edita y se vuelve al estado original', () => {
    const original = firmaRutina('Plan semanal', 'alumno-1', [{ ...base, repeticiones: 10 }]);

    const editado = firmaRutina('Plan semanal', 'alumno-1', [{ ...base, repeticiones: 12 }]);
    const vuelto = firmaRutina('Plan semanal', 'alumno-1', [{ ...base, repeticiones: 10 }]);

    expect(editado).not.toBe(original);
    expect(vuelto).toBe(original);
  });

  it('detecta cambios en el orden de los ejercicios', () => {
    const otro = { ...base, ejercicioId: '00000000-0000-4000-8000-000000000002' };

    expect(firmaRutina('Plan', 'alumno-1', [base, otro])).not.toBe(
      firmaRutina('Plan', 'alumno-1', [otro, base]),
    );
  });
});

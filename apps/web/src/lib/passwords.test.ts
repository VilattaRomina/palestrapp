import { describe, expect, it } from 'vitest';
import { fuerzaPassword, LONGITUD_MINIMA_PASSWORD } from './passwords';

describe('fuerzaPassword', () => {
  it('expone la longitud mínima de 8', () => {
    expect(LONGITUD_MINIMA_PASSWORD).toBe(8);
  });

  it('una contraseña vacía es débil', () => {
    const resultado = fuerzaPassword('');

    expect(resultado.nivel).toBe('debil');
    expect(resultado.puntos).toBe(0);
    expect(resultado.etiqueta).toBe('Débil');
  });

  it('7 caracteres es débil aunque tenga variedad', () => {
    const resultado = fuerzaPassword('Abc123$');

    expect(resultado.nivel).toBe('debil');
  });

  it('8 caracteres en minúsculas es débil', () => {
    const resultado = fuerzaPassword('abcdefgh');

    expect(resultado.nivel).toBe('debil');
    expect(resultado.puntos).toBe(1);
  });

  it('8 caracteres con tres clases es aceptable', () => {
    const resultado = fuerzaPassword('Abcdef12');

    expect(resultado.nivel).toBe('aceptable');
    expect(resultado.puntos).toBe(2);
    expect(resultado.etiqueta).toBe('Aceptable');
  });

  it('16 caracteres con tres clases es fuerte', () => {
    const resultado = fuerzaPassword('abcdef123456WXYZ');

    expect(resultado.nivel).toBe('fuerte');
    expect(resultado.puntos).toBe(3);
    expect(resultado.etiqueta).toBe('Fuerte');
  });

  it('nunca supera los 3 puntos', () => {
    const resultado = fuerzaPassword('Abcdefghijklmnop123456!@#');

    expect(resultado.puntos).toBeLessThanOrEqual(3);
    expect(resultado.nivel).toBe('fuerte');
  });
});

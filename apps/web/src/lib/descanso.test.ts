import { describe, expect, it } from 'vitest';
import {
  formatDescanso,
  formatMinutos,
  formatRepeticiones,
  formatSeries,
  formatTiempo,
  minutosASegundos,
  parseDescansoMinutos,
  segundosAMinutos,
} from './descanso';

describe('minutosASegundos y segundosAMinutos', () => {
  it('convierte medios minutos y valores no enteros', () => {
    expect(minutosASegundos(0)).toBe(0);
    expect(minutosASegundos(0.5)).toBe(30);
    expect(minutosASegundos(0.75)).toBe(45);
    expect(minutosASegundos(1)).toBe(60);
    expect(minutosASegundos(1.5)).toBe(90);
    expect(minutosASegundos(2)).toBe(120);
    expect(minutosASegundos(2.5)).toBe(150);
  });

  it('convierte segundos a minutos', () => {
    expect(segundosAMinutos(0)).toBe(0);
    expect(segundosAMinutos(30)).toBe(0.5);
    expect(segundosAMinutos(45)).toBe(0.75);
    expect(segundosAMinutos(90)).toBe(1.5);
    expect(segundosAMinutos(150)).toBe(2.5);
  });
});

describe('formatTiempo', () => {
  it('usa segundos hasta el minuto', () => {
    expect(formatTiempo(0)).toBe('0 segundos');
    expect(formatTiempo(1)).toBe('1 segundo');
    expect(formatTiempo(30)).toBe('30 segundos');
    expect(formatTiempo(45)).toBe('45 segundos');
    expect(formatTiempo(60)).toBe('60 segundos');
  });

  it('descompone en minutos cuando supera el minuto', () => {
    expect(formatTiempo(90)).toBe('1 min 30 s');
    expect(formatTiempo(120)).toBe('2 min');
    expect(formatTiempo(150)).toBe('2 min 30 s');
  });
});

describe('formatDescanso', () => {
  it('indica cuando no hay descanso cargado', () => {
    expect(formatDescanso(undefined)).toBe('Sin descanso indicado');
  });

  it('formatea en segundos y minutos', () => {
    expect(formatDescanso(0)).toBe('0 s');
    expect(formatDescanso(30)).toBe('30 s');
    expect(formatDescanso(45)).toBe('45 s');
    expect(formatDescanso(60)).toBe('1 min');
    expect(formatDescanso(90)).toBe('1 min 30 s');
    expect(formatDescanso(120)).toBe('2 min');
    expect(formatDescanso(150)).toBe('2 min 30 s');
  });
});

describe('formatSeries y formatRepeticiones', () => {
  it('pluraliza series y repeticiones', () => {
    expect(formatSeries(1)).toBe('1 serie');
    expect(formatSeries(3)).toBe('3 series');
    expect(formatRepeticiones(1)).toBe('1 repetición');
    expect(formatRepeticiones(10)).toBe('10 repeticiones');
  });
});

describe('formatMinutos', () => {
  it('muestra el valor editable con coma decimal', () => {
    expect(formatMinutos(undefined)).toBe('');
    expect(formatMinutos(0)).toBe('0');
    expect(formatMinutos(30)).toBe('0,5');
    expect(formatMinutos(45)).toBe('0,75');
    expect(formatMinutos(60)).toBe('1');
    expect(formatMinutos(90)).toBe('1,5');
    expect(formatMinutos(120)).toBe('2');
    expect(formatMinutos(150)).toBe('2,5');
  });
});

describe('parseDescansoMinutos', () => {
  it('acepta coma o punto como separador decimal', () => {
    expect(parseDescansoMinutos('1,5')).toEqual({ ok: true, segundos: 90 });
    expect(parseDescansoMinutos('1.5')).toEqual({ ok: true, segundos: 90 });
  });

  it('acepta vacío como sin descanso y cero como valor', () => {
    expect(parseDescansoMinutos('')).toEqual({ ok: true, segundos: undefined });
    expect(parseDescansoMinutos('   ')).toEqual({ ok: true, segundos: undefined });
    expect(parseDescansoMinutos('0')).toEqual({ ok: true, segundos: 0 });
  });

  it('acepta valores no enteros y los límites', () => {
    expect(parseDescansoMinutos('0,5')).toEqual({ ok: true, segundos: 30 });
    expect(parseDescansoMinutos('2,5')).toEqual({ ok: true, segundos: 150 });
    expect(parseDescansoMinutos('15')).toEqual({ ok: true, segundos: 900 });
  });

  it('rechaza entradas inválidas y fuera de rango', () => {
    expect(parseDescansoMinutos('abc').ok).toBe(false);
    expect(parseDescansoMinutos('1,2,3').ok).toBe(false);
    expect(parseDescansoMinutos('-1').ok).toBe(false);
    expect(parseDescansoMinutos('16').ok).toBe(false);
    expect(parseDescansoMinutos('15,5').ok).toBe(false);
  });
});

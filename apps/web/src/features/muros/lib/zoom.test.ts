import { describe, expect, it } from 'vitest';
import {
  desplazarVista,
  distanciaEntrePuntos,
  limitarVista,
  limitarZoom,
  puntoMedio,
  puedePanearVista,
  VISTA_INICIAL,
  ZOOM_MAX,
  ZOOM_MIN,
  zoomEnPunto,
  vistaInicial,
} from './zoom';

describe('limitarZoom', () => {
  it('mantiene la escala dentro de los límites', () => {
    expect(limitarZoom(0.5)).toBe(ZOOM_MIN);
    expect(limitarZoom(ZOOM_MAX + 1)).toBe(ZOOM_MAX);
    expect(limitarZoom(2.5)).toBe(2.5);
  });
});

describe('limitarVista', () => {
  it('ancla el desplazamiento a los bordes del lienzo', () => {
    expect(limitarVista({ escala: 1, x: 40, y: -40 }, 200, 100)).toEqual({
      escala: 1,
      x: 0,
      y: 0,
    });
    expect(limitarVista({ escala: 2, x: 99, y: -500 }, 200, 100)).toEqual({
      escala: 2,
      x: 0,
      y: -100,
    });
    expect(limitarVista({ escala: 2, x: -500, y: -500 }, 200, 100)).toEqual({
      escala: 2,
      x: -200,
      y: -100,
    });
  });
});

describe('vistaInicial con imagen completa en el viewport', () => {
  it('centra la imagen sin recortar', () => {
    expect(vistaInicial(360, 640, 390, 844)).toEqual({
      escala: 1,
      x: 15,
      y: 102,
    });
  });

  it('centra la imagen también cuando es más chica que la vista', () => {
    expect(vistaInicial(300, 200, 360, 520)).toEqual({
      escala: 1,
      x: 30,
      y: 160,
    });
  });
});

describe('vistaInicial con contenido que supera la vista', () => {
  it('permite desplazar el contenido ampliado', () => {
    const inicial = vistaInicial(1040, 520, 360, 520);

    expect(inicial).toEqual({ escala: 1, x: -340, y: 0 });
    expect(desplazarVista(inicial, 100, 50, 1040, 520, 360, 520)).toEqual({
      escala: 1,
      x: -240,
      y: 0,
    });
    expect(desplazarVista(inicial, -500, 80, 1040, 520, 360, 520)).toEqual({
      escala: 1,
      x: -680,
      y: 0,
    });
  });
});

describe('puedePanearVista', () => {
  it('no permite panear cuando la imagen entra completa en la vista', () => {
    expect(puedePanearVista(VISTA_INICIAL, 360, 640, 390, 844)).toBe(false);
  });

  it('permite panear cuando el contenido supera la vista', () => {
    expect(puedePanearVista(VISTA_INICIAL, 1040, 520, 360, 520)).toBe(true);
    expect(puedePanearVista(VISTA_INICIAL, 360, 844, 390, 844)).toBe(false);
  });

  it('permite panear al hacer zoom aunque la imagen entre completa', () => {
    expect(puedePanearVista({ escala: 2, x: -50, y: -50 }, 360, 640, 390, 844)).toBe(true);
  });

  it('no permite panear sin contenido o sin vista', () => {
    expect(puedePanearVista(VISTA_INICIAL, 0, 640, 390, 844)).toBe(false);
    expect(puedePanearVista(VISTA_INICIAL, 360, 640, 0, 844)).toBe(false);
  });
});

describe('zoomEnPunto', () => {
  it('mantiene fijo el punto bajo el foco', () => {
    const ancho = 200;
    const alto = 100;
    const foco = { x: 100, y: 50 };
    const resultado = zoomEnPunto(VISTA_INICIAL, 2, foco, ancho, alto);
    const mundoX = (foco.x - resultado.x) / resultado.escala;
    const mundoY = (foco.y - resultado.y) / resultado.escala;

    expect(resultado.escala).toBe(2);
    expect(mundoX).toBeCloseTo(100);
    expect(mundoY).toBeCloseTo(50);
  });

  it('no se pasa del zoom máximo', () => {
    const resultado = zoomEnPunto({ escala: 3.5, x: -100, y: -50 }, 8, { x: 100, y: 25 }, 200, 100);

    expect(resultado.escala).toBe(ZOOM_MAX);
  });

  it('vuelve a la vista inicial al alejar por debajo del mínimo', () => {
    expect(zoomEnPunto(VISTA_INICIAL, 0.5, { x: 100, y: 50 }, 200, 100)).toEqual(
      VISTA_INICIAL,
    );
  });
});

describe('desplazarVista', () => {
  it('mueve la vista respetando los bordes', () => {
    const vista = { escala: 2, x: -100, y: -50 };

    expect(desplazarVista(vista, 30, 20, 200, 100)).toEqual({
      escala: 2,
      x: -70,
      y: -30,
    });
    expect(desplazarVista(vista, 500, 500, 200, 100)).toEqual({
      escala: 2,
      x: 0,
      y: 0,
    });
  });

  it('no mueve la vista sin zoom', () => {
    expect(desplazarVista(VISTA_INICIAL, 50, 50, 200, 100)).toEqual(VISTA_INICIAL);
  });
});

describe('gestos', () => {
  it('calcula distancia y punto medio entre dos dedos', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 30, y: 40 };

    expect(distanciaEntrePuntos(a, b)).toBe(50);
    expect(puntoMedio(a, b)).toEqual({ x: 15, y: 20 });
  });
});

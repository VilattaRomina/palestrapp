export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;
export const ZOOM_PASO = 0.5;

export interface Punto {
  x: number;
  y: number;
}

export interface VistaZoom {
  escala: number;
  x: number;
  y: number;
}

export const VISTA_INICIAL: VistaZoom = {
  escala: ZOOM_MIN,
  x: 0,
  y: 0,
};

export function limitarZoom(escala: number): number {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, escala));
}

export function limitarVista(vista: VistaZoom, ancho: number, alto: number): VistaZoom {
  const escala = limitarZoom(vista.escala);
  const minX = ancho - ancho * escala;
  const minY = alto - alto * escala;

  return {
    escala,
    x: Math.min(0, Math.max(minX, vista.x)),
    y: Math.min(0, Math.max(minY, vista.y)),
  };
}

export function desplazarVista(
  vista: VistaZoom,
  dx: number,
  dy: number,
  ancho: number,
  alto: number,
): VistaZoom {
  return limitarVista(
    {
      escala: vista.escala,
      x: vista.x + dx,
      y: vista.y + dy,
    },
    ancho,
    alto,
  );
}

export function zoomEnPunto(
  vista: VistaZoom,
  escala: number,
  foco: Punto,
  ancho: number,
  alto: number,
): VistaZoom {
  const nuevaEscala = limitarZoom(escala);
  const mundoX = (foco.x - vista.x) / vista.escala;
  const mundoY = (foco.y - vista.y) / vista.escala;

  return limitarVista(
    {
      escala: nuevaEscala,
      x: foco.x - mundoX * nuevaEscala,
      y: foco.y - mundoY * nuevaEscala,
    },
    ancho,
    alto,
  );
}

export function distanciaEntrePuntos(a: Punto, b: Punto): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function puntoMedio(a: Punto, b: Punto): Punto {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
}

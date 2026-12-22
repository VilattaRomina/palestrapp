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

export function vistaInicial(
  anchoContenido: number,
  altoContenido: number,
  anchoVista = anchoContenido,
  altoVista = altoContenido,
): VistaZoom {
  return limitarVista(
    {
      escala: ZOOM_MIN,
      x: (anchoVista - anchoContenido) / 2,
      y: (altoVista - altoContenido) / 2,
    },
    anchoContenido,
    altoContenido,
    anchoVista,
    altoVista,
  );
}

export function limitarZoom(escala: number): number {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, escala));
}

export function puedePanearVista(
  vista: VistaZoom,
  anchoContenido: number,
  altoContenido: number,
  anchoVista = anchoContenido,
  altoVista = altoContenido,
): boolean {
  if (anchoContenido <= 0 || altoContenido <= 0 || anchoVista <= 0 || altoVista <= 0) {
    return false;
  }

  return (
    vista.escala > ZOOM_MIN ||
    anchoContenido * vista.escala > anchoVista + 1 ||
    altoContenido * vista.escala > altoVista + 1
  );
}

function limitarEje(
  posicion: number,
  contenido: number,
  vista: number,
  escala: number,
): number {
  const escalado = contenido * escala;

  if (escalado <= vista) {
    return (vista - escalado) / 2;
  }

  return Math.min(0, Math.max(vista - escalado, posicion));
}

export function limitarVista(
  vista: VistaZoom,
  ancho: number,
  alto: number,
  anchoVista = ancho,
  altoVista = alto,
): VistaZoom {
  const escala = limitarZoom(vista.escala);

  return {
    escala,
    x: limitarEje(vista.x, ancho, anchoVista, escala),
    y: limitarEje(vista.y, alto, altoVista, escala),
  };
}

export function desplazarVista(
  vista: VistaZoom,
  dx: number,
  dy: number,
  ancho: number,
  alto: number,
  anchoVista = ancho,
  altoVista = alto,
): VistaZoom {
  return limitarVista(
    {
      escala: vista.escala,
      x: vista.x + dx,
      y: vista.y + dy,
    },
    ancho,
    alto,
    anchoVista,
    altoVista,
  );
}

export function zoomEnPunto(
  vista: VistaZoom,
  escala: number,
  foco: Punto,
  ancho: number,
  alto: number,
  anchoVista = ancho,
  altoVista = alto,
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
    anchoVista,
    altoVista,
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

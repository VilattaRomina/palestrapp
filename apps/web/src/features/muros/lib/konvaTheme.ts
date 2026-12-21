import { useEffect, useState } from 'react';
import { useTheme } from '@/components/theme/useTheme';
import type { TipoMarcador } from '@/services/types';

export interface ColoresMarcador {
  tipos: Record<TipoMarcador, string>;
  contorno: string;
  fondo: string;
  provisional: string;
  grosorTrazo: number;
  grosorHalo: number;
  opacidadHalo: number;
  opacidadRelleno: number;
  tiradorTamano: number;
  tiradorOpacidad: number;
}

function leerToken(estilos: CSSStyleDeclaration, token: string, fallback: string): string {
  return estilos.getPropertyValue(token).trim() || fallback;
}

function leerNumero(estilos: CSSStyleDeclaration, token: string, fallback: number): number {
  const valor = Number.parseFloat(estilos.getPropertyValue(token));

  return Number.isFinite(valor) ? valor : fallback;
}

function leerColores(): ColoresMarcador {
  const estilos = getComputedStyle(document.documentElement);

  return {
    tipos: {
      salida: leerToken(estilos, '--marcador-salida', '#2563EB'),
      mano: leerToken(estilos, '--marcador-mano', '#EA580C'),
      pie: leerToken(estilos, '--marcador-pie', '#16A34A'),
      top: leerToken(estilos, '--marcador-top', '#7C3AED'),
    },
    contorno: leerToken(estilos, '--marcador-contorno', '#0A0A0A'),
    fondo: leerToken(estilos, '--background', '#FFFFFF'),
    provisional: leerToken(estilos, '--foreground', '#0A0A0A'),
    grosorTrazo: leerNumero(estilos, '--marcador-grosor-trazo', 2),
    grosorHalo: leerNumero(estilos, '--marcador-grosor-halo', 4),
    opacidadHalo: leerNumero(estilos, '--marcador-opacidad-halo', 0.35),
    opacidadRelleno: leerNumero(estilos, '--marcador-opacidad-relleno', 0.2),
    tiradorTamano: leerNumero(estilos, '--marcador-tirador-tamano', 8),
    tiradorOpacidad: leerNumero(estilos, '--marcador-tirador-opacidad', 0.55),
  };
}

export function useColoresMarcador(): ColoresMarcador {
  const { resolvedTheme } = useTheme();
  const [colores, setColores] = useState<ColoresMarcador>(leerColores);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setColores(leerColores());
    });

    return () => cancelAnimationFrame(id);
  }, [resolvedTheme]);

  return colores;
}

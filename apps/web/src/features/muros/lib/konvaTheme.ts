import { useEffect, useState } from 'react';
import { useTheme } from '@/components/theme/useTheme';
import type { TipoMarcador } from '@/services/types';

export interface ColoresMarcador {
  tipos: Record<TipoMarcador, string>;
  contorno: string;
  fondo: string;
  manoFillOpacity: number;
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
      final: leerToken(estilos, '--marcador-final', '#7C3AED'),
    },
    contorno: leerToken(estilos, '--marcador-contorno', '#0A0A0A'),
    fondo: leerToken(estilos, '--background', '#FFFFFF'),
    manoFillOpacity: leerNumero(estilos, '--marcador-mano-fill-opacity', 0.35),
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

import { useEffect, useState } from 'react';
import { useTheme } from '@/components/theme/useTheme';

export interface ColoresMarcador {
  trazo: string;
  halo: string;
}

function leerColores(): ColoresMarcador {
  const estilos = getComputedStyle(document.documentElement);

  return {
    trazo: estilos.getPropertyValue('--foreground').trim() || '#0A0A0A',
    halo: estilos.getPropertyValue('--background').trim() || '#FFFFFF',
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

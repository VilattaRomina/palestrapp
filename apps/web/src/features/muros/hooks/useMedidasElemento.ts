import { useEffect, useRef, useState } from 'react';

export function useMedidasElemento<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [medidas, setMedidas] = useState({ ancho: 0, alto: 0 });

  useEffect(() => {
    const elemento = ref.current;

    if (!elemento) {
      return;
    }

    const observador = new ResizeObserver((entradas) => {
      const entrada = entradas[0];

      if (entrada) {
        setMedidas({
          ancho: entrada.contentRect.width,
          alto: entrada.contentRect.height,
        });
      }
    });

    observador.observe(elemento);
    const rect = elemento.getBoundingClientRect();
    setMedidas({ ancho: rect.width, alto: rect.height });

    return () => observador.disconnect();
  }, []);

  return { ref, ...medidas };
}

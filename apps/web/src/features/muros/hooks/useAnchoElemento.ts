import { useEffect, useRef, useState } from 'react';

export function useAnchoElemento<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [ancho, setAncho] = useState(0);

  useEffect(() => {
    const elemento = ref.current;

    if (!elemento) {
      return;
    }

    const observador = new ResizeObserver((entradas) => {
      const entrada = entradas[0];

      if (entrada) {
        setAncho(entrada.contentRect.width);
      }
    });

    observador.observe(elemento);
    setAncho(elemento.getBoundingClientRect().width);

    return () => observador.disconnect();
  }, []);

  return { ref, ancho };
}

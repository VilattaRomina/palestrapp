import { useEffect, useState, type RefObject } from 'react';

export function useEnPantalla(
  ref: RefObject<Element | null>,
  diferido: boolean,
): boolean {
  const [visible, setVisible] = useState(!diferido);

  useEffect(() => {
    if (!diferido) {
      setVisible(true);
      return;
    }

    const elemento = ref.current;

    if (!elemento || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          setVisible(true);
          observador.disconnect();
        }
      },
      { rootMargin: '200px' },
    );

    observador.observe(elemento);

    return () => observador.disconnect();
  }, [ref, diferido]);

  return visible;
}

import { useEffect, useState } from 'react';

export function useImagen(url: string | undefined): HTMLImageElement | null {
  const [imagen, setImagen] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!url) {
      setImagen(null);
      return;
    }

    let vigente = true;
    const elemento = new window.Image();

    elemento.onload = () => {
      if (vigente) {
        setImagen(elemento);
      }
    };

    elemento.onerror = () => {
      if (vigente) {
        setImagen(null);
      }
    };

    elemento.src = url;

    return () => {
      vigente = false;
    };
  }, [url]);

  return imagen;
}

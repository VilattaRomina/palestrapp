import { esVideoUrl } from '@/lib/media';

interface EjercicioMediaProps {
  src: string;
  alt: string;
  className?: string;
  /**
   * Fuerza el tipo cuando la URL no permite inferirlo, por ejemplo en una
   * vista previa local creada con `URL.createObjectURL`.
   */
  esVideo?: boolean | undefined;
}

/**
 * Renderiza la media de un ejercicio. Los videos cortos (MP4/WebM) son el
 * formato recomendado por rendimiento: pesan mucho menos que un GIF y se
 * reproducen en loop, silenciados y en línea. Cualquier otra URL se muestra
 * como imagen (incluye GIF animado).
 */
export function EjercicioMedia({ src, alt, className, esVideo }: EjercicioMediaProps) {
  if (esVideo ?? esVideoUrl(src)) {
    return (
      <video
        src={src}
        className={className}
        aria-label={alt}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
      />
    );
  }

  return (
    <img src={src} alt={alt} loading="lazy" decoding="async" className={className} />
  );
}

import { fuerzaPassword, LONGITUD_MINIMA_PASSWORD } from '@/lib/passwords';
import { cn } from '@/lib/utils';

export interface FuerzaPasswordProps {
  /** Id del elemento: se enlaza al input con aria-describedby. */
  id: string;
  valor: string;
}

/**
 * Medidor de fortaleza de contraseña: tres segmentos + etiqueta en texto.
 * Nunca depende solo del color para comunicar el nivel.
 */
export function FuerzaPassword({ id, valor }: FuerzaPasswordProps) {
  const { puntos, nivel, etiqueta } = fuerzaPassword(valor);
  const activos = valor ? puntos : 0;

  return (
    <div id={id} className="flex flex-col gap-1">
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((indice) => (
          <span
            key={indice}
            className={cn(
              'h-1 flex-1 rounded-chip',
              indice < activos
                ? nivel === 'debil'
                  ? 'bg-destructive'
                  : 'bg-foreground'
                : 'bg-border',
            )}
          />
        ))}
      </div>
      <p className="text-caption text-muted-foreground">
        {valor ? `Fortaleza: ${etiqueta}` : `Mínimo ${LONGITUD_MINIMA_PASSWORD} caracteres`}
      </p>
    </div>
  );
}

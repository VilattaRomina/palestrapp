import { useId } from 'react';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import { useActualizacionPwa } from '../hooks/useActualizacionPwa';

export function AvisoActualizacion() {
  const tituloId = useId();
  const { visible, titulo, detalle, actualizando, descartar, actualizar } =
    useActualizacionPwa();

  if (!visible) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 pl-[calc(1rem+env(safe-area-inset-left))] pr-[calc(1rem+env(safe-area-inset-right))]">
      <section
        role="status"
        aria-live="polite"
        aria-labelledby={tituloId}
        className="pointer-events-auto mx-auto flex w-full max-w-md flex-col gap-3 rounded-card border border-border bg-surface p-4"
      >
        <div className="flex flex-col gap-1">
          <h2 id={tituloId} className="text-body font-medium text-foreground">
            {titulo}
          </h2>
          <p className="text-caption text-muted-foreground">{detalle}</p>
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={descartar}
            disabled={actualizando}
          >
            Después
          </Button>
          <Button
            type="button"
            size="sm"
            aria-busy={actualizando}
            onClick={() => {
              void actualizar();
            }}
          >
            {actualizando ? (
              <>
                <IconoCargando className="size-4" />
                Actualizando…
              </>
            ) : (
              'Actualizar'
            )}
          </Button>
        </div>
      </section>
    </div>
  );
}

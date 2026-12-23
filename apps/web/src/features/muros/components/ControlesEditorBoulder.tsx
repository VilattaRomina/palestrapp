import { Eye, EyeOff, SlidersHorizontal } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';

interface ControlesEditorBoulderProps {
  ocultandoMarcadores: boolean;
  onVerDetalles: () => void;
  onOcultarMarcadores: () => void;
  onMostrarMarcadores: () => void;
}

function esTeclaDeAccion(event: KeyboardEvent<HTMLButtonElement>): boolean {
  return event.key === ' ' || event.key === 'Enter';
}

export function ControlesEditorBoulder({
  ocultandoMarcadores,
  onVerDetalles,
  onOcultarMarcadores,
  onMostrarMarcadores,
}: ControlesEditorBoulderProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex items-end justify-between gap-2 pl-[calc(0.75rem+env(safe-area-inset-left))] pr-[calc(0.75rem+env(safe-area-inset-right))] pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <Button
        type="button"
        variant="outline"
        onClick={onVerDetalles}
        className="pointer-events-auto bg-background"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Detalles
      </Button>
      <Button
        type="button"
        variant="outline"
        aria-label="Mantener presionado para ver la foto sin marcadores"
        aria-pressed={ocultandoMarcadores}
        title="Mantené presionado para ver la foto sin marcadores"
        className="pointer-events-auto touch-none select-none bg-background"
        onPointerDown={onOcultarMarcadores}
        onPointerUp={onMostrarMarcadores}
        onPointerLeave={onMostrarMarcadores}
        onPointerCancel={onMostrarMarcadores}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (esTeclaDeAccion(event) && !event.repeat) {
            event.preventDefault();
            onOcultarMarcadores();
          }
        }}
        onKeyUp={(event) => {
          if (esTeclaDeAccion(event)) {
            onMostrarMarcadores();
          }
        }}
        onBlur={onMostrarMarcadores}
      >
        {ocultandoMarcadores ? (
          <EyeOff className="size-4" aria-hidden="true" />
        ) : (
          <Eye className="size-4" aria-hidden="true" />
        )}
        Ver sin marcadores
      </Button>
    </div>
  );
}

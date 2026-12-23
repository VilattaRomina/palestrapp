import { Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { TipoMarcador } from '@/services/types';
import { useColoresMarcador } from '../lib/konvaTheme';
import { TIPOS_MARCADOR } from '../lib/marcadores';
import { MarcadorPreview } from './MarcadorPreview';

interface PanelTipoMarcadorProps {
  tipoActivo: TipoMarcador | null;
  esBorrador: boolean;
  puedeEliminar: boolean;
  onElegir: (tipo: TipoMarcador) => void;
  onEliminar: () => void;
  onCerrar: () => void;
}

export function PanelTipoMarcador({
  tipoActivo,
  esBorrador,
  puedeEliminar,
  onElegir,
  onEliminar,
  onCerrar,
}: PanelTipoMarcadorProps) {
  const colores = useColoresMarcador();

  return (
    <section
      role="dialog"
      aria-labelledby="panel-tipo-marcador-titulo"
      className="absolute left-[calc(0.75rem+env(safe-area-inset-left))] right-[calc(0.75rem+env(safe-area-inset-right))] bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-card border border-border bg-background p-4"
    >
      <div className="mx-auto flex max-w-md flex-col gap-3">
        <div className="mx-auto h-1 w-10 rounded-full bg-border" aria-hidden="true" />
        <div className="flex items-center justify-between gap-2">
          <h2 id="panel-tipo-marcador-titulo" className="text-subtitle">
            {esBorrador ? 'Elegí el tipo de toma' : 'Editar marcador'}
          </h2>
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Cerrar panel de tipo"
            onClick={onCerrar}
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {TIPOS_MARCADOR.map(({ tipo, etiqueta }) => (
            <Button
              key={tipo}
              type="button"
              variant={tipoActivo === tipo ? 'default' : 'outline'}
              aria-pressed={tipoActivo === tipo}
              onClick={() => onElegir(tipo)}
              className="justify-start"
            >
              <MarcadorPreview tipo={tipo} colores={colores} className="-my-2" />
              <span>{etiqueta}</span>
            </Button>
          ))}
        </div>

        {!esBorrador ? (
          <Button
            type="button"
            variant="outline"
            onClick={onEliminar}
            disabled={!puedeEliminar}
            className="w-full text-destructive"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Eliminar marcador
          </Button>
        ) : null}
      </div>
    </section>
  );
}

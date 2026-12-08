import { Eye, EyeOff, Hand } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import type { TipoMarcador } from '@/services/types';
import type { HerramientaMarcador } from '../lib/editorMarcadores';
import { TIPOS_MARCADOR } from '../lib/marcadores';

const COLOR_POR_TIPO: Record<TipoMarcador, string> = {
  salida: 'bg-marcador-salida',
  mano: 'bg-marcador-mano',
  pie: 'bg-marcador-pie',
  final: 'bg-marcador-final',
};

interface BarraHerramientasMarcadorProps {
  herramienta: HerramientaMarcador;
  onElegirHerramienta: (herramienta: HerramientaMarcador) => void;
  ocultandoMarcadores: boolean;
  onOcultarMarcadores: () => void;
  onMostrarMarcadores: () => void;
}

function esTeclaDeAccion(event: KeyboardEvent<HTMLButtonElement>): boolean {
  return event.key === ' ' || event.key === 'Enter';
}

export function BarraHerramientasMarcador({
  herramienta,
  onElegirHerramienta,
  ocultandoMarcadores,
  onOcultarMarcadores,
  onMostrarMarcadores,
}: BarraHerramientasMarcadorProps) {
  const tipoActivo =
    herramienta === 'mover'
      ? null
      : (TIPOS_MARCADOR.find((item) => item.tipo === herramienta) ?? null);

  return (
    <section className="flex flex-col gap-3">
      <div
        role="toolbar"
        aria-label="Herramientas de marcadores"
        className="grid grid-cols-2 gap-2 sm:grid-cols-5"
      >
        <Button
          type="button"
          variant={herramienta === 'mover' ? 'default' : 'outline'}
          aria-pressed={herramienta === 'mover'}
          onClick={() => onElegirHerramienta('mover')}
        >
          <Hand className="size-4" aria-hidden="true" />
          Mover
        </Button>

        {TIPOS_MARCADOR.map(({ tipo, etiqueta }) => (
          <Button
            key={tipo}
            type="button"
            variant={herramienta === tipo ? 'default' : 'outline'}
            aria-pressed={herramienta === tipo}
            onClick={() => onElegirHerramienta(tipo)}
          >
            <span
              className={`size-3 rounded-full ring-1 ring-marcador-contorno ${COLOR_POR_TIPO[tipo]}`}
              aria-hidden="true"
            />
            {etiqueta}
          </Button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          {tipoActivo ? (
            <div
              className="flex flex-wrap items-center gap-2 rounded-field border border-border bg-surface px-3 py-2"
              role="status"
              aria-live="polite"
            >
              <p className="text-caption text-muted-foreground">
                Tocá la foto para colocar: <strong>{tipoActivo.etiqueta}</strong>
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onElegirHerramienta('mover')}
              >
                Cancelar
              </Button>
            </div>
          ) : (
            <p className="text-caption text-muted-foreground">
              Tocá un marcador para seleccionarlo y arrastrarlo. Usá un tipo para agregar uno nuevo.
            </p>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          aria-label="Mantener presionado para ver la foto sin marcadores"
          aria-pressed={ocultandoMarcadores}
          title="Mantené presionado para ver la foto sin marcadores"
          className="shrink-0 touch-none select-none self-end sm:self-auto"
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
    </section>
  );
}

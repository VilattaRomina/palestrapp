import { Check, MoreVertical } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { EstadoBoulder } from '../lib/boulders';

const ESTADOS: { valor: EstadoBoulder; etiqueta: string }[] = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'visible', etiqueta: 'Visibles' },
  { valor: 'oculto', etiqueta: 'Ocultos' },
  { valor: 'vencido', etiqueta: 'Vencidos' },
];

interface FiltroEstadoProps {
  seleccionado: EstadoBoulder;
  onChange: (estado: EstadoBoulder) => void;
}

export function FiltroEstado({ seleccionado, onChange }: FiltroEstadoProps) {
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const hayFiltro = seleccionado !== 'todos';

  useEffect(() => {
    if (!abierto) {
      return;
    }

    function alTocarFuera(event: PointerEvent) {
      if (contenedorRef.current && !contenedorRef.current.contains(event.target as Node)) {
        setAbierto(false);
      }
    }

    function alPresionarTecla(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setAbierto(false);
        contenedorRef.current?.querySelector('button')?.focus();
      }
    }

    document.addEventListener('pointerdown', alTocarFuera);
    document.addEventListener('keydown', alPresionarTecla);

    return () => {
      document.removeEventListener('pointerdown', alTocarFuera);
      document.removeEventListener('keydown', alPresionarTecla);
    };
  }, [abierto]);

  function elegir(estado: EstadoBoulder) {
    onChange(estado);
    setAbierto(false);
    contenedorRef.current?.querySelector('button')?.focus();
  }

  return (
    <div ref={contenedorRef} className="relative shrink-0">
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label="Filtrar por estado"
        aria-haspopup="menu"
        aria-expanded={abierto}
        className={cn(
          hayFiltro &&
            'border-primary bg-primary text-primary-foreground hover:bg-primary hover:opacity-90',
        )}
        onClick={() => setAbierto((actual) => !actual)}
      >
        <MoreVertical className="size-5" aria-hidden="true" />
      </Button>

      {abierto ? (
        <div
          role="menu"
          aria-label="Estado de los boulders"
          className="absolute right-0 top-full z-30 mt-2 w-48 rounded-card border border-border bg-background p-1"
        >
          <p className="px-3 py-1 text-caption text-muted-foreground">Estado</p>
          {ESTADOS.map(({ valor, etiqueta }) => {
            const esActual = seleccionado === valor;

            return (
              <button
                key={valor}
                type="button"
                role="menuitemradio"
                aria-checked={esActual}
                className={cn(
                  'flex min-h-touch w-full items-center justify-between gap-2 rounded-field px-3 text-left text-body text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset',
                  esActual && 'font-medium',
                )}
                onClick={() => elegir(valor)}
              >
                <span>{etiqueta}</span>
                {esActual ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

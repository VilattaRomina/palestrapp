import { MoreVertical, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface OpcionMenuAcciones {
  etiqueta: string;
  onClick: () => void;
  icono?: LucideIcon;
  disabled?: boolean;
}

interface MenuAccionesProps {
  etiqueta: string;
  opciones: OpcionMenuAcciones[];
  className?: string;
}

export function MenuAcciones({ etiqueta, opciones, className }: MenuAccionesProps) {
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);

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

  function elegir(opcion: OpcionMenuAcciones) {
    setAbierto(false);
    opcion.onClick();
  }

  return (
    <div ref={contenedorRef} className={cn('relative shrink-0', className)}>
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label={etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        className="h-touch w-touch"
        onClick={() => setAbierto((actual) => !actual)}
      >
        <MoreVertical className="size-5" aria-hidden="true" />
      </Button>

      {abierto ? (
        <div
          role="menu"
          aria-label={etiqueta}
          className="absolute right-0 top-full z-30 mt-1 w-48 rounded-card border border-border bg-background p-1"
        >
          {opciones.map((opcion) => {
            const Icono = opcion.icono;

            return (
              <button
                key={opcion.etiqueta}
                type="button"
                role="menuitem"
                disabled={opcion.disabled}
                className="flex min-h-touch w-full items-center gap-2 rounded-field px-3 text-left text-body text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-40"
                onClick={() => elegir(opcion)}
              >
                {Icono ? <Icono className="size-4 shrink-0" aria-hidden="true" /> : null}
                <span>{opcion.etiqueta}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

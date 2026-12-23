import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface PanelInferiorProps {
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
}

export function PanelInferior({ titulo, onCerrar, children }: PanelInferiorProps) {
  const tituloId = useId();
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const focoAnterior =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflowAnterior = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();

    function alPresionarTecla(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCerrar();
      }
    }

    document.addEventListener('keydown', alPresionarTecla);

    return () => {
      document.removeEventListener('keydown', alPresionarTecla);
      document.body.style.overflow = overflowAnterior;
      focoAnterior?.focus();
    };
  }, [onCerrar]);

  return (
    <div className="fixed inset-0 z-50">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-foreground/30"
        onClick={onCerrar}
      />
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
        className="absolute left-[calc(0.75rem+env(safe-area-inset-left))] right-[calc(0.75rem+env(safe-area-inset-right))] bottom-[calc(0.75rem+env(safe-area-inset-bottom))] mx-auto flex max-h-[calc(100dvh-1.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] max-w-md flex-col overflow-hidden rounded-card border border-border bg-background focus:outline-none"
      >
        <div className="flex shrink-0 flex-col gap-3 border-b border-border p-4">
          <div className="mx-auto h-1 w-10 rounded-full bg-border" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            <h2 id={tituloId} className="text-subtitle">
              {titulo}
            </h2>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Cerrar panel"
              onClick={onCerrar}
            >
              <X className="size-5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4">
          {children}
        </div>
      </section>
    </div>
  );
}

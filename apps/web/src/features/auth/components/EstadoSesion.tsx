import { AlertCircle } from 'lucide-react';
import { Cargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';

interface PantallaErrorProps {
  error: Error | null;
  onReintentar: () => void;
}

export function PantallaCargando() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background pl-[calc(1rem+env(safe-area-inset-left))] pr-[calc(1rem+env(safe-area-inset-right))] pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] text-foreground">
      <Cargando className="py-0" />
    </main>
  );
}

export function PantallaError({ error, onReintentar }: PantallaErrorProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background pl-[calc(1rem+env(safe-area-inset-left))] pr-[calc(1rem+env(safe-area-inset-right))] pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] text-foreground">
      <div
        role="alert"
        className="flex w-full max-w-sm flex-col gap-3 rounded-card border-2 border-foreground bg-surface p-4"
      >
        <div className="flex items-start gap-2">
          <AlertCircle className="mt-1 size-5 shrink-0" aria-hidden="true" />
          <p className="text-body">{error?.message ?? 'Ocurrió un error al cargar la sesión'}</p>
        </div>
        <Button type="button" variant="outline" onClick={onReintentar}>
          Reintentar
        </Button>
      </div>
    </main>
  );
}

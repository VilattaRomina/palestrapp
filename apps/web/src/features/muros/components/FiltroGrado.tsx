import type { Grado } from '@pale/shared';
import { cn } from '@/lib/utils';

interface FiltroGradoProps {
  grados: readonly Grado[];
  seleccionado: Grado | 'todos';
  onChange: (grado: Grado | 'todos') => void;
}

interface BotonFiltroProps {
  activo: boolean;
  onClick: () => void;
  children: string;
}

export function BotonFiltro({ activo, onClick, children }: BotonFiltroProps) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={cn(
        'min-h-touch shrink-0 rounded-chip border px-4 text-label font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        activo
          ? 'border-foreground bg-surface text-foreground'
          : 'border-border text-muted-foreground hover:bg-surface',
      )}
    >
      {children}
    </button>
  );
}

export function FiltroGrado({ grados, seleccionado, onChange }: FiltroGradoProps) {
  if (grados.length === 0) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label="Filtrar por grado"
      className="flex gap-2 overflow-x-auto pb-1"
    >
      <BotonFiltro activo={seleccionado === 'todos'} onClick={() => onChange('todos')}>
        Todos
      </BotonFiltro>
      {grados.map((grado) => (
        <BotonFiltro
          key={grado}
          activo={seleccionado === grado}
          onClick={() => onChange(grado)}
        >
          {grado}
        </BotonFiltro>
      ))}
    </div>
  );
}

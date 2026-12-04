import { cn } from '@/lib/utils';

export type VistaMuros = 'galeria' | 'boulders';

const OPCIONES: { valor: VistaMuros; etiqueta: string }[] = [
  { valor: 'galeria', etiqueta: 'Galería' },
  { valor: 'boulders', etiqueta: 'Boulders' },
];

interface SelectorVistaProps {
  vista: VistaMuros;
  onChange: (vista: VistaMuros) => void;
}

export function SelectorVista({ vista, onChange }: SelectorVistaProps) {
  return (
    <div
      role="group"
      aria-label="Vista de muros"
      className="flex gap-1 rounded-chip border border-border p-1"
    >
      {OPCIONES.map(({ valor, etiqueta }) => (
        <button
          key={valor}
          type="button"
          aria-pressed={vista === valor}
          onClick={() => onChange(valor)}
          className={cn(
            'min-h-touch flex-1 rounded-chip px-4 text-label font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            vista === valor
              ? 'bg-primary text-primary-foreground'
              : 'text-foreground hover:bg-surface',
          )}
        >
          {etiqueta}
        </button>
      ))}
    </div>
  );
}

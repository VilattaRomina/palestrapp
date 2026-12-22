import { cn } from '@/lib/utils';

type EstadoIndicadorPago = 'al-dia' | 'pendiente' | 'sin-pago';

interface IndicadorPagoProps {
  estado: EstadoIndicadorPago;
  className?: string;
}

const ETIQUETAS: Record<EstadoIndicadorPago, string> = {
  'al-dia': 'Al día',
  pendiente: 'Pendiente',
  'sin-pago': 'Sin pago',
};

export function IndicadorPago({ estado, className }: IndicadorPagoProps) {
  const alDia = estado === 'al-dia';

  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 text-label font-medium whitespace-nowrap',
        alDia ? 'text-foreground' : 'text-muted-foreground',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          alDia
            ? 'bg-foreground'
            : estado === 'pendiente'
              ? 'border border-muted-foreground'
              : 'border border-border',
        )}
      />
      {ETIQUETAS[estado]}
    </span>
  );
}

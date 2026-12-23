import { cn } from '@/lib/utils';

interface EstadoRutinaProps {
  activa: boolean;
}

export function EstadoRutina({ activa }: EstadoRutinaProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 text-caption font-medium whitespace-nowrap',
        activa ? 'text-foreground' : 'text-muted-foreground',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          activa ? 'bg-foreground' : 'border border-muted-foreground',
        )}
      />
      {activa ? 'Activa' : 'Inactiva'}
    </span>
  );
}

import { cn } from '@/lib/utils';

interface IconoCargandoProps {
  className?: string;
}

export function IconoCargando({ className }: IconoCargandoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0 animate-pulse motion-reduce:animate-none', className)}
    >
      <path d="M4 25V14L10.5 6L16 14L21.5 6L28 14V25" />
    </svg>
  );
}

interface CargandoProps {
  className?: string;
  etiqueta?: string;
}

export function Cargando({ className, etiqueta = 'Cargando…' }: CargandoProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex w-full items-center justify-center py-6 text-muted-foreground',
        className,
      )}
    >
      <IconoCargando className="size-7" />
      <span className="sr-only">{etiqueta}</span>
    </div>
  );
}

import { cn } from '@/lib/utils';

interface IconoCargandoProps {
  className?: string;
}

export function IconoCargando({ className }: IconoCargandoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0 animate-pulse motion-reduce:animate-none', className)}
    >
      <path d="M17.26 8.4a3.5 3.5 0 0 0-1.07-4.66 3.5 3.5 0 0 0-4.78 1.28l-4.75 8.23a4.25 4.25 0 0 0 1.56 5.8 4.25 4.25 0 0 0 5.8-1.55l.75-1.3m1-1.73 1.17-4.53" />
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

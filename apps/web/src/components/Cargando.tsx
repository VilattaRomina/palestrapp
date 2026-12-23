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
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
    >
      <path
        d="M3 26.5L10 6.5L15.5 17.5L21 10.5L29 26.5"
        pathLength={1}
        strokeDasharray={1}
        className="animate-[trazo-montana_1.6s_ease-in-out_infinite] motion-reduce:animate-none"
      />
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
      <IconoCargando className="size-10" />
      <span className="sr-only">{etiqueta}</span>
    </div>
  );
}

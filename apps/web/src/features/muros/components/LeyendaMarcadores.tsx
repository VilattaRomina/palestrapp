import { cn } from '@/lib/utils';
import { useColoresMarcador } from '../lib/konvaTheme';
import { TIPOS_MARCADOR } from '../lib/marcadores';
import { MarcadorPreview } from './MarcadorPreview';

interface LeyendaMarcadoresProps {
  className?: string;
}

export function LeyendaMarcadores({ className }: LeyendaMarcadoresProps) {
  const colores = useColoresMarcador();

  return (
    <ul
      className={cn('flex flex-wrap gap-x-4 gap-y-2', className)}
      aria-label="Leyenda de tipos de marcador"
    >
      {TIPOS_MARCADOR.map(({ tipo, etiqueta }) => (
        <li key={tipo} className="flex items-center gap-1.5 text-caption text-muted-foreground">
          <MarcadorPreview tipo={tipo} colores={colores} className="-my-2" />
          <span>{etiqueta}</span>
        </li>
      ))}
    </ul>
  );
}

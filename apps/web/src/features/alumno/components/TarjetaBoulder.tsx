import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import type { Boulder } from '@/services/types';

interface TarjetaBoulderProps {
  boulder: Pick<Boulder, 'id' | 'nombre' | 'grado'>;
}

export function TarjetaBoulder({ boulder }: TarjetaBoulderProps) {
  return (
    <Link
      to={`/alumno/boulders/${boulder.id}`}
      className="flex min-h-touch items-center gap-3 rounded-card border border-border px-4 py-3 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span className="min-w-0 flex-1 truncate text-body font-medium">{boulder.nombre}</span>
      <Badge variant="outline">{boulder.grado}</Badge>
    </Link>
  );
}

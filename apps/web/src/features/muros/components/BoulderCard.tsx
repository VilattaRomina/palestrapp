import type { Grado } from '@pale/shared';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { formatoFecha } from '@/lib/fecha';
import { cn } from '@/lib/utils';
import { estadoBoulder } from '../lib/boulders';
import { BoulderCanvas, type MarcadorVisible } from './BoulderCanvas';

interface BoulderCardData {
  id: string;
  nombre: string;
  grado: Grado;
  visible: boolean;
  fechaVencimiento?: string | undefined;
  marcadores: readonly MarcadorVisible[];
}

interface BoulderCardProps {
  boulder: BoulderCardData;
  muroId: string;
  fotoId: string;
  thumbUrl: string;
  fotoOrden: number;
  hoy: string;
  muroNombre?: string | undefined;
  diferido?: boolean;
}

const ETIQUETA_ESTADO = {
  visible: 'Visible',
  oculto: 'Oculto',
  vencido: 'Vencido',
} as const;

export function BoulderCard({
  boulder,
  muroId,
  fotoId,
  thumbUrl,
  fotoOrden,
  hoy,
  muroNombre,
  diferido = false,
}: BoulderCardProps) {
  const estado = estadoBoulder(boulder, hoy);

  return (
    <Link
      to={`/muros/${muroId}/fotos/${fotoId}/boulder/${boulder.id}`}
      className={cn(
        'flex items-center gap-3 rounded-card border border-border p-2 pr-3 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground',
        estado === 'oculto' && 'opacity-70',
      )}
    >
      <div className="w-24 shrink-0">
        <BoulderCanvas
          imagenUrl={thumbUrl}
          marcadores={boulder.marcadores}
          altoMaximo={96}
          diferido={diferido}
        />
      </div>
      <div className="min-w-0 flex-1">
        <span className="block truncate text-body font-medium">{boulder.nombre}</span>
        <span className="mt-1 flex flex-wrap items-center gap-2">
          <Badge variant="filled">{boulder.grado}</Badge>
          <Badge variant={estado === 'visible' ? 'outline' : estado === 'oculto' ? 'muted' : 'filled'}>
            {ETIQUETA_ESTADO[estado]}
          </Badge>
        </span>
        {muroNombre ? (
          <span className="mt-1 block truncate text-caption text-muted-foreground">
            {muroNombre} · Foto {fotoOrden + 1}
          </span>
        ) : null}
        {boulder.fechaVencimiento ? (
          <span className="mt-1 block text-caption text-muted-foreground">
            {estado === 'vencido' ? 'Venció el' : 'Vence el'}{' '}
            {formatoFecha(boulder.fechaVencimiento)}
          </span>
        ) : null}
      </div>
    </Link>
  );
}

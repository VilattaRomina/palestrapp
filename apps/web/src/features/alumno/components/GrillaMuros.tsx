import { Mountain } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MuroResumen } from '@/services/types';

interface GrillaMurosProps {
  muros: readonly MuroResumen[];
}

export function GrillaMuros({ muros }: GrillaMurosProps) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {muros.map((muro) => (
        <li key={muro.id}>
          <Link
            to={`/muros/${muro.id}`}
            className="flex flex-col gap-2 rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-card border border-border bg-surface">
              {muro.thumbUrl ? (
                <img
                  src={muro.thumbUrl}
                  alt={`Foto de ${muro.nombre}`}
                  className="size-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <Mountain className="size-8 text-muted-foreground" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-body font-medium">{muro.nombre}</p>
              <p className="text-caption text-muted-foreground">
                {muro.totalBoulders} {muro.totalBoulders === 1 ? 'boulder' : 'boulders'}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

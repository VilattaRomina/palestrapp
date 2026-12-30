import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-field bg-border/60 motion-reduce:animate-none',
        className,
      )}
    />
  );
}

interface EsqueletoProps {
  children: ReactNode;
  className?: string | undefined;
  etiqueta?: string;
}

export function Esqueleto({ children, className, etiqueta = 'Cargando…' }: EsqueletoProps) {
  return (
    <div role="status" aria-busy="true" className={cn('flex flex-col gap-3', className)}>
      {children}
      <span className="sr-only">{etiqueta}</span>
    </div>
  );
}

export function EsqueletoPantalla({ etiqueta = 'Cargando…' }: { etiqueta?: string }) {
  return (
    <Esqueleto etiqueta={etiqueta} className="flex-1 gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <Skeleton className="h-control w-full" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
      </div>
    </Esqueleto>
  );
}

interface EsqueletoListaProps {
  filas?: number;
  conAvatar?: boolean;
  etiqueta?: string;
  className?: string;
}

export function EsqueletoLista({
  filas = 4,
  conAvatar = false,
  etiqueta = 'Cargando…',
  className,
}: EsqueletoListaProps) {
  return (
    <Esqueleto etiqueta={etiqueta} className={className}>
      <div className="divide-y divide-border overflow-hidden rounded-card border border-border">
        {Array.from({ length: filas }, (_, indice) => (
          <div key={indice} className="flex min-h-touch items-center gap-3 p-3">
            {conAvatar ? <Skeleton className="size-12 shrink-0 rounded-full" /> : null}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-5 w-14 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </Esqueleto>
  );
}

interface EsqueletoTarjetasProps {
  tarjetas?: number;
  conMiniatura?: boolean;
  etiqueta?: string;
  className?: string;
}

export function EsqueletoTarjetas({
  tarjetas = 3,
  conMiniatura = false,
  etiqueta = 'Cargando…',
  className,
}: EsqueletoTarjetasProps) {
  return (
    <Esqueleto etiqueta={etiqueta} className={className}>
      <div className="flex flex-col gap-3">
        {Array.from({ length: tarjetas }, (_, indice) => (
          <div
            key={indice}
            className="flex items-center gap-3 rounded-card border border-border p-2 pr-3"
          >
            {conMiniatura ? (
              <Skeleton className="aspect-[4/3] w-24 shrink-0" />
            ) : null}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-12 rounded-chip" />
                <Skeleton className="h-5 w-16 rounded-chip" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Esqueleto>
  );
}

export function EsqueletoRutina({ etiqueta = 'Cargando rutina…' }: { etiqueta?: string }) {
  return (
    <Esqueleto etiqueta={etiqueta} className="gap-4">
      <Skeleton className="h-5 w-1/3" />
      <div className="flex flex-col gap-3">
        {[0, 1].map((indice) => (
          <div
            key={indice}
            className="flex flex-col gap-3 rounded-card border border-border p-4"
          >
            <Skeleton className="h-5 w-1/2" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((dato) => (
                <div key={dato} className="flex flex-col gap-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Esqueleto>
  );
}

export function EsqueletoFicha({
  etiqueta = 'Cargando ficha técnica…',
}: {
  etiqueta?: string;
}) {
  return (
    <Esqueleto etiqueta={etiqueta}>
      <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-6 w-1/2" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((indice) => (
            <div key={indice} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
      <Skeleton className="h-40 w-full rounded-card" />
    </Esqueleto>
  );
}

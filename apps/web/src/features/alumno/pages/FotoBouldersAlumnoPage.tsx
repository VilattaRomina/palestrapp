import type { Grado } from '@pale/shared';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BoulderCanvas } from '@/features/muros/components/BoulderCanvas';
import { EmptyState } from '@/features/muros/components/EmptyState';
import { ErrorBanner } from '@/features/muros/components/ErrorBanner';
import { PageHeader } from '@/features/muros/components/PageHeader';
import { useBoulders } from '@/features/muros/hooks/useBoulders';
import { useFotos, useMuro } from '@/features/muros/hooks/useMuros';
import { FiltroGrado } from '../components/FiltroGrado';
import { filtrarBoulders, gradosDisponibles } from '../lib/boulders';
import { mensajeError } from '../lib/errores';

export function FotoBouldersAlumnoPage() {
  const { muroId, fotoId } = useParams<{ muroId: string; fotoId: string }>();
  const muroIdSeguro = muroId ?? '';
  const fotoIdSeguro = fotoId ?? '';
  const muroQuery = useMuro(muroId);
  const fotosQuery = useFotos(muroId);
  const bouldersQuery = useBoulders(fotoId);
  const [grado, setGrado] = useState<Grado | 'todos'>('todos');
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);

  const foto = fotosQuery.data?.find((item) => item.id === fotoIdSeguro);
  const boulders = useMemo(() => bouldersQuery.data ?? [], [bouldersQuery.data]);
  const grados = useMemo(() => gradosDisponibles(boulders), [boulders]);
  const filtrados = useMemo(() => filtrarBoulders(boulders, grado), [boulders, grado]);
  const seleccionado = filtrados.find((boulder) => boulder.id === seleccionadoId);

  useEffect(() => {
    if (grado !== 'todos' && !grados.includes(grado)) {
      setGrado('todos');
    }
  }, [grado, grados]);

  useEffect(() => {
    if (filtrados.length === 0) {
      if (seleccionadoId !== null) {
        setSeleccionadoId(null);
      }

      return;
    }

    if (!seleccionadoId || !filtrados.some((boulder) => boulder.id === seleccionadoId)) {
      setSeleccionadoId(filtrados[0]?.id ?? null);
    }
  }, [filtrados, seleccionadoId]);

  const error = muroQuery.error ?? fotosQuery.error ?? bouldersQuery.error;
  const cargando =
    muroQuery.isPending || fotosQuery.isPending || bouldersQuery.isPending;

  if (cargando) {
    return (
      <Page>
        <PageHeader title="Boulders" backTo={`/muros/${muroIdSeguro}`} />
        <p className="text-body text-muted-foreground">Cargando boulders…</p>
      </Page>
    );
  }

  if (error) {
    return (
      <Page>
        <PageHeader title="Boulders" backTo={`/muros/${muroIdSeguro}`} />
        <ErrorBanner message={mensajeError(error)} />
      </Page>
    );
  }

  if (!foto) {
    return (
      <Page>
        <PageHeader title="Boulders" backTo={`/muros/${muroIdSeguro}`} />
        <EmptyState
          title="Foto no encontrada"
          description="El enlace no es válido o la foto ya no existe."
          action={
            <Button asChild>
              <Link to={`/muros/${muroIdSeguro}`}>Volver al muro</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Boulders"
        subtitle={muroQuery.data?.nombre ?? `Foto ${foto.orden + 1}`}
        backTo={`/muros/${muroIdSeguro}`}
      />

      <FiltroGrado grados={grados} seleccionado={grado} onChange={setGrado} />

      <BoulderCanvas imagenUrl={foto.url} marcadores={seleccionado?.marcadores ?? []} />

      {seleccionado ? (
        <div className="flex items-center gap-2">
          <Badge variant="filled">{seleccionado.grado}</Badge>
          <span className="text-body font-medium">{seleccionado.nombre}</span>
          {seleccionado.colorToma ? (
            <span className="text-caption text-muted-foreground">
              {seleccionado.colorToma}
            </span>
          ) : null}
        </div>
      ) : null}

      {boulders.length === 0 ? (
        <EmptyState
          title="Esta foto no tiene boulders"
          description="Tu profe todavía no los cargó."
        />
      ) : filtrados.length === 0 ? (
        <EmptyState
          title={`No hay boulders de ${grado}`}
          description="Probá con otro grado o mirá todos."
          action={
            <Button variant="outline" onClick={() => setGrado('todos')}>
              Ver todos
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
          {filtrados.map((boulder) => {
            const activo = boulder.id === seleccionadoId;

            return (
              <li key={boulder.id}>
                <button
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setSeleccionadoId(boulder.id)}
                  className={cn(
                    'flex min-h-touch w-full items-center gap-3 px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground',
                    activo ? 'bg-surface' : 'hover:bg-surface',
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body font-medium">
                      {boulder.nombre}
                    </span>
                    {boulder.colorToma ? (
                      <span className="block truncate text-caption text-muted-foreground">
                        {boulder.colorToma}
                      </span>
                    ) : null}
                  </span>
                  <Badge variant={activo ? 'filled' : 'outline'}>{boulder.grado}</Badge>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}

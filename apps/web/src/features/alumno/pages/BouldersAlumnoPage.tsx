import type { Grado } from '@pale/shared';
import { useEffect, useMemo, useState } from 'react';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { EsqueletoTarjetas } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { FiltroGrado } from '@/features/muros/components/FiltroGrado';
import { useBouldersDisponibles } from '@/features/muros/hooks/useBoulders';
import { filtrarPorGrado, gradosDisponibles } from '@/features/muros/lib/boulders';
import { TarjetaBoulder } from '../components/TarjetaBoulder';
import { mensajeError } from '../lib/errores';

const POR_PAGINA = 12;

export function BouldersAlumnoPage() {
  const bouldersQuery = useBouldersDisponibles();
  const [grado, setGrado] = useState<Grado | 'todos'>('todos');
  const [cantidad, setCantidad] = useState(POR_PAGINA);

  const boulders = useMemo(() => bouldersQuery.data ?? [], [bouldersQuery.data]);
  const grados = useMemo(() => gradosDisponibles(boulders), [boulders]);
  const filtrados = useMemo(() => filtrarPorGrado(boulders, grado), [boulders, grado]);

  useEffect(() => {
    setCantidad(POR_PAGINA);
  }, [grado]);

  useEffect(() => {
    if (grado !== 'todos' && !grados.includes(grado)) {
      setGrado('todos');
    }
  }, [grado, grados]);

  const visibles = filtrados.slice(0, cantidad);

  return (
    <Page>
      <header className="flex flex-col gap-1">
        <h1 className="text-display">Boulders</h1>
        <p className="text-body text-muted-foreground">Los boulders disponibles para probar.</p>
      </header>

      {bouldersQuery.isError ? <ErrorBanner message={mensajeError(bouldersQuery.error)} /> : null}

      {bouldersQuery.isError ? null : bouldersQuery.isPending ? (
        <EsqueletoTarjetas conMiniatura etiqueta="Cargando boulders…" />
      ) : boulders.length === 0 ? (
        <EmptyState
          title="Todavía no hay boulders disponibles"
          description="Cuando tu profe los cargue, van a aparecer acá."
        />
      ) : (
        <>
          <FiltroGrado grados={grados} seleccionado={grado} onChange={setGrado} />

          {filtrados.length === 0 ? (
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
            <>
              <ul className="flex flex-col gap-3">
                {visibles.map((boulder) => (
                  <li key={boulder.id}>
                    <TarjetaBoulder boulder={boulder} />
                  </li>
                ))}
              </ul>

              {filtrados.length > cantidad ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setCantidad((actual) => actual + POR_PAGINA)}
                >
                  Mostrar más
                </Button>
              ) : null}
            </>
          )}
        </>
      )}
    </Page>
  );
}

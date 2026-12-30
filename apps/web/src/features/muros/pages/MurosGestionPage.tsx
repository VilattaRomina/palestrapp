import { ChevronRight, Mountain, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Page } from '@/components/Page';
import { EsqueletoTarjetas } from '@/components/Skeleton';
import { Button } from '@/components/ui/button';
import { pluralizar } from '@/lib/plural';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { MuroForm } from '../components/MuroForm';
import { PageHeader } from '@/components/PageHeader';
import { useMurosResumen } from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';

export function MurosGestionPage() {
  const navigate = useNavigate();
  const murosQuery = useMurosResumen();
  const [creando, setCreando] = useState(false);
  const muros = murosQuery.data ?? [];

  return (
    <Page>
      <PageHeader
        title="Muros y fotos"
        subtitle={pluralizar(muros.length, 'muro', 'muros')}
        backTo="/boulders"
        actions={
          <Button size="icon" aria-label="Nuevo muro" onClick={() => setCreando(true)}>
            <Plus className="size-5" aria-hidden="true" />
          </Button>
        }
      />

      {creando ? (
        <MuroForm
          onGuardado={(muro) => {
            setCreando(false);
            void navigate(`/boulders/muros/${muro.id}`);
          }}
          onCancelar={() => setCreando(false)}
        />
      ) : null}

      {murosQuery.isPending ? (
        <EsqueletoTarjetas conMiniatura etiqueta="Cargando muros…" />
      ) : null}

      {murosQuery.isError ? <ErrorBanner message={mensajeError(murosQuery.error)} /> : null}

      {murosQuery.isSuccess && muros.length === 0 && !creando ? (
        <EmptyState
          title="Todavía no hay muros"
          description="Creá un muro y subí una o más fotos para marcar sus boulders."
          action={
            <Button onClick={() => setCreando(true)}>
              <Plus className="size-4" aria-hidden="true" />
              Nuevo muro
            </Button>
          }
        />
      ) : null}

      {muros.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {muros.map((muro) => (
            <li key={muro.id}>
              <Link
                to={`/boulders/muros/${muro.id}`}
                className="flex min-h-touch items-center gap-3 rounded-card border border-border p-2 pr-3 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              >
                <div className="aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-field border border-border bg-surface">
                  {muro.thumbUrl ? (
                    <img
                      src={muro.thumbUrl}
                      alt={`Foto de ${muro.nombre}`}
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <Mountain className="size-6 text-muted-foreground" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium">{muro.nombre}</span>
                  {muro.descripcion ? (
                    <span className="block truncate text-caption text-muted-foreground">
                      {muro.descripcion}
                    </span>
                  ) : null}
                  <span className="mt-1 block text-caption text-muted-foreground">
                    {pluralizar(muro.totalBoulders, 'boulder', 'boulders')}
                  </span>
                </div>
                <ChevronRight
                  className="size-5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </Page>
  );
}

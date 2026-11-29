import { ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { MuroForm } from '../components/MuroForm';
import { PageHeader } from '../components/PageHeader';
import { useMuros } from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';

export function MurosListPage() {
  const navigate = useNavigate();
  const murosQuery = useMuros();
  const [creando, setCreando] = useState(false);
  const muros = murosQuery.data ?? [];

  return (
    <Page>
      <PageHeader
        title="Muros"
        subtitle={`${muros.length} ${muros.length === 1 ? 'muro' : 'muros'}`}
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
            void navigate(`/muros/${muro.id}`);
          }}
          onCancelar={() => setCreando(false)}
        />
      ) : null}

      {murosQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando muros…</p>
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
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
          {muros.map((muro) => (
            <li key={muro.id}>
              <Link
                to={`/muros/${muro.id}`}
                className="flex min-h-touch items-center gap-3 p-3 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium">{muro.nombre}</span>
                  {muro.descripcion ? (
                    <span className="block truncate text-caption text-muted-foreground">
                      {muro.descripcion}
                    </span>
                  ) : null}
                </span>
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

import { Link, useParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/muros/components/EmptyState';
import { ErrorBanner } from '@/features/muros/components/ErrorBanner';
import { PageHeader } from '@/features/muros/components/PageHeader';
import { useFotos, useMuro } from '@/features/muros/hooks/useMuros';
import { mensajeError } from '../lib/errores';

export function MuroAlumnoPage() {
  const { muroId } = useParams<{ muroId: string }>();
  const muroQuery = useMuro(muroId);
  const fotosQuery = useFotos(muroId);
  const muro = muroQuery.data;

  if (muroQuery.isPending) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/muros" />
        <p className="text-body text-muted-foreground">Cargando muro…</p>
      </Page>
    );
  }

  if (muroQuery.isError) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/muros" />
        <ErrorBanner message={mensajeError(muroQuery.error)} />
      </Page>
    );
  }

  if (!muro) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/muros" />
        <EmptyState
          title="Muro no encontrado"
          description="El enlace no es válido o el muro ya no está disponible."
          action={
            <Button asChild>
              <Link to="/muros">Volver a muros</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  const fotos = fotosQuery.data ?? [];

  return (
    <Page>
      <PageHeader title={muro.nombre} subtitle={muro.descripcion} backTo="/muros" />

      <section className="flex flex-col gap-3">
        <h2 className="text-subtitle">Fotos</h2>

        {fotosQuery.isPending ? (
          <p className="text-body text-muted-foreground">Cargando fotos…</p>
        ) : null}

        {fotosQuery.isError ? <ErrorBanner message={mensajeError(fotosQuery.error)} /> : null}

        {fotosQuery.isSuccess && fotos.length === 0 ? (
          <EmptyState
            title="El muro todavía no tiene fotos"
            description="Cuando tu profe las suba, vas a poder ver los boulders."
          />
        ) : null}

        {fotos.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fotos.map((foto) => (
              <li key={foto.id}>
                <Link
                  to={`/muros/${muro.id}/fotos/${foto.id}`}
                  className="flex flex-col overflow-hidden rounded-card border border-border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                >
                  <img
                    src={foto.thumbUrl}
                    alt={`Foto ${foto.orden + 1} de ${muro.nombre}`}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                  <span className="flex min-h-touch items-center px-3 text-label">
                    Foto {foto.orden + 1}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </Page>
  );
}

import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EsqueletoPantalla } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { LeyendaMarcadores } from '@/features/muros/components/LeyendaMarcadores';
import { PageHeader } from '@/components/PageHeader';
import { VisorBoulder } from '@/features/muros/components/VisorBoulder';
import { useBoulder } from '@/features/muros/hooks/useBoulders';
import { mensajeError } from '../lib/errores';

export function BoulderAlumnoDetallePage() {
  const { boulderId } = useParams<{ boulderId: string }>();
  const boulderQuery = useBoulder(boulderId);
  const boulder = boulderQuery.data;

  if (boulderQuery.isPending) {
    return (
      <Page>
        <PageHeader title="Boulder" backTo="/alumno/boulders" />
        <EsqueletoPantalla etiqueta="Cargando boulder…" />
      </Page>
    );
  }

  if (boulderQuery.isError) {
    return (
      <Page>
        <PageHeader title="Boulder" backTo="/alumno/boulders" />
        <ErrorBanner message={mensajeError(boulderQuery.error)} />
      </Page>
    );
  }

  if (!boulder) {
    return (
      <Page>
        <PageHeader title="Boulder" backTo="/alumno/boulders" />
        <EmptyState
          title="Boulder no encontrado"
          description="Puede haberse ocultado, vencido o eliminado."
          action={
            <Button asChild variant="outline">
              <Link to="/alumno/boulders">Volver a boulders</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  return (
    <main className="fixed inset-0 z-50 overflow-hidden bg-background text-foreground">
      <VisorBoulder imagenUrl={boulder.url} marcadores={boulder.marcadores} />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-start gap-2 pl-[calc(0.75rem+env(safe-area-inset-left))] pr-[calc(0.75rem+env(safe-area-inset-right))] pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3">
        <Button
          asChild
          variant="outline"
          size="icon"
          aria-label="Volver"
          className="pointer-events-auto shrink-0 bg-background"
        >
          <Link to="/alumno/boulders">
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Link>
        </Button>
        <div className="pointer-events-auto min-w-0 flex-1 rounded-card border border-border bg-background px-3 py-2">
          <div className="flex items-start gap-2">
            <h1 className="min-w-0 flex-1 text-balance text-subtitle">{boulder.nombre}</h1>
            <Badge variant="outline" className="shrink-0">
              {boulder.grado}
            </Badge>
          </div>
        </div>
      </header>

      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-40 pl-[calc(0.75rem+env(safe-area-inset-left))] pr-[calc(0.75rem+env(safe-area-inset-right))] pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto mx-auto max-w-md rounded-card border border-border bg-background p-3">
          <LeyendaMarcadores className="grid grid-cols-2 gap-x-4 gap-y-2" />
        </div>
      </footer>
    </main>
  );
}

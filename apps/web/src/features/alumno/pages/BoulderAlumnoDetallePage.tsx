import { Link, useParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BoulderCanvas } from '@/features/muros/components/BoulderCanvas';
import { EmptyState } from '@/features/muros/components/EmptyState';
import { ErrorBanner } from '@/features/muros/components/ErrorBanner';
import { LeyendaMarcadores } from '@/features/muros/components/LeyendaMarcadores';
import { PageHeader } from '@/features/muros/components/PageHeader';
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
        <p className="text-body text-muted-foreground">Cargando boulder…</p>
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
            <Button asChild>
              <Link to="/alumno/boulders">Volver a boulders</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title={boulder.nombre} backTo="/alumno/boulders" />

      <div className="flex items-center gap-2">
        <Badge variant="filled">{boulder.grado}</Badge>
      </div>

      <BoulderCanvas imagenUrl={boulder.url} marcadores={boulder.marcadores} zoom />

      <LeyendaMarcadores />
    </Page>
  );
}

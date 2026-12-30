import { Link, useParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { EsqueletoRutina } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { PageHeader } from '@/components/PageHeader';
import { BotonAsistenciaAlumno } from '../components/BotonAsistenciaAlumno';
import { TarjetaRutina } from '../components/TarjetaRutina';
import { useMiRutinaDetalle } from '../hooks/useMisRutinas';
import { esRutinaNoEncontrada } from '../lib/rutinas';
import { mensajeError } from '../lib/errores';

export function RutinaDetallePage() {
  const { rutinaId } = useParams<{ rutinaId: string }>();
  const query = useMiRutinaDetalle(rutinaId);

  if (query.isPending) {
    return (
      <Page>
        <PageHeader title="Rutina" backTo="/rutina" />
        <EsqueletoRutina etiqueta="Cargando tu rutina…" />
      </Page>
    );
  }

  if (query.isError) {
    if (esRutinaNoEncontrada(query.error)) {
      return (
        <Page>
          <PageHeader title="Rutina" backTo="/rutina" />
          <EmptyState
            title="No encontramos tu rutina"
            description="Puede haberse desactivado o eliminado."
            action={
              <Button asChild>
                <Link to="/rutina">Volver a tus rutinas</Link>
              </Button>
            }
          />
        </Page>
      );
    }

    return (
      <Page>
        <PageHeader title="Rutina" backTo="/rutina" />
        <ErrorBanner message={mensajeError(query.error)} />
      </Page>
    );
  }

  const rutina = query.data;

  if (!rutina) {
    return (
      <Page>
        <PageHeader title="Rutina" backTo="/rutina" />
        <EmptyState
          title="No encontramos tu rutina"
          description="Puede haberse desactivado o eliminado."
          action={
            <Button asChild>
              <Link to="/rutina">Volver a tus rutinas</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title={rutina.rutina.nombre} backTo="/rutina" />
      <div className="flex flex-col gap-4">
        <BotonAsistenciaAlumno rutinaId={rutina.rutina.id} />
        <TarjetaRutina rutina={rutina} mostrarNotas />
      </div>
    </Page>
  );
}

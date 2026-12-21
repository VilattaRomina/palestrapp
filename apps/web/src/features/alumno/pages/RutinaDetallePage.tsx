import { Link, useParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/muros/components/EmptyState';
import { ErrorBanner } from '@/features/muros/components/ErrorBanner';
import { PageHeader } from '@/features/muros/components/PageHeader';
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
        <p className="text-body text-muted-foreground">Cargando tu rutina…</p>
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
        <TarjetaRutina rutina={rutina} mostrarNotas />
        <BotonAsistenciaAlumno rutinaId={rutina.rutina.id} />
      </div>
    </Page>
  );
}

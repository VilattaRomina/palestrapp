import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { TarjetaRutina } from '@/features/alumno/components/TarjetaRutina';
import { mensajeError } from '@/features/alumnos/lib/errores';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { useRutinaDetalle } from '../hooks/useRutinas';

export function RutinaVistaPage() {
  const { rutinaId } = useParams<{ rutinaId: string }>();
  const navigate = useNavigate();
  const query = useRutinaDetalle(rutinaId);
  const alumnoId = query.data?.rutina.alumnoId;
  const volverA = alumnoId ? `/alumnos/${alumnoId}` : '/alumnos';

  return (
    <PageContainer>
      <PageHeader
        title="Vista del alumno"
        {...(query.data ? { subtitle: query.data.rutina.nombre } : {})}
        backTo={volverA}
        actions={
          alumnoId ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void navigate(`/rutinas/${rutinaId ?? ''}`)}
            >
              Editar
            </Button>
          ) : null
        }
      />

      {query.isPending ? (
        <p className="text-body text-muted-foreground">Cargando rutina…</p>
      ) : null}

      {query.isError ? <ErrorBanner message={mensajeError(query.error)} /> : null}

      {query.isSuccess ? <TarjetaRutina rutina={query.data} mostrarNotas /> : null}
    </PageContainer>
  );
}

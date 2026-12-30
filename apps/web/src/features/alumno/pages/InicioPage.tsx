import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Esqueleto, Skeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { useSesion } from '@/features/auth/useSesion';
import { BotonAsistenciaAlumno } from '../components/BotonAsistenciaAlumno';
import { TarjetaClases } from '../components/TarjetaClases';
import { TarjetaPago } from '../components/TarjetaPago';
import { TarjetaRutina } from '../components/TarjetaRutina';
import { useMiEstado } from '../hooks/useMiEstado';
import { useMiRutina } from '../hooks/useMiRutina';
import { mensajeError } from '../lib/errores';

export function InicioPage() {
  const { usuario } = useSesion();
  const estadoQuery = useMiEstado(usuario?.id);
  const estado = estadoQuery.data ?? null;
  const rutinaQuery = useMiRutina(estado?.id);

  if (!usuario) {
    return null;
  }

  const error = estadoQuery.error ?? rutinaQuery.error;

  return (
    <Page>
      <header>
        <h1 className="text-display">Hola, {usuario.nombre}</h1>
      </header>

      {error ? <ErrorBanner message={mensajeError(error)} /> : null}

      {estadoQuery.isError ? null : estadoQuery.isPending ? (
        <Esqueleto etiqueta="Cargando tu estado…">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Skeleton className="h-24 w-full rounded-card" />
            <Skeleton className="h-24 w-full rounded-card" />
          </div>
          <Skeleton className="h-40 w-full rounded-card" />
        </Esqueleto>
      ) : estado ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TarjetaClases
              restantes={estado.clasesRestantes}
              total={estado.clasesPorPeriodo}
            />
            <TarjetaPago
              alDia={estado.alDia}
              estado={estado.estadoPeriodoVigente}
              periodo={estado.periodoVigente}
            />
          </div>

          <TarjetaRutina
            rutina={rutinaQuery.data ?? null}
            cargando={rutinaQuery.isPending}
            error={rutinaQuery.isError}
            limite={3}
          />

          {rutinaQuery.isSuccess && rutinaQuery.data === null ? (
            <BotonAsistenciaAlumno />
          ) : null}
        </>
      ) : (
        <EmptyState
          title="No encontramos tu ficha"
          description="Pedile a tu profe que revise tu acceso."
        />
      )}

      <section className="flex flex-col gap-3" aria-labelledby="boulders-titulo">
        <h2 id="boulders-titulo" className="text-subtitle">
          Boulders
        </h2>

        <Link
          to="/alumno/boulders"
          className="flex min-h-touch items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-body font-medium">Boulders disponibles</span>
            <span className="text-caption text-muted-foreground">
              Mirá los boulders para probar en el muro.
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      </section>
    </Page>
  );
}

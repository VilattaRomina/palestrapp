import { Link } from 'react-router-dom';
import { Page } from '@/components/Page';
import { EmptyState } from '@/features/muros/components/EmptyState';
import { ErrorBanner } from '@/features/muros/components/ErrorBanner';
import { useMurosResumen } from '@/features/muros/hooks/useMuros';
import { useSesion } from '@/features/auth/useSesion';
import { GrillaMuros } from '../components/GrillaMuros';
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
  const murosQuery = useMurosResumen();

  if (!usuario) {
    return null;
  }

  const muros = murosQuery.data ?? [];
  const error = estadoQuery.error ?? rutinaQuery.error ?? murosQuery.error;

  return (
    <Page>
      <header className="flex flex-col gap-1">
        <p className="text-caption text-muted-foreground">Bienvenida</p>
        <h1 className="text-display">Hola, {usuario.nombre}</h1>
      </header>

      {error ? <ErrorBanner message={mensajeError(error)} /> : null}

      {estadoQuery.isError ? null : estadoQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando tu estado…</p>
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
        </>
      ) : (
        <EmptyState
          title="No encontramos tu ficha"
          description="Pedile a tu profe que revise tu acceso."
        />
      )}

      <section className="flex flex-col gap-3" aria-labelledby="muros-titulo">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="muros-titulo" className="text-subtitle">
            Muros disponibles
          </h2>
          <Link
            to="/muros"
            className="text-label underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
          >
            Ver todos
          </Link>
        </div>

        {murosQuery.isError ? null : murosQuery.isPending ? (
          <p className="text-body text-muted-foreground">Cargando muros…</p>
        ) : muros.length === 0 ? (
          <EmptyState
            title="Todavía no hay muros"
            description="Cuando tu profe los cargue, van a aparecer acá."
          />
        ) : (
          <GrillaMuros muros={muros} />
        )}
      </section>
    </Page>
  );
}

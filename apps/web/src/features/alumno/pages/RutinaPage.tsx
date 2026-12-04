import { Page } from '@/components/Page';
import { EmptyState } from '@/features/muros/components/EmptyState';
import { ErrorBanner } from '@/features/muros/components/ErrorBanner';
import { useSesion } from '@/features/auth/useSesion';
import { TarjetaRutina } from '../components/TarjetaRutina';
import { useMiEstado } from '../hooks/useMiEstado';
import { useMiRutina } from '../hooks/useMiRutina';
import { mensajeError } from '../lib/errores';

export function RutinaPage() {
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
      <h1 className="text-display">{rutinaQuery.data?.rutina.nombre ?? 'Tu rutina'}</h1>

      {error ? <ErrorBanner message={mensajeError(error)} /> : null}

      {estadoQuery.isError ? null : estadoQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando tu rutina…</p>
      ) : !estado ? (
        <EmptyState
          title="No encontramos tu ficha"
          description="Pedile a tu profe que revise tu acceso."
        />
      ) : rutinaQuery.isError ? null : rutinaQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando tu rutina…</p>
      ) : rutinaQuery.data ? (
        <TarjetaRutina rutina={rutinaQuery.data} mostrarEncabezado={false} mostrarNotas />
      ) : (
        <EmptyState
          title="Todavía no tenés rutina"
          description="Tu profe la va a cargar cuando esté lista."
        />
      )}
    </Page>
  );
}

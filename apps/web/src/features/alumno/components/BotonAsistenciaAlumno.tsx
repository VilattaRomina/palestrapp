import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconoCargando } from '@/components/Cargando';
import { Skeleton } from '@/components/Skeleton';
import { ErrorBanner } from '@/components/ErrorBanner';
import { useSesion } from '@/features/auth/useSesion';
import { mensajeErrorAsistencia } from '../lib/asistencia';
import { mensajeError } from '../lib/errores';
import { useMiEstado } from '../hooks/useMiEstado';
import { useRegistrarMiAsistencia } from '../hooks/useRegistrarMiAsistencia';

interface BotonAsistenciaAlumnoProps {
  rutinaId?: string;
  texto?: string;
}

export function BotonAsistenciaAlumno({
  rutinaId,
  texto = 'Registrar mi asistencia de hoy',
}: BotonAsistenciaAlumnoProps) {
  const { usuario } = useSesion();
  const estadoQuery = useMiEstado(usuario?.id);
  const registrar = useRegistrarMiAsistencia(usuario?.id);
  const estado = estadoQuery.data ?? null;
  const registrada = estado?.asistioHoy ?? false;
  const sinClasesRestantes = registrada && estado?.clasesRestantes === 0;
  const deshabilitado = !estado || registrada || registrar.isPending;

  const cargandoEstado = estadoQuery.isPending;
  let etiqueta = texto;

  if (registrar.isPending) {
    etiqueta = 'Registrando…';
  } else if (registrada) {
    etiqueta = 'Asistencia de hoy registrada';
  }

  return (
    <div className="flex flex-col gap-2">
      {estadoQuery.isError ? (
        <ErrorBanner message={mensajeError(estadoQuery.error)} />
      ) : null}
      {registrar.isError ? (
        <ErrorBanner message={mensajeErrorAsistencia(registrar.error)} />
      ) : null}

      <Button
        type="button"
        className="w-full"
        disabled={deshabilitado}
        aria-busy={cargandoEstado || registrar.isPending}
        onClick={() => {
          registrar.mutate(rutinaId ? { rutinaId } : {});
        }}
      >
        {cargandoEstado ? (
          <>
            <Skeleton className="h-4 w-32" />
            <span className="sr-only">Cargando…</span>
          </>
        ) : (
          <>
            {registrar.isPending ? (
              <IconoCargando className="size-4" />
            ) : (
              <Check className="size-4" aria-hidden="true" />
            )}
            {etiqueta}
          </>
        )}
      </Button>

      {!registrada && !estadoQuery.isPending ? (
        <p className="text-caption text-muted-foreground">
          Se registra tu asistencia de hoy, una sola vez por día.
        </p>
      ) : null}

      {sinClasesRestantes ? (
        <p
          role="status"
          className="rounded-card border border-border bg-surface p-3 text-body text-foreground"
        >
          No te quedan clases restantes este período. Tu asistencia quedó registrada.
        </p>
      ) : null}
    </div>
  );
}

import type { ReactNode } from 'react';
import { Page } from '@/components/Page';
import { EmptyState } from '@/features/muros/components/EmptyState';
import { ErrorBanner } from '@/features/muros/components/ErrorBanner';
import { useSesion } from '@/features/auth/useSesion';
import { BotonAsistenciaAlumno } from '../components/BotonAsistenciaAlumno';
import { TarjetaRutina } from '../components/TarjetaRutina';
import { TarjetaRutinaResumen } from '../components/TarjetaRutinaResumen';
import { useMiEstado } from '../hooks/useMiEstado';
import { useMiRutinaDetalle, useMisRutinas } from '../hooks/useMisRutinas';
import { esRutinaNoEncontrada, vistaRutinas } from '../lib/rutinas';
import { mensajeError } from '../lib/errores';

export function RutinaPage() {
  const { usuario } = useSesion();
  const estadoQuery = useMiEstado(usuario?.id);
  const estado = estadoQuery.data ?? null;
  const rutinasQuery = useMisRutinas(estado?.id);
  const vista = rutinasQuery.data ? vistaRutinas(rutinasQuery.data) : null;
  const detalleQuery = useMiRutinaDetalle(
    vista?.tipo === 'unica' ? vista.rutina.id : undefined,
  );

  if (!usuario) {
    return null;
  }

  const detalleNoEncontrada =
    detalleQuery.isError && esRutinaNoEncontrada(detalleQuery.error);
  const error =
    estadoQuery.error ??
    rutinasQuery.error ??
    (detalleQuery.isError && !detalleNoEncontrada ? detalleQuery.error : null);

  const titulo = vista?.tipo === 'unica' ? vista.rutina.nombre : 'Tu rutina';
  let contenido: ReactNode;

  if (estadoQuery.isError || rutinasQuery.isError) {
    contenido = null;
  } else if (estadoQuery.isPending) {
    contenido = <p className="text-body text-muted-foreground">Cargando tu rutina…</p>;
  } else if (!estado) {
    contenido = (
      <EmptyState
        title="No encontramos tu ficha"
        description="Pedile a tu profe que revise tu acceso."
      />
    );
  } else if (rutinasQuery.isPending || !vista) {
    contenido = <p className="text-body text-muted-foreground">Cargando tu rutina…</p>;
  } else if (vista.tipo === 'vacio') {
    contenido = (
      <EmptyState
        title="Todavía no tenés rutina"
        description="Tu profe la va a cargar cuando esté lista."
      />
    );
  } else if (vista.tipo === 'lista') {
    contenido = (
      <div className="flex flex-col gap-3">
        <p className="text-body text-muted-foreground">Elegí una rutina para verla completa.</p>
        {vista.rutinas.map((rutina) => (
          <TarjetaRutinaResumen key={rutina.id} rutina={rutina} />
        ))}
      </div>
    );
  } else if (detalleQuery.isPending) {
    contenido = <p className="text-body text-muted-foreground">Cargando tu rutina…</p>;
  } else if (detalleNoEncontrada || !detalleQuery.data) {
    contenido = (
      <EmptyState
        title="No encontramos tu rutina"
        description="Puede haberse desactivado o eliminado."
      />
    );
  } else {
    contenido = (
      <div className="flex flex-col gap-4">
        <TarjetaRutina rutina={detalleQuery.data} mostrarEncabezado={false} mostrarNotas />
        <BotonAsistenciaAlumno rutinaId={detalleQuery.data.rutina.id} />
      </div>
    );
  }

  return (
    <Page>
      <h1 className="text-display">{titulo}</h1>

      {error ? <ErrorBanner message={mensajeError(error)} /> : null}

      {contenido}
    </Page>
  );
}

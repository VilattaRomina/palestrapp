import { ChevronDown, Plus } from 'lucide-react';
import { useState } from 'react';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { EsqueletoFicha } from '@/components/Skeleton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Medicion } from '@/services/types';
import { ErrorBanner } from '@/components/ErrorBanner';
import { FormularioMedicion } from './FormularioMedicion';
import { GraficoRelacion } from './GraficoRelacion';
import { HistorialMediciones } from './HistorialMediciones';
import { UltimoRegistro } from './UltimoRegistro';
import { useEliminarMedicion, useMediciones } from '../hooks/useMediciones';
import { mensajeError } from '../lib/errores';
import { formatearFecha, ultimoRegistro } from '../lib/ficha';

interface FichaTecnicaProps {
  alumnoId: string;
  editable?: boolean;
}

type FormularioAbierto =
  | { modo: 'crear' }
  | { modo: 'editar'; medicion: Medicion }
  | null;

export function FichaTecnica({ alumnoId, editable = false }: FichaTecnicaProps) {
  const fichaQuery = useMediciones(alumnoId);
  const eliminarMedicion = useEliminarMedicion();
  const [formulario, setFormulario] = useState<FormularioAbierto>(null);
  const [eliminando, setEliminando] = useState<Medicion | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [historialAbierto, setHistorialAbierto] = useState(false);

  const mediciones = fichaQuery.data?.mediciones ?? [];
  const ultimo = ultimoRegistro(mediciones);

  function cerrarFormulario() {
    setFormulario(null);
    setErrorAccion(null);
  }

  async function confirmarEliminar() {
    if (!eliminando) {
      return;
    }

    setErrorAccion(null);

    try {
      await eliminarMedicion.mutateAsync({ id: eliminando.id, alumnoId });
      if (formulario?.modo === 'editar' && formulario.medicion.id === eliminando.id) {
        setFormulario(null);
      }
      setEliminando(null);
    } catch (error) {
      setEliminando(null);
      setErrorAccion(mensajeError(error));
    }
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="ficha-tecnica-titulo">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="ficha-tecnica-titulo" className="text-subtitle">
            Ficha técnica
          </h2>
          <p className="text-caption text-muted-foreground">
            {editable
              ? 'Registros de fuerza y peso del alumno.'
              : 'Tus registros de fuerza y peso.'}
          </p>
        </div>

        {editable && !formulario ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setErrorAccion(null);
              setFormulario({ modo: 'crear' });
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Agregar registro
          </Button>
        ) : null}
      </div>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      {fichaQuery.isPending ? (
        <EsqueletoFicha etiqueta="Cargando ficha técnica…" />
      ) : null}

      {fichaQuery.isError ? (
        <ErrorBanner message={mensajeError(fichaQuery.error)} />
      ) : null}

      {fichaQuery.data ? (
        <>
          {formulario && editable ? (
            <FormularioMedicion
              key={formulario.modo === 'editar' ? formulario.medicion.id : 'nueva'}
              alumnoId={alumnoId}
              medicion={
                formulario.modo === 'editar' ? formulario.medicion : undefined
              }
              onCerrar={cerrarFormulario}
            />
          ) : null}

          {mediciones.length === 0 && !formulario ? (
            <p className="text-body text-muted-foreground">
              Todavía no hay mediciones registradas.
            </p>
          ) : null}

          {ultimo ? <UltimoRegistro medicion={ultimo} /> : null}

          {mediciones.length > 0 ? (
            <section className="flex flex-col gap-2" aria-labelledby="evolucion-titulo">
              <h3 id="evolucion-titulo" className="text-label text-foreground">
                Evolución
              </h3>
              <GraficoRelacion mediciones={mediciones} />
            </section>
          ) : null}

          {mediciones.length > 0 ? (
            <section className="flex flex-col gap-2" aria-labelledby="historial-titulo">
              <h3 id="historial-titulo" className="text-label text-foreground">
                <button
                  type="button"
                  aria-expanded={historialAbierto}
                  aria-controls="historial-mediciones"
                  className="flex min-h-touch w-full items-center justify-between gap-2 rounded-card border border-border bg-surface px-3 text-left text-label text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  onClick={() => setHistorialAbierto((actual) => !actual)}
                >
                  <span>Historial</span>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 text-muted-foreground transition-transform',
                      historialAbierto && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              {historialAbierto ? (
                <div id="historial-mediciones">
                  <HistorialMediciones
                    mediciones={mediciones}
                    editable={editable}
                    onEditar={(medicion) => {
                      setErrorAccion(null);
                      setFormulario({ modo: 'editar', medicion });
                    }}
                    onEliminar={(medicion) => {
                      setErrorAccion(null);
                      setEliminando(medicion);
                    }}
                  />
                </div>
              ) : null}
            </section>
          ) : null}
        </>
      ) : null}

      <ConfirmacionDialog
        open={Boolean(eliminando)}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setEliminando(null);
          }
        }}
        titulo="Eliminar registro"
        descripcion={
          eliminando
            ? `Se eliminará el registro del ${formatearFecha(eliminando.fecha)}. No se puede deshacer.`
            : ''
        }
        textoConfirmar="Eliminar"
        pendiente={eliminarMedicion.isPending}
        confirmar={() => {
          void confirmarEliminar();
        }}
      />
    </section>
  );
}

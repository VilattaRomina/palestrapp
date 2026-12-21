import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { Button } from '@/components/ui/button';
import type { Medicion } from '@/services/types';
import { ErrorBanner } from './ErrorBanner';
import { FormularioMedicion } from './FormularioMedicion';
import { GraficoEvolucion } from './GraficoEvolucion';
import { HistorialMediciones } from './HistorialMediciones';
import { ResumenFicha } from './ResumenFicha';
import { useEliminarMedicion, useMediciones } from '../hooks/useMediciones';
import { mensajeError } from '../lib/errores';
import {
  formatearFecha,
  resumenPorTipo,
  seriesDisponibles,
} from '../lib/ficha';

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

  const ficha = fichaQuery.data;
  const tipos = ficha?.tipos ?? [];
  const mediciones = ficha?.mediciones ?? [];
  const tiposActivos = tipos.filter((tipo) => tipo.activo);
  const resumen = ficha ? resumenPorTipo(tipos, mediciones) : [];
  const series = ficha ? seriesDisponibles(tipos, mediciones) : [];
  const tipoEliminando = eliminando
    ? tipos.find((tipo) => tipo.codigo === eliminando.tipo)
    : undefined;
  const nombreEliminando = tipoEliminando?.nombre ?? eliminando?.tipo ?? '';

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
              ? 'Mediciones y evolución del alumno.'
              : 'Tus mediciones y evolución.'}
          </p>
        </div>

        {editable && !formulario && tiposActivos.length > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setErrorAccion(null);
              setFormulario({ modo: 'crear' });
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Agregar medición
          </Button>
        ) : null}
      </div>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      {fichaQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando ficha técnica…</p>
      ) : null}

      {fichaQuery.isError ? (
        <ErrorBanner message={mensajeError(fichaQuery.error)} />
      ) : null}

      {ficha ? (
        <>
          {formulario && editable ? (
            <FormularioMedicion
              key={formulario.modo === 'editar' ? formulario.medicion.id : 'nueva'}
              alumnoId={alumnoId}
              tipos={tipos}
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

          {resumen.length > 0 ? <ResumenFicha resumen={resumen} /> : null}

          {series.length > 0 ? (
            <section className="flex flex-col gap-2" aria-labelledby="evolucion-titulo">
              <h3 id="evolucion-titulo" className="text-label text-foreground">
                Evolución
              </h3>
              <GraficoEvolucion series={series} />
            </section>
          ) : null}

          {mediciones.length > 0 ? (
            <section className="flex flex-col gap-2" aria-labelledby="historial-titulo">
              <h3 id="historial-titulo" className="text-label text-foreground">
                Historial
              </h3>
              <HistorialMediciones
                mediciones={mediciones}
                tipos={tipos}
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
        titulo="Eliminar medición"
        descripcion={
          eliminando
            ? `Se eliminará la medición de ${nombreEliminando} del ${formatearFecha(eliminando.fecha)}. No se puede deshacer.`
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

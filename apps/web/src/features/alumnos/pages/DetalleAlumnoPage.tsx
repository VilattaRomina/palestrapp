import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { IconoCargando } from '@/components/Cargando';
import { EsqueletoLista, EsqueletoPantalla } from '@/components/Skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AnularAsistenciaDialog } from '../components/AnularAsistenciaDialog';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { FormularioDatosAlumno } from '../components/FormularioDatosAlumno';
import { FormularioPago } from '../components/FormularioPago';
import { LinkInvitacion } from '../components/LinkInvitacion';
import { Page } from '@/components/Page';
import { PageHeader } from '@/components/PageHeader';
import { SeccionRutinas } from '../components/SeccionRutinas';
import { FichaTecnica } from '@/features/mediciones/components/FichaTecnica';
import { cn } from '@/lib/utils';
import {
  useAlumno,
  useDarDeBajaAlumno,
  useRegenerarInvitacion,
} from '../hooks/useAlumnos';
import { useAnularAsistencia, useAsistencias } from '../hooks/useAsistencia';
import { usePagos } from '../hooks/usePagos';
import { mensajeError } from '../lib/errores';
import {
  formatoFechaAsistencia,
  formatoFechaCorta,
  nombreCompleto,
  nombrePeriodo,
  textoEstadoPeriodo,
} from '../lib/formato';
import type { Asistencia, Pago } from '@/services/types';

type FormularioActivo = 'pago' | 'datos' | null;

const PESTANAS = [
  { id: 'resumen', etiqueta: 'Resumen' },
  { id: 'rutinas', etiqueta: 'Rutinas' },
  { id: 'ficha', etiqueta: 'Ficha técnica' },
  { id: 'datos', etiqueta: 'Datos' },
] as const;

type Pestana = (typeof PESTANAS)[number]['id'];

export function DetalleAlumnoPage() {
  const { alumnoId } = useParams();
  const navigate = useNavigate();
  const alumnoQuery = useAlumno(alumnoId);
  const pagosQuery = usePagos(alumnoId);
  const asistenciasQuery = useAsistencias(alumnoId);
  const darDeBaja = useDarDeBajaAlumno();
  const regenerarInvitacion = useRegenerarInvitacion();
  const anularAsistencia = useAnularAsistencia();
  const [pestana, setPestana] = useState<Pestana>('resumen');
  const [formulario, setFormulario] = useState<FormularioActivo>(null);
  const [editandoPago, setEditandoPago] = useState<Pago | null>(null);
  const [asistenciaAAnular, setAsistenciaAAnular] = useState<Asistencia | null>(null);
  const [errorAnulacion, setErrorAnulacion] = useState<string | null>(null);
  const [confirmandoBaja, setConfirmandoBaja] = useState(false);
  const [linkRegenerado, setLinkRegenerado] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const alumno = alumnoQuery.data;

  function cerrarFormulario() {
    setFormulario(null);
    setEditandoPago(null);
  }

  function cambiarPestana(siguiente: Pestana) {
    cerrarFormulario();
    setPestana(siguiente);
  }

  function abrirPago(pago?: Pago) {
    setEditandoPago(pago ?? null);
    setFormulario('pago');
  }

  async function confirmarBaja() {
    if (!alumno) {
      return;
    }

    setErrorAccion(null);

    try {
      await darDeBaja.mutateAsync(alumno.id);
      setConfirmandoBaja(false);
      await navigate('/alumnos');
    } catch (error) {
      setConfirmandoBaja(false);
      setErrorAccion(mensajeError(error));
    }
  }

  async function generarLink() {
    if (!alumno) {
      return;
    }

    setErrorAccion(null);

    try {
      const resultado = await regenerarInvitacion.mutateAsync(alumno.id);
      setLinkRegenerado(resultado.linkInvitacion);
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  }

  async function confirmarAnulacion(motivo: string | undefined) {
    if (!asistenciaAAnular || !alumno) {
      return;
    }

    setErrorAnulacion(null);

    try {
      await anularAsistencia.mutateAsync({
        id: asistenciaAAnular.id,
        alumnoId: alumno.id,
        ...(motivo ? { motivo } : {}),
      });
      setAsistenciaAAnular(null);
    } catch (error) {
      setErrorAnulacion(mensajeError(error));
    }
  }

  if (alumnoQuery.isPending) {
    return (
      <Page>
        <EsqueletoPantalla etiqueta="Cargando alumno…" />
      </Page>
    );
  }

  if (alumnoQuery.isError) {
    return (
      <Page>
        <PageHeader title="Alumno" backTo="/alumnos" />
        <ErrorBanner message={mensajeError(alumnoQuery.error)} />
      </Page>
    );
  }

  if (!alumno) {
    return (
      <Page>
        <PageHeader title="Alumno" backTo="/alumnos" />
        <EmptyState
          title="Alumno no encontrado"
          description="Puede haberse dado de baja o el enlace no es válido."
          action={
            <Button asChild>
              <Link to="/alumnos">Volver a alumnos</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title={nombreCompleto(alumno)} backTo="/alumnos" />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div
        role="tablist"
        aria-label="Secciones del alumno"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {PESTANAS.map((tab) => {
          const activa = pestana === tab.id;

          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activa}
              aria-controls={`panel-${tab.id}`}
              onClick={() => cambiarPestana(tab.id)}
              className={cn(
                'min-h-touch rounded-chip border px-3 text-label font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                activa
                  ? 'border-foreground bg-surface text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:bg-surface',
              )}
            >
              {tab.etiqueta}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${pestana}`}
        aria-labelledby={`tab-${pestana}`}
        className="flex flex-col gap-6"
      >
        {pestana === 'resumen' ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Card className="flex flex-col gap-1 p-4">
                <p className="text-label text-muted-foreground">Clases restantes</p>
                <p>
                  <span className="text-display">{alumno.clasesRestantes}</span>
                  <span className="text-body text-muted-foreground">
                    {' '}
                    de {alumno.clasesPorPeriodo}
                  </span>
                </p>
              </Card>
              <Card className="flex flex-col gap-1 p-4">
                <p className="text-label text-muted-foreground">Período vigente</p>
                <p className="text-display">{nombrePeriodo(alumno.periodoVigente)}</p>
                <p className="text-body text-muted-foreground">
                  {textoEstadoPeriodo(alumno.estadoPeriodoVigente)}
                </p>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button
                onClick={() => {
                  setFormulario(formulario === 'pago' ? null : 'pago');
                  setEditandoPago(null);
                }}
              >
                <Plus className="size-4" aria-hidden="true" />
                Registrar pago
              </Button>
            </div>

            {formulario === 'pago' ? (
              <FormularioPago
                alumnoId={alumno.id}
                pago={editandoPago ?? undefined}
                onGuardado={cerrarFormulario}
                onCancelar={cerrarFormulario}
              />
            ) : null}

            <section className="flex flex-col gap-3">
              <h2 className="text-subtitle">Pagos</h2>

              {pagosQuery.isPending ? (
                <EsqueletoLista filas={3} etiqueta="Cargando pagos…" />
              ) : null}

              {pagosQuery.isError ? (
                <ErrorBanner message={mensajeError(pagosQuery.error)} />
              ) : null}

              {pagosQuery.isSuccess && (pagosQuery.data ?? []).length === 0 ? (
                <p className="text-body text-muted-foreground">
                  Todavía no hay pagos registrados.
                </p>
              ) : null}

              {(pagosQuery.data ?? []).length > 0 ? (
                <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
                  {(pagosQuery.data ?? []).map((pago) => (
                    <li key={pago.id} className="flex min-h-touch items-center gap-3 p-3">
                      <span className="min-w-0 flex-1 truncate text-body font-medium">
                        {nombrePeriodo(pago.periodo)}
                      </span>
                      <span className="shrink-0 text-caption text-muted-foreground">
                        {formatoFechaCorta(pago.fecha)}
                      </span>
                      <Button
                        variant="outline"
                        onClick={() => abrirPago(pago)}
                        aria-label={`Editar pago de ${nombrePeriodo(pago.periodo)}`}
                      >
                        Editar
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="text-subtitle">Asistencia reciente</h2>
              <p className="text-body text-muted-foreground">
                <span className="font-medium text-foreground">
                  {alumno.asistenciasPeriodo}
                </span>{' '}
                {alumno.asistenciasPeriodo === 1
                  ? 'asistencia registrada'
                  : 'asistencias registradas'}{' '}
                en {nombrePeriodo(alumno.periodoVigente)}.
              </p>

              {asistenciasQuery.isPending ? (
                <EsqueletoLista filas={3} etiqueta="Cargando asistencias…" />
              ) : null}

              {asistenciasQuery.isError ? (
                <ErrorBanner message={mensajeError(asistenciasQuery.error)} />
              ) : null}

              {asistenciasQuery.isSuccess && (asistenciasQuery.data ?? []).length === 0 ? (
                <p className="text-body text-muted-foreground">Todavía no hay asistencias.</p>
              ) : null}

              {(asistenciasQuery.data ?? []).length > 0 ? (
                <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
                  {(asistenciasQuery.data ?? []).map((asistencia) => (
                    <li key={asistencia.id} className="flex flex-col gap-2 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="min-w-0 flex-1 text-body font-medium break-words">
                          {formatoFechaAsistencia(asistencia.fecha)}
                        </span>
                        {asistencia.anuladaEn ? (
                          <Badge variant="outline">Anulada</Badge>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setErrorAnulacion(null);
                              setAsistenciaAAnular(asistencia);
                            }}
                            aria-label={`Anular asistencia del ${formatoFechaAsistencia(asistencia.fecha)}`}
                          >
                            Anular
                          </Button>
                        )}
                      </div>
                      {asistencia.motivoAnulacion ? (
                        <p className="text-caption text-muted-foreground">
                          Motivo: {asistencia.motivoAnulacion}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          </>
        ) : null}

        {pestana === 'rutinas' ? <SeccionRutinas alumnoId={alumno.id} /> : null}

        {pestana === 'ficha' ? <FichaTecnica alumnoId={alumno.id} editable /> : null}

        {pestana === 'datos' ? (
          <>
            {formulario === 'datos' ? (
              <FormularioDatosAlumno
                alumno={alumno}
                onGuardado={cerrarFormulario}
                onCancelar={cerrarFormulario}
              />
            ) : null}

            <section className="flex flex-col gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setFormulario('datos');
                  setConfirmandoBaja(false);
                }}
              >
                <Pencil className="size-4" aria-hidden="true" />
                Editar datos
              </Button>

              {formulario !== 'datos' ? (
                <Button variant="outline" onClick={() => setConfirmandoBaja(true)}>
                  <Trash2 className="size-4" aria-hidden="true" />
                  Eliminar alumno
                </Button>
              ) : null}
            </section>

            <section className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="text-subtitle">Link de acceso</h2>
                <p className="text-caption text-muted-foreground">
                  Generá un link nuevo para que {nombreCompleto(alumno)} cree o restablezca su
                  contraseña. El link anterior deja de funcionar.
                </p>
              </div>

              {linkRegenerado ? (
                <LinkInvitacion
                  link={linkRegenerado}
                  nombre={nombreCompleto(alumno)}
                  onRegenerar={() => {
                    void generarLink();
                  }}
                  regenerando={regenerarInvitacion.isPending}
                />
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    void generarLink();
                  }}
                  disabled={regenerarInvitacion.isPending}
                  aria-busy={regenerarInvitacion.isPending}
                >
                  {regenerarInvitacion.isPending ? (
                    <>
                      <IconoCargando className="size-4" />
                      Generando…
                    </>
                  ) : (
                    'Generar link de invitación'
                  )}
                </Button>
              )}
            </section>
          </>
        ) : null}
      </div>

      <AnularAsistenciaDialog
        asistencia={asistenciaAAnular}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setAsistenciaAAnular(null);
            setErrorAnulacion(null);
          }
        }}
        onConfirmar={(motivo) => {
          void confirmarAnulacion(motivo);
        }}
        pendiente={anularAsistencia.isPending}
        error={errorAnulacion}
      />

      <ConfirmacionDialog
        open={confirmandoBaja}
        onOpenChange={setConfirmandoBaja}
        titulo={`Eliminar a ${nombreCompleto(alumno)}`}
        descripcion="Se quitará del listado de alumnos. Sus pagos, asistencias y rutinas se conservan."
        textoConfirmar="Eliminar"
        pendiente={darDeBaja.isPending}
        confirmar={() => {
          void confirmarBaja();
        }}
      />
    </Page>
  );
}

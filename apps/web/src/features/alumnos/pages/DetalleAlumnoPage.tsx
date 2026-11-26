import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FormularioAsistencia } from '../components/FormularioAsistencia';
import { FormularioDatosAlumno } from '../components/FormularioDatosAlumno';
import { FormularioPago } from '../components/FormularioPago';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { useAlumno, useDarDeBajaAlumno } from '../hooks/useAlumnos';
import { useAsistencias, useEliminarAsistencia } from '../hooks/useAsistencia';
import { usePagos } from '../hooks/usePagos';
import { useRutinaAsignada } from '../hooks/useRutinaAsignada';
import { mensajeError } from '../lib/errores';
import {
  formatoFechaAsistencia,
  formatoFechaCorta,
  nombrePeriodo,
  textoEstadoPeriodo,
} from '../lib/formato';
import type { Asistencia, Pago } from '@/services/types';

type FormularioActivo = 'pago' | 'asistencia' | 'datos' | null;

export function DetalleAlumnoPage() {
  const { alumnoId } = useParams();
  const navigate = useNavigate();
  const alumnoQuery = useAlumno(alumnoId);
  const pagosQuery = usePagos(alumnoId);
  const asistenciasQuery = useAsistencias(alumnoId);
  const rutinaQuery = useRutinaAsignada(alumnoId);
  const darDeBaja = useDarDeBajaAlumno();
  const eliminarAsistencia = useEliminarAsistencia();
  const [formulario, setFormulario] = useState<FormularioActivo>(null);
  const [editandoPago, setEditandoPago] = useState<Pago | null>(null);
  const [borrandoAsistencia, setBorrandoAsistencia] = useState<Asistencia | null>(null);
  const [confirmandoBaja, setConfirmandoBaja] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const alumno = alumnoQuery.data;

  function cerrarFormulario() {
    setFormulario(null);
    setEditandoPago(null);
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
      setErrorAccion(mensajeError(error));
    }
  }

  async function confirmarEliminarAsistencia() {
    if (!borrandoAsistencia || !alumno) {
      return;
    }

    setErrorAccion(null);

    try {
      await eliminarAsistencia.mutateAsync({
        id: borrandoAsistencia.id,
        alumnoId: alumno.id,
      });
      setBorrandoAsistencia(null);
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  }

  if (alumnoQuery.isPending) {
    return (
      <PageContainer>
        <p className="text-body text-muted-foreground">Cargando alumno…</p>
      </PageContainer>
    );
  }

  if (alumnoQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Alumno" backTo="/alumnos" />
        <ErrorBanner message={mensajeError(alumnoQuery.error)} />
      </PageContainer>
    );
  }

  if (!alumno) {
    return (
      <PageContainer>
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
      </PageContainer>
    );
  }

  const rutinaAsignada = rutinaQuery.data;

  return (
    <PageContainer>
      <PageHeader
        title={alumno.nombre}
        subtitle={alumno.plan}
        backTo="/alumnos"
        actions={
          <Badge variant={alumno.alDia ? 'filled' : 'outline'}>
            {alumno.alDia ? 'Al día' : 'Pendiente'}
          </Badge>
        }
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="grid grid-cols-2 gap-3">
        <Card className="flex flex-col gap-1 p-4">
          <p className="text-label text-muted-foreground">Clases restantes</p>
          <p>
            <span className="text-display">{alumno.clasesRestantes}</span>
            <span className="text-body text-muted-foreground"> de {alumno.clasesPorPeriodo}</span>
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

      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={() => {
            setFormulario(formulario === 'pago' ? null : 'pago');
            setEditandoPago(null);
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          Registrar pago
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setFormulario(formulario === 'asistencia' ? null : 'asistencia');
            setEditandoPago(null);
          }}
        >
          Registrar asistencia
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

      {formulario === 'asistencia' ? (
        <FormularioAsistencia
          alumnoId={alumno.id}
          onGuardado={cerrarFormulario}
          onCancelar={cerrarFormulario}
        />
      ) : null}

      {formulario === 'datos' ? (
        <FormularioDatosAlumno
          alumno={alumno}
          onGuardado={cerrarFormulario}
          onCancelar={cerrarFormulario}
        />
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-subtitle">Pagos</h2>

        {pagosQuery.isPending ? (
          <p className="text-body text-muted-foreground">Cargando pagos…</p>
        ) : null}

        {pagosQuery.isError ? (
          <ErrorBanner message={mensajeError(pagosQuery.error)} />
        ) : null}

        {pagosQuery.isSuccess && (pagosQuery.data ?? []).length === 0 ? (
          <p className="text-body text-muted-foreground">Todavía no hay pagos registrados.</p>
        ) : null}

        {(pagosQuery.data ?? []).length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
            {(pagosQuery.data ?? []).map((pago) => (
              <li key={pago.id} className="flex min-h-touch items-center gap-3 p-3">
                <span className="min-w-0 flex-1 text-body font-medium">
                  {nombrePeriodo(pago.periodo)}
                </span>
                <span className="text-caption text-muted-foreground">
                  {formatoFechaCorta(pago.fecha)}
                </span>
                <Button
                  variant="outline"
                  size="sm"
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

        {asistenciasQuery.isPending ? (
          <p className="text-body text-muted-foreground">Cargando asistencias…</p>
        ) : null}

        {asistenciasQuery.isError ? (
          <ErrorBanner message={mensajeError(asistenciasQuery.error)} />
        ) : null}

        {asistenciasQuery.isSuccess && (asistenciasQuery.data ?? []).length === 0 ? (
          <p className="text-body text-muted-foreground">Todavía no hay asistencias.</p>
        ) : null}

        {(asistenciasQuery.data ?? []).length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {(asistenciasQuery.data ?? []).map((asistencia) => (
              <li key={asistencia.id}>
                {borrandoAsistencia?.id === asistencia.id ? (
                  <span className="inline-flex items-center gap-2 rounded-chip border-2 border-foreground px-3 py-1.5 text-label">
                    ¿Eliminar {formatoFechaAsistencia(asistencia.fecha)}?
                    <Button
                      size="sm"
                      disabled={eliminarAsistencia.isPending}
                      onClick={() => {
                        void confirmarEliminarAsistencia();
                      }}
                    >
                      {eliminarAsistencia.isPending ? '…' : 'Sí'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setBorrandoAsistencia(null)}
                    >
                      No
                    </Button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="min-h-touch rounded-chip border border-border bg-surface px-3 text-label text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    onClick={() => setBorrandoAsistencia(asistencia)}
                    aria-label={`Eliminar asistencia del ${formatoFechaAsistencia(asistencia.fecha)}`}
                  >
                    {formatoFechaAsistencia(asistencia.fecha)}
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="flex flex-col gap-3">
        {confirmandoBaja ? (
          <div className="flex flex-col gap-3 rounded-card border-2 border-foreground p-4">
            <div>
              <p className="text-subtitle">Dar de baja a {alumno.nombre}</p>
              <p className="mt-1 text-body text-muted-foreground">
                Deja de aparecer en el listado. Sus pagos, asistencias y rutinas se conservan.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                disabled={darDeBaja.isPending}
                onClick={() => {
                  void confirmarBaja();
                }}
              >
                {darDeBaja.isPending ? 'Dando de baja…' : 'Dar de baja'}
              </Button>
              <Button variant="outline" onClick={() => setConfirmandoBaja(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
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
        )}

        {formulario !== 'datos' && !confirmandoBaja ? (
          <Button variant="outline" onClick={() => setConfirmandoBaja(true)}>
            Dar de baja
          </Button>
        ) : null}
      </section>

      <Button asChild variant="outline" className="w-full">
        <Link to={rutinaAsignada ? `/rutinas/${rutinaAsignada.id}` : '/rutinas'}>
          Ver rutina asignada
        </Link>
      </Button>
    </PageContainer>
  );
}

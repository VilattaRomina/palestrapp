import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FormularioAsistencia } from '../components/FormularioAsistencia';
import { FormularioDatosAlumno } from '../components/FormularioDatosAlumno';
import { FormularioPago } from '../components/FormularioPago';
import { LinkInvitacion } from '../components/LinkInvitacion';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import {
  useAlumno,
  useDarDeBajaAlumno,
  useRegenerarInvitacion,
} from '../hooks/useAlumnos';
import { useAsistencias, useEliminarAsistencia } from '../hooks/useAsistencia';
import { usePagos } from '../hooks/usePagos';
import { useRutinaAsignada } from '../hooks/useRutinaAsignada';
import { mensajeError } from '../lib/errores';
import {
  formatoFechaAsistencia,
  formatoFechaCorta,
  nombreCompleto,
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
  const regenerarInvitacion = useRegenerarInvitacion();
  const eliminarAsistencia = useEliminarAsistencia();
  const [formulario, setFormulario] = useState<FormularioActivo>(null);
  const [editandoPago, setEditandoPago] = useState<Pago | null>(null);
  const [borrandoAsistencia, setBorrandoAsistencia] = useState<Asistencia | null>(null);
  const [confirmandoBaja, setConfirmandoBaja] = useState(false);
  const [linkRegenerado, setLinkRegenerado] = useState<string | null>(null);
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
      setBorrandoAsistencia(null);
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
        title={nombreCompleto(alumno)}
        subtitle={`${alumno.email} · ${alumno.plan}`}
        backTo="/alumnos"
        actions={
          <Badge variant={alumno.alDia ? 'filled' : 'outline'}>
            {alumno.alDia ? 'Al día' : 'Pendiente'}
          </Badge>
        }
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

      <ConfirmacionDialog
        open={Boolean(borrandoAsistencia)}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setBorrandoAsistencia(null);
          }
        }}
        titulo="Eliminar asistencia"
        descripcion={
          borrandoAsistencia
            ? `Se eliminará la asistencia del ${formatoFechaAsistencia(borrandoAsistencia.fecha)}.`
            : ''
        }
        textoConfirmar="Eliminar"
        pendiente={eliminarAsistencia.isPending}
        confirmar={() => {
          void confirmarEliminarAsistencia();
        }}
      />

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
                <button
                  type="button"
                  className="min-h-touch rounded-chip border border-border bg-surface px-3 text-label text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  onClick={() => setBorrandoAsistencia(asistencia)}
                  aria-label={`Eliminar asistencia del ${formatoFechaAsistencia(asistencia.fecha)}`}
                >
                  {formatoFechaAsistencia(asistencia.fecha)}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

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
            {regenerarInvitacion.isPending ? 'Generando…' : 'Generar link de invitación'}
          </Button>
        )}
      </section>

      <Button asChild variant="outline" className="w-full">
        <Link to={rutinaAsignada ? `/rutinas/${rutinaAsignada.id}` : '/rutinas'}>
          Ver rutina asignada
        </Link>
      </Button>
    </PageContainer>
  );
}

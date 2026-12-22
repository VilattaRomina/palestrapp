import { Eye, Pencil, Plus, Power, PowerOff, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { Cargando } from '@/components/Cargando';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toastError, toastExito } from '@/lib/toast';
import {
  useActualizarRutinaActiva,
  useDuplicarRutina,
  useEliminarRutina,
  useRutinas,
} from '@/features/rutinas/hooks/useRutinas';
import type { RutinaResumen } from '@/services/types';
import { DialogoAgregarRutina } from './DialogoAgregarRutina';
import { DialogoCopiarRutina } from './DialogoCopiarRutina';
import { ErrorBanner } from '@/components/ErrorBanner';
import { useRutinasAlumno } from '../hooks/useRutinasAlumno';
import { mensajeError } from '../lib/errores';

type DialogoActivo = 'opciones' | 'copiar' | null;

interface SeccionRutinasProps {
  alumnoId: string;
}

export function SeccionRutinas({ alumnoId }: SeccionRutinasProps) {
  const navigate = useNavigate();
  const [dialogo, setDialogo] = useState<DialogoActivo>(null);
  const [desactivando, setDesactivando] = useState<RutinaResumen | null>(null);
  const [eliminando, setEliminando] = useState<RutinaResumen | null>(null);
  const rutinasQuery = useRutinasAlumno(alumnoId);
  const fuenteQuery = useRutinas({ enabled: dialogo === 'copiar' });
  const actualizarActiva = useActualizarRutinaActiva();
  const duplicar = useDuplicarRutina();
  const eliminar = useEliminarRutina();

  async function copiarDesde(rutinaId: string) {
    try {
      await duplicar.mutateAsync({ id: rutinaId, alumnoId });
      toastExito('Rutina copiada');
      setDialogo(null);
    } catch (error) {
      setDialogo(null);
      toastError(error, 'No se pudo copiar la rutina');
    }
  }

  async function confirmarDesactivar() {
    if (!desactivando) {
      return;
    }

    try {
      await actualizarActiva.mutateAsync({ id: desactivando.id, activa: false });
      setDesactivando(null);
    } catch {
      setDesactivando(null);
    }
  }

  async function confirmarEliminar() {
    if (!eliminando) {
      return;
    }

    try {
      await eliminar.mutateAsync(eliminando.id);
      setEliminando(null);
    } catch {
      setEliminando(null);
    }
  }

  const rutinas = rutinasQuery.data ?? [];

  return (
    <section className="flex flex-col gap-3" aria-labelledby="rutinas-titulo">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="rutinas-titulo" className="text-subtitle">
          Rutinas
        </h2>
        <Button variant="outline" size="sm" onClick={() => setDialogo('opciones')}>
          <Plus className="size-4" aria-hidden="true" />
          Agregar rutina
        </Button>
      </div>

      {rutinasQuery.isPending ? <Cargando etiqueta="Cargando rutinas…" /> : null}

      {rutinasQuery.isError ? (
        <ErrorBanner message={mensajeError(rutinasQuery.error)} />
      ) : null}

      {rutinasQuery.isSuccess && rutinas.length === 0 ? (
        <p className="text-body text-muted-foreground">
          Todavía no hay rutinas para este alumno.
        </p>
      ) : null}

      {rutinas.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {rutinas.map((rutina) => (
            <li key={rutina.id} className="flex flex-col gap-2 rounded-card border border-border p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-body font-medium break-words">{rutina.nombre}</span>
                  <span className="text-caption text-muted-foreground">
                    {rutina.ejerciciosCount === 1
                      ? '1 ejercicio'
                      : `${rutina.ejerciciosCount} ejercicios`}
                  </span>
                </div>
                <Badge variant={rutina.activa ? 'filled' : 'muted'}>
                  {rutina.activa ? 'Activa' : 'Inactiva'}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="min-w-16 flex-1 basis-0 flex-col gap-0.5 px-1 text-caption leading-none whitespace-nowrap"
                >
                  <Link to={`/rutinas/${rutina.id}`}>
                    <Pencil className="size-4" aria-hidden="true" />
                    Editar
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="min-w-16 flex-1 basis-0 flex-col gap-0.5 px-1 text-caption leading-none whitespace-nowrap"
                >
                  <Link to={`/rutinas/${rutina.id}/vista`}>
                    <Eye className="size-4" aria-hidden="true" />
                    Ver
                  </Link>
                </Button>
                {rutina.activa ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-w-16 flex-1 basis-0 flex-col gap-0.5 px-1 text-caption leading-none whitespace-nowrap"
                    onClick={() => setDesactivando(rutina)}
                    disabled={actualizarActiva.isPending}
                  >
                    <PowerOff className="size-4" aria-hidden="true" />
                    Desactivar
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-w-16 flex-1 basis-0 flex-col gap-0.5 px-1 text-caption leading-none whitespace-nowrap"
                    onClick={() => actualizarActiva.mutate({ id: rutina.id, activa: true })}
                    disabled={actualizarActiva.isPending}
                  >
                    <Power className="size-4" aria-hidden="true" />
                    Activar
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="min-w-16 flex-1 basis-0 px-1"
                  onClick={() => setEliminando(rutina)}
                  aria-label={`Eliminar rutina ${rutina.nombre}`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <DialogoAgregarRutina
        open={dialogo === 'opciones'}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setDialogo(null);
          }
        }}
        onCrearNueva={() => {
          setDialogo(null);
          void navigate(`/rutinas/nueva?alumnoId=${alumnoId}`);
        }}
        onCopiar={() => setDialogo('copiar')}
      />

      <DialogoCopiarRutina
        open={dialogo === 'copiar'}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setDialogo(null);
          }
        }}
        rutinas={fuenteQuery.data ?? []}
        cargando={fuenteQuery.isPending}
        pendiente={duplicar.isPending}
        onConfirmar={(rutinaId) => {
          void copiarDesde(rutinaId);
        }}
      />

      <ConfirmacionDialog
        open={Boolean(desactivando)}
        onOpenChange={(abierto) => {
          if (!abierto && !actualizarActiva.isPending) {
            setDesactivando(null);
          }
        }}
        titulo="Desactivar rutina"
        descripcion={
          desactivando
            ? `“${desactivando.nombre}” deja de verse en la pestaña Rutina del alumno. Podés volver a activarla cuando quieras.`
            : ''
        }
        textoConfirmar="Desactivar"
        pendiente={actualizarActiva.isPending}
        confirmar={() => {
          void confirmarDesactivar();
        }}
      />

      <ConfirmacionDialog
        open={Boolean(eliminando)}
        onOpenChange={(abierto) => {
          if (!abierto && !eliminar.isPending) {
            setEliminando(null);
          }
        }}
        titulo="Eliminar rutina"
        descripcion={
          eliminando
            ? `Se eliminará la rutina “${eliminando.nombre}” con todos sus ejercicios.`
            : ''
        }
        textoConfirmar="Eliminar"
        pendiente={eliminar.isPending}
        confirmar={() => {
          void confirmarEliminar();
        }}
      />
    </section>
  );
}

import { BookOpen, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { Cargando } from '@/components/Cargando';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Page } from '@/components/Page';
import { PageHeader } from '@/components/PageHeader';
import { useEliminarRutina, useRutinas } from '../hooks/useRutinas';
import { mensajeError } from '../lib/errores';
import type { RutinaConAlumno } from '@/services/types';

interface GrupoAlumno {
  alumnoId: string;
  alumnoNombre: string;
  alumnoEmail: string;
  rutinas: RutinaConAlumno[];
}

function agruparPorAlumno(rutinas: readonly RutinaConAlumno[]): GrupoAlumno[] {
  const grupos = new Map<string, GrupoAlumno>();

  for (const rutina of rutinas) {
    const grupo = grupos.get(rutina.alumnoId);

    if (grupo) {
      grupo.rutinas.push(rutina);
      continue;
    }

    grupos.set(rutina.alumnoId, {
      alumnoId: rutina.alumnoId,
      alumnoNombre: rutina.alumnoNombre,
      alumnoEmail: rutina.alumnoEmail,
      rutinas: [rutina],
    });
  }

  return [...grupos.values()];
}

export function RutinasListPage() {
  const rutinasQuery = useRutinas();
  const eliminarRutina = useEliminarRutina();
  const [rutinaAEliminar, setRutinaAEliminar] = useState<RutinaConAlumno | null>(null);
  const rutinas = useMemo(() => rutinasQuery.data ?? [], [rutinasQuery.data]);
  const grupos = useMemo(() => agruparPorAlumno(rutinas), [rutinas]);

  async function confirmarEliminar() {
    if (!rutinaAEliminar) {
      return;
    }

    try {
      await eliminarRutina.mutateAsync(rutinaAEliminar.id);
      setRutinaAEliminar(null);
    } catch {
      // El hook muestra el error y el diálogo queda abierto para reintentar.
    }
  }

  return (
    <Page>
      <PageHeader
        title="Rutinas"
        subtitle={`${rutinas.length} en total`}
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" size="icon" aria-label="Biblioteca de ejercicios">
              <Link to="/rutinas/biblioteca">
                <BookOpen className="size-5" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="icon" aria-label="Nueva rutina">
              <Link to="/rutinas/nueva">
                <Plus className="size-5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        }
      />

      {rutinasQuery.isPending ? <Cargando etiqueta="Cargando rutinas…" /> : null}

      {rutinasQuery.isError ? (
        <ErrorBanner message={mensajeError(rutinasQuery.error)} />
      ) : null}

      {rutinasQuery.isSuccess && rutinas.length === 0 ? (
        <EmptyState
          title="Todavía no hay rutinas"
          description="Creá una rutina para un alumno y organizala en grupos de ejercicios."
          action={
            <Button asChild>
              <Link to="/rutinas/nueva">
                <Plus className="size-4" aria-hidden="true" />
                Nueva rutina
              </Link>
            </Button>
          }
        />
      ) : null}

      {rutinas.length > 0 ? (
        <div className="flex flex-col gap-6">
          {grupos.map((grupo) => (
            <section
              key={grupo.alumnoId}
              className="flex flex-col gap-2"
              aria-labelledby={`alumno-${grupo.alumnoId}`}
            >
              <div className="flex min-w-0 flex-col">
                <h2 id={`alumno-${grupo.alumnoId}`} className="text-subtitle break-words">
                  {grupo.alumnoNombre}
                </h2>
                {grupo.alumnoEmail ? (
                  <p className="text-caption break-words text-muted-foreground">
                    {grupo.alumnoEmail}
                  </p>
                ) : null}
              </div>

              <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
                {grupo.rutinas.map((rutina) => (
                  <li key={rutina.id} className="flex items-center gap-1 p-2">
                    <Link
                      to={`/rutinas/${rutina.id}`}
                      className="flex min-h-touch min-w-0 flex-1 items-center gap-3 rounded-field p-2 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                    >
                      <span className="min-w-0 flex-1 truncate text-body font-medium">
                        {rutina.nombre}
                      </span>
                      <Badge variant={rutina.activa ? 'filled' : 'outline'}>
                        {rutina.activa ? 'Activa' : 'Inactiva'}
                      </Badge>
                      <ChevronRight
                        className="size-5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label={`Eliminar ${rutina.nombre}`}
                      onClick={() => setRutinaAEliminar(rutina)}
                    >
                      <Trash2 className="size-5" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : null}

      <ConfirmacionDialog
        open={Boolean(rutinaAEliminar)}
        onOpenChange={(abierto) => {
          if (!abierto && !eliminarRutina.isPending) {
            setRutinaAEliminar(null);
          }
        }}
        titulo={`Eliminar “${rutinaAEliminar?.nombre ?? 'rutina'}”`}
        descripcion="Se borrarán definitivamente la rutina, sus grupos y sus ejercicios. Esta acción no se puede deshacer."
        textoConfirmar="Eliminar"
        pendiente={eliminarRutina.isPending}
        confirmar={() => {
          void confirmarEliminar();
        }}
      />
    </Page>
  );
}

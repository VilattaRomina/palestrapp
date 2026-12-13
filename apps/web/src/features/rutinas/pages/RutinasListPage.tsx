import { BookOpen, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { useEliminarRutina, useRutinas } from '../hooks/useRutinas';
import { mensajeError } from '../lib/errores';
import type { RutinaConAlumno } from '@/services/types';

export function RutinasListPage() {
  const rutinasQuery = useRutinas();
  const eliminarRutina = useEliminarRutina();
  const [rutinaAEliminar, setRutinaAEliminar] = useState<RutinaConAlumno | null>(null);
  const rutinas = rutinasQuery.data ?? [];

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
    <PageContainer>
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

      {rutinasQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando rutinas…</p>
      ) : null}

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
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
          {rutinas.map((rutina) => (
            <li key={rutina.id} className="flex items-center gap-1 p-2">
              <Link
                to={`/rutinas/${rutina.id}`}
                className="flex min-h-touch min-w-0 flex-1 items-center gap-3 rounded-field p-2 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium">{rutina.nombre}</span>
                  <span className="block truncate text-caption text-muted-foreground">
                    {rutina.alumnoNombre} · {rutina.alumnoEmail}
                  </span>
                </span>
                <Badge variant={rutina.activa ? 'filled' : 'outline'}>
                  {rutina.activa ? 'Activa' : 'Borrador'}
                </Badge>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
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
    </PageContainer>
  );
}

import { ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { useRutinas } from '../hooks/useRutinas';
import { mensajeError } from '../lib/errores';

export function RutinasListPage() {
  const rutinasQuery = useRutinas();
  const rutinas = rutinasQuery.data ?? [];

  return (
    <PageContainer>
      <PageHeader
        title="Rutinas"
        subtitle={`${rutinas.length} en total`}
        actions={
          <Button asChild size="icon" aria-label="Nueva rutina">
            <Link to="/rutinas/nueva">
              <Plus className="size-5" aria-hidden="true" />
            </Link>
          </Button>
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
            <li key={rutina.id}>
              <Link
                to={`/rutinas/${rutina.id}`}
                className="flex min-h-touch items-center gap-3 p-3 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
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
            </li>
          ))}
        </ul>
      ) : null}
    </PageContainer>
  );
}

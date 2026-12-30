import { ChevronRight, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EsqueletoLista } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { IndicadorPago } from '@/components/IndicadorPago';
import { Page } from '@/components/Page';
import { PageHeader } from '@/components/PageHeader';
import { useAlumnos } from '../hooks/useAlumnos';
import { filtrarAlumnos, type FiltroEstado } from '../lib/filtro';
import { mensajeError } from '../lib/errores';
import { iniciales, nombreCompleto, textoClasesRestantes } from '../lib/formato';
import { cn } from '@/lib/utils';

const FILTROS: { valor: FiltroEstado; etiqueta: string }[] = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'al-dia', etiqueta: 'Al día' },
  { valor: 'pendiente', etiqueta: 'Pendientes' },
];

export function AlumnosListPage() {
  const alumnosQuery = useAlumnos();
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState<FiltroEstado>('todos');

  const activos = (alumnosQuery.data ?? []).filter((alumno) => alumno.activo);
  const visibles = filtrarAlumnos(activos, { busqueda, estado });

  return (
    <Page>
      <PageHeader title="Alumnos" subtitle={`${activos.length} activos`} />

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          placeholder="Buscar alumno"
          aria-label="Buscar alumno"
          className="pl-10"
          value={busqueda}
          onChange={(event) => setBusqueda(event.currentTarget.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado de pago">
        {FILTROS.map((filtro) => (
          <button
            key={filtro.valor}
            type="button"
            aria-pressed={estado === filtro.valor}
            onClick={() => setEstado(filtro.valor)}
            className={cn(
              'min-h-touch rounded-chip px-4 text-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              estado === filtro.valor
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-background text-foreground hover:bg-surface',
            )}
          >
            {filtro.etiqueta}
          </button>
        ))}
      </div>

      {alumnosQuery.isPending ? (
        <EsqueletoLista conAvatar etiqueta="Cargando alumnos…" />
      ) : null}

      {alumnosQuery.isError ? (
        <ErrorBanner message={mensajeError(alumnosQuery.error)} />
      ) : null}

      {alumnosQuery.isSuccess && activos.length === 0 ? (
        <EmptyState
          title="Todavía no hay alumnos"
          description="Creá el primero para empezar a llevar el control de pagos y asistencias."
          action={
            <Button asChild>
              <Link to="/alumnos/nueva">
                <Plus className="size-4" aria-hidden="true" />
                Nuevo alumno
              </Link>
            </Button>
          }
        />
      ) : null}

      {alumnosQuery.isSuccess && activos.length > 0 && visibles.length === 0 ? (
        <EmptyState
          title="Sin resultados"
          description="No hay alumnos que coincidan con la búsqueda o el filtro."
        />
      ) : null}

      {visibles.length > 0 ? (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
          {visibles.map((alumno) => (
            <li key={alumno.id}>
              <Link
                to={`/alumnos/${alumno.id}`}
                className="flex min-h-touch items-center gap-3 p-3 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-label font-semibold"
                >
                  {iniciales(nombreCompleto(alumno))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium">
                    {nombreCompleto(alumno)}
                  </span>
                  <span className="block truncate text-caption text-muted-foreground">
                    {alumno.email}
                  </span>
                  <span className="block truncate text-caption text-muted-foreground">
                    {textoClasesRestantes(alumno.clasesRestantes)}
                  </span>
                  {alumno.asistioHoy ? (
                    <Badge variant="muted" className="mt-1">
                      Asistió hoy
                    </Badge>
                  ) : null}
                </span>
                <IndicadorPago estado={alumno.alDia ? 'al-dia' : 'pendiente'} />
                <ChevronRight
                  className="size-5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <Button
        asChild
        size="icon"
        aria-label="Nuevo alumno"
        className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] z-10 size-14 rounded-full"
      >
        <Link to="/alumnos/nueva">
          <Plus className="size-6" aria-hidden="true" />
        </Link>
      </Button>
    </Page>
  );
}

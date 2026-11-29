import { Page } from '@/components/Page';
import { EmptyState } from '@/features/muros/components/EmptyState';
import { ErrorBanner } from '@/features/muros/components/ErrorBanner';
import { useMurosResumen } from '@/features/muros/hooks/useMuros';
import { GrillaMuros } from '../components/GrillaMuros';
import { mensajeError } from '../lib/errores';

export function MurosAlumnoPage() {
  const murosQuery = useMurosResumen();
  const muros = murosQuery.data ?? [];

  return (
    <Page>
      <header className="flex flex-col gap-1">
        <h1 className="text-display">Muros</h1>
        <p className="text-body text-muted-foreground">
          Elegí un muro para ver sus boulders.
        </p>
      </header>

      {murosQuery.isError ? <ErrorBanner message={mensajeError(murosQuery.error)} /> : null}

      {murosQuery.isError ? null : murosQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando muros…</p>
      ) : muros.length === 0 ? (
        <EmptyState
          title="Todavía no hay muros"
          description="Cuando tu profe los cargue, van a aparecer acá."
        />
      ) : (
        <GrillaMuros muros={muros} />
      )}
    </Page>
  );
}

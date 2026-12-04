import { ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { hoyIso } from '@/lib/fecha';
import { pluralizar } from '@/lib/plural';
import { BouldersGlobalList } from '../components/BouldersGlobalList';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { MuroForm } from '../components/MuroForm';
import { PageHeader } from '../components/PageHeader';
import { SelectorVista, type VistaMuros } from '../components/SelectorVista';
import { useBouldersListado } from '../hooks/useBoulders';
import { useMuros } from '../hooks/useMuros';
import { estadoBoulder } from '../lib/boulders';
import { mensajeError } from '../lib/errores';

export function MurosListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const murosQuery = useMuros();
  const [creando, setCreando] = useState(false);
  const muros = murosQuery.data ?? [];
  const vista: VistaMuros = searchParams.get('vista') === 'boulders' ? 'boulders' : 'galeria';
  const listadoQuery = useBouldersListado(vista === 'boulders');
  const hoy = hoyIso();

  const conteoBoulders = useMemo(() => {
    const boulders = listadoQuery.data ?? [];
    const visibles = boulders.filter(
      (boulder) => estadoBoulder(boulder, hoy) === 'visible',
    ).length;

    return {
      total: boulders.length,
      visibles,
    };
  }, [listadoQuery.data, hoy]);

  function cambiarVista(nueva: VistaMuros) {
    setSearchParams(nueva === 'boulders' ? { vista: 'boulders' } : {}, { replace: true });

    if (nueva === 'galeria') {
      setCreando(false);
    }
  }

  const subtitulo =
    vista === 'boulders'
      ? listadoQuery.data
        ? `${pluralizar(conteoBoulders.total, 'boulder', 'boulders')} · ${pluralizar(
            conteoBoulders.visibles,
            'visible',
            'visibles',
          )}`
        : 'Todos los boulders'
      : pluralizar(muros.length, 'muro', 'muros');

  return (
    <Page>
      <PageHeader
        title="Muros"
        subtitle={subtitulo}
        actions={
          vista === 'galeria' ? (
            <Button size="icon" aria-label="Nuevo muro" onClick={() => setCreando(true)}>
              <Plus className="size-5" aria-hidden="true" />
            </Button>
          ) : undefined
        }
      />

      <SelectorVista vista={vista} onChange={cambiarVista} />

      {vista === 'boulders' ? (
        <BouldersGlobalList onNuevoBoulder={() => cambiarVista('galeria')} />
      ) : (
        <>
          {creando ? (
            <MuroForm
              onGuardado={(muro) => {
                setCreando(false);
                void navigate(`/muros/${muro.id}`);
              }}
              onCancelar={() => setCreando(false)}
            />
          ) : null}

          {murosQuery.isPending ? (
            <p className="text-body text-muted-foreground">Cargando muros…</p>
          ) : null}

          {murosQuery.isError ? <ErrorBanner message={mensajeError(murosQuery.error)} /> : null}

          {murosQuery.isSuccess && muros.length === 0 && !creando ? (
            <EmptyState
              title="Todavía no hay muros"
              description="Creá un muro y subí una o más fotos para marcar sus boulders."
              action={
                <Button onClick={() => setCreando(true)}>
                  <Plus className="size-4" aria-hidden="true" />
                  Nuevo muro
                </Button>
              }
            />
          ) : null}

          {muros.length > 0 ? (
            <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
              {muros.map((muro) => (
                <li key={muro.id}>
                  <Link
                    to={`/muros/${muro.id}`}
                    className="flex min-h-touch items-center gap-3 p-3 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body font-medium">{muro.nombre}</span>
                      {muro.descripcion ? (
                        <span className="block truncate text-caption text-muted-foreground">
                          {muro.descripcion}
                        </span>
                      ) : null}
                    </span>
                    <ChevronRight
                      className="size-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </Page>
  );
}

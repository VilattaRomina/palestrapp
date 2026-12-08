import { Mountain, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { hoyIso } from '@/lib/fecha';
import { pluralizar } from '@/lib/plural';
import { BouldersGlobalList } from '../components/BouldersGlobalList';
import { PageHeader } from '../components/PageHeader';
import { useBouldersListado } from '../hooks/useBoulders';
import { estadoBoulder } from '../lib/boulders';

export function BouldersListPage() {
  const navigate = useNavigate();
  const listadoQuery = useBouldersListado();
  const hoy = hoyIso();

  const conteo = useMemo(() => {
    const boulders = listadoQuery.data ?? [];

    return {
      total: boulders.length,
      visibles: boulders.filter((boulder) => estadoBoulder(boulder, hoy) === 'visible').length,
    };
  }, [listadoQuery.data, hoy]);

  const subtitulo = listadoQuery.data
    ? `${pluralizar(conteo.total, 'boulder', 'boulders')} · ${pluralizar(
        conteo.visibles,
        'visible',
        'visibles',
      )}`
    : 'Todos los boulders';

  return (
    <Page>
      <PageHeader
        title="Boulders"
        subtitle={subtitulo}
        actions={
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/boulders/muros">
                <Mountain className="size-4" aria-hidden="true" />
                Muros y fotos
              </Link>
            </Button>
            <Button
              size="icon"
              aria-label="Nuevo boulder"
              onClick={() => {
                void navigate('/boulders/nuevo');
              }}
            >
              <Plus className="size-5" aria-hidden="true" />
            </Button>
          </div>
        }
      />

      <BouldersGlobalList
        onNuevoBoulder={() => {
          void navigate('/boulders/nuevo');
        }}
      />
    </Page>
  );
}

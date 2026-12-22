import { Mountain, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Page } from '@/components/Page';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { BouldersGlobalList } from '../components/BouldersGlobalList';

export function BouldersListPage() {
  const navigate = useNavigate();

  return (
    <Page>
      <PageHeader
        title="Boulders"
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

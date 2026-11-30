import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FotoUploader } from '../components/FotoUploader';
import { MuroForm } from '../components/MuroForm';
import { PageHeader } from '../components/PageHeader';
import { useDarDeBajaMuro, useFotos, useMuro } from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';

export function MuroDetallePage() {
  const { muroId } = useParams<{ muroId: string }>();
  const navigate = useNavigate();
  const muroQuery = useMuro(muroId);
  const fotosQuery = useFotos(muroId);
  const darDeBaja = useDarDeBajaMuro();
  const [editando, setEditando] = useState(false);
  const [confirmandoBaja, setConfirmandoBaja] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const muro = muroQuery.data;

  async function confirmarBaja() {
    if (!muro) {
      return;
    }

    setErrorAccion(null);

    try {
      await darDeBaja.mutateAsync(muro.id);
      await navigate('/muros');
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  }

  if (muroQuery.isPending) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/muros" />
        <p className="text-body text-muted-foreground">Cargando muro…</p>
      </Page>
    );
  }

  if (muroQuery.isError) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/muros" />
        <ErrorBanner message={mensajeError(muroQuery.error)} />
      </Page>
    );
  }

  if (!muro) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/muros" />
        <EmptyState
          title="Muro no encontrado"
          description="Puede haberse dado de baja o el enlace no es válido."
          action={
            <Button asChild>
              <Link to="/muros">Volver a muros</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  const fotos = fotosQuery.data ?? [];

  return (
    <Page>
      <PageHeader
        title={muro.nombre}
        subtitle={muro.descripcion}
        backTo="/muros"
        actions={
          <Badge variant={muro.activo ? 'filled' : 'outline'}>
            {muro.activo ? 'Activo' : 'Dado de baja'}
          </Badge>
        }
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      {editando ? (
        <MuroForm
          muro={muro}
          onGuardado={() => setEditando(false)}
          onCancelar={() => setEditando(false)}
        />
      ) : (
        <Button variant="outline" onClick={() => setEditando(true)}>
          <Pencil className="size-4" aria-hidden="true" />
          Editar muro
        </Button>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-subtitle">Fotos</h2>

        {fotosQuery.isPending ? (
          <p className="text-body text-muted-foreground">Cargando fotos…</p>
        ) : null}

        {fotosQuery.isError ? <ErrorBanner message={mensajeError(fotosQuery.error)} /> : null}

        {fotosQuery.isSuccess && fotos.length === 0 ? (
          <EmptyState
            title="El muro no tiene fotos"
            description="Subí una foto del muro para empezar a marcar boulders."
          />
        ) : null}

        {fotos.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fotos.map((foto) => (
              <li key={foto.id}>
                <Link
                  to={`/muros/${muro.id}/fotos/${foto.id}`}
                  className="flex flex-col overflow-hidden rounded-card border border-border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                >
                  <img
                    src={foto.thumbUrl}
                    alt={`Foto ${foto.orden + 1} de ${muro.nombre}`}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                  <span className="flex min-h-touch items-center justify-between px-3 text-label">
                    Foto {foto.orden + 1}
                    <Plus className="size-4 text-muted-foreground" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        {muro.activo ? <FotoUploader muroId={muro.id} /> : null}
      </section>

      <section className="flex flex-col gap-3">
        {confirmandoBaja ? (
          <div className="flex flex-col gap-3 rounded-card border-2 border-foreground p-4">
            <div>
              <p className="text-subtitle">Dar de baja “{muro.nombre}”</p>
              <p className="mt-1 text-body text-muted-foreground">
                Deja de aparecer en el listado. Sus fotos y boulders se conservan.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                disabled={darDeBaja.isPending}
                onClick={() => {
                  void confirmarBaja();
                }}
              >
                {darDeBaja.isPending ? 'Dando de baja…' : 'Dar de baja'}
              </Button>
              <Button variant="outline" onClick={() => setConfirmandoBaja(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : muro.activo ? (
          <Button variant="outline" onClick={() => setConfirmandoBaja(true)}>
            Dar de baja
          </Button>
        ) : null}
      </section>
    </Page>
  );
}

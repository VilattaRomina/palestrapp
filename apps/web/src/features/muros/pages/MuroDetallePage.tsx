import { Pencil, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { EsqueletoPantalla, EsqueletoTarjetas } from '@/components/Skeleton';
import { Page } from '@/components/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { pluralizar } from '@/lib/plural';
import { toastError, toastExito } from '@/lib/toast';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { FotoUploader } from '../components/FotoUploader';
import { MuroForm } from '../components/MuroForm';
import { PageHeader } from '@/components/PageHeader';
import { useBouldersListado } from '../hooks/useBoulders';
import {
  useDarDeBajaMuro,
  useEliminarFoto,
  useFotos,
  useMuro,
} from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';

export function MuroDetallePage() {
  const { muroId } = useParams<{ muroId: string }>();
  const navigate = useNavigate();
  const muroQuery = useMuro(muroId);
  const fotosQuery = useFotos(muroId);
  const listadoQuery = useBouldersListado();
  const darDeBaja = useDarDeBajaMuro();
  const eliminarFoto = useEliminarFoto();
  const [editando, setEditando] = useState(false);
  const [confirmandoBaja, setConfirmandoBaja] = useState(false);
  const [fotoAEliminar, setFotoAEliminar] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const muro = muroQuery.data;
  const fotos = fotosQuery.data ?? [];
  const boulders = useMemo(() => listadoQuery.data ?? [], [listadoQuery.data]);
  const conteoListo = listadoQuery.isSuccess;

  const conteoPorFoto = useMemo(() => {
    const conteos = new Map<string, number>();

    for (const boulder of boulders) {
      conteos.set(boulder.muroFotoId, (conteos.get(boulder.muroFotoId) ?? 0) + 1);
    }

    return conteos;
  }, [boulders]);

  const totalBoulders = useMemo(
    () => boulders.filter((boulder) => boulder.muroId === muroId).length,
    [boulders, muroId],
  );

  const bouldersFotoEliminar = fotoAEliminar ? (conteoPorFoto.get(fotoAEliminar) ?? 0) : 0;

  async function confirmarBaja() {
    if (!muro) {
      return;
    }

    setErrorAccion(null);

    try {
      await darDeBaja.mutateAsync(muro.id);
      toastExito('Muro dado de baja');
      await navigate('/boulders/muros');
    } catch (error) {
      setErrorAccion(mensajeError(error));
      toastError(error, 'No se pudo dar de baja el muro');
    }
  }

  async function confirmarEliminarFoto() {
    if (!muro || !fotoAEliminar) {
      return;
    }

    setErrorAccion(null);

    try {
      await eliminarFoto.mutateAsync({ id: fotoAEliminar, muroId: muro.id });
      setFotoAEliminar(null);
      toastExito('Foto eliminada');
    } catch (error) {
      setErrorAccion(mensajeError(error));
      toastError(error, 'No se pudo eliminar la foto');
    }
  }

  if (muroQuery.isPending) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/boulders/muros" />
        <EsqueletoPantalla etiqueta="Cargando muro…" />
      </Page>
    );
  }

  if (muroQuery.isError) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/boulders/muros" />
        <ErrorBanner message={mensajeError(muroQuery.error)} />
      </Page>
    );
  }

  if (!muro) {
    return (
      <Page>
        <PageHeader title="Muro" backTo="/boulders/muros" />
        <EmptyState
          title="Muro no encontrado"
          description="Puede haberse dado de baja o el enlace no es válido."
          action={
            <Button asChild>
              <Link to="/boulders/muros">Volver a muros</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title={muro.nombre}
        subtitle={muro.descripcion}
        backTo="/boulders/muros"
        actions={
          <Badge variant={muro.activo ? 'filled' : 'outline'}>
            {muro.activo ? 'Activo' : 'Dado de baja'}
          </Badge>
        }
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      {listadoQuery.isError ? (
        <ErrorBanner message="No se pudieron contar los boulders del muro. Reintentá para eliminar fotos o dar de baja." />
      ) : null}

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
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-subtitle">Fotos</h2>
          <span className="text-caption text-muted-foreground">
            {pluralizar(totalBoulders, 'boulder', 'boulders')}
          </span>
        </div>

        {fotosQuery.isPending ? (
          <EsqueletoTarjetas conMiniatura tarjetas={2} etiqueta="Cargando fotos…" />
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
            {fotos.map((foto) => {
              const cantidad = conteoPorFoto.get(foto.id) ?? 0;

              return (
                <li
                  key={foto.id}
                  className="flex flex-col overflow-hidden rounded-card border border-border bg-surface"
                >
                  <img
                    src={foto.thumbUrl}
                    alt={`Foto ${foto.orden + 1} de ${muro.nombre}`}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-label">Foto {foto.orden + 1}</p>
                      <p className="text-caption text-muted-foreground">
                        {pluralizar(cantidad, 'boulder', 'boulders')}
                      </p>
                    </div>
                    {muro.activo ? (
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Eliminar foto ${foto.orden + 1}`}
                        disabled={!conteoListo}
                        onClick={() => setFotoAEliminar(foto.id)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}

        {muro.activo ? <FotoUploader muroId={muro.id} /> : null}
      </section>

      <section className="flex flex-col gap-3">
        {muro.activo ? (
          <Button
            variant="outline"
            disabled={!conteoListo}
            onClick={() => setConfirmandoBaja(true)}
          >
            Dar de baja
          </Button>
        ) : null}
      </section>

      <ConfirmacionDialog
        open={confirmandoBaja}
        onOpenChange={setConfirmandoBaja}
        titulo={`¿Dar de baja “${muro.nombre}”?`}
        descripcion={
          totalBoulders > 0
            ? `Este muro tiene ${pluralizar(
                totalBoulders,
                'boulder',
                'boulders',
              )}. Si lo das de baja, dejan de verse en la app. Sus fotos y marcadores se conservan.`
            : 'Deja de aparecer en el listado. Sus fotos se conservan.'
        }
        textoConfirmar="Dar de baja"
        pendiente={darDeBaja.isPending}
        confirmar={() => {
          void confirmarBaja();
        }}
      />

      <ConfirmacionDialog
        open={fotoAEliminar !== null}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setFotoAEliminar(null);
          }
        }}
        titulo="¿Eliminar esta foto?"
        descripcion={
          bouldersFotoEliminar > 0
            ? `Esta foto tiene ${pluralizar(
                bouldersFotoEliminar,
                'boulder',
                'boulders',
              )}. Si la eliminás, también se eliminan esos boulders y sus marcadores. No se puede deshacer.`
            : 'Se elimina la foto y no se puede recuperar.'
        }
        textoConfirmar="Eliminar"
        pendiente={eliminarFoto.isPending}
        confirmar={() => {
          void confirmarEliminarFoto();
        }}
      />
    </Page>
  );
}

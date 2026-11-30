import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Page } from '@/components/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { BoulderConMarcadores } from '@/services/types';
import { BoulderCanvas } from '../components/BoulderCanvas';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageHeader } from '../components/PageHeader';
import { useEliminarBoulder, useBoulders } from '../hooks/useBoulders';
import { useEliminarFoto, useFotos, useMuro } from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';

export function FotoBouldersPage() {
  const { muroId, fotoId } = useParams<{ muroId: string; fotoId: string }>();
  const navigate = useNavigate();
  const muroIdSeguro = muroId ?? '';
  const fotoIdSeguro = fotoId ?? '';
  const muroQuery = useMuro(muroId);
  const fotosQuery = useFotos(muroId);
  const bouldersQuery = useBoulders(fotoId);
  const eliminarBoulder = useEliminarBoulder();
  const eliminarFoto = useEliminarFoto();
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);
  const [borrando, setBorrando] = useState<BoulderConMarcadores | null>(null);
  const [borrandoFoto, setBorrandoFoto] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const foto = fotosQuery.data?.find((item) => item.id === fotoIdSeguro);
  const boulders = useMemo(() => bouldersQuery.data ?? [], [bouldersQuery.data]);
  const seleccionado = boulders.find((boulder) => boulder.id === seleccionadoId);

  useEffect(() => {
    if (boulders.length === 0) {
      if (seleccionadoId !== null) {
        setSeleccionadoId(null);
      }

      return;
    }

    if (!seleccionadoId || !boulders.some((boulder) => boulder.id === seleccionadoId)) {
      setSeleccionadoId(boulders[0]?.id ?? null);
    }
  }, [boulders, seleccionadoId]);

  async function confirmarEliminar() {
    if (!borrando) {
      return;
    }

    setErrorAccion(null);

    try {
      await eliminarBoulder.mutateAsync({ id: borrando.id, muroFotoId: fotoIdSeguro });
      setBorrando(null);
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  }

  async function confirmarEliminarFoto() {
    setErrorAccion(null);

    try {
      await eliminarFoto.mutateAsync({ id: fotoIdSeguro, muroId: muroIdSeguro });
      void navigate(`/muros/${muroIdSeguro}`);
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  }

  if (fotosQuery.isPending || bouldersQuery.isPending) {
    return (
      <Page>
        <PageHeader title="Boulders" backTo={`/muros/${muroIdSeguro}`} />
        <p className="text-body text-muted-foreground">Cargando boulders…</p>
      </Page>
    );
  }

  if (fotosQuery.isError) {
    return (
      <Page>
        <PageHeader title="Boulders" backTo={`/muros/${muroIdSeguro}`} />
        <ErrorBanner message={mensajeError(fotosQuery.error)} />
      </Page>
    );
  }

  if (bouldersQuery.isError) {
    return (
      <Page>
        <PageHeader title="Boulders" backTo={`/muros/${muroIdSeguro}`} />
        <ErrorBanner message={mensajeError(bouldersQuery.error)} />
      </Page>
    );
  }

  if (!foto) {
    return (
      <Page>
        <PageHeader title="Boulders" backTo={`/muros/${muroIdSeguro}`} />
        <EmptyState
          title="Foto no encontrada"
          description="El enlace no es válido o la foto ya no existe."
          action={
            <Button asChild>
              <Link to={`/muros/${muroIdSeguro}`}>Volver al muro</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Boulders"
        subtitle={muroQuery.data?.nombre ?? `Foto ${foto.orden + 1}`}
        backTo={`/muros/${muroIdSeguro}`}
        actions={
          <div className="flex gap-2">
            <Button asChild size="icon" aria-label="Nuevo boulder">
              <Link to={`/muros/${muroIdSeguro}/fotos/${fotoIdSeguro}/boulder/nuevo`}>
                <Plus className="size-5" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Eliminar foto"
              onClick={() => setBorrandoFoto(true)}
            >
              <Trash2 className="size-5" aria-hidden="true" />
            </Button>
          </div>
        }
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      {borrandoFoto ? (
        <div className="flex flex-col gap-3 rounded-card border-2 border-foreground p-4">
          <p className="text-subtitle">¿Eliminar esta foto?</p>
          <p className="text-body text-muted-foreground">
            Se eliminan sus boulders y no se podrá recuperar.
          </p>
          <div className="flex gap-2">
            <Button
              disabled={eliminarFoto.isPending}
              onClick={() => {
                void confirmarEliminarFoto();
              }}
            >
              {eliminarFoto.isPending ? 'Eliminando…' : 'Eliminar'}
            </Button>
            <Button variant="outline" onClick={() => setBorrandoFoto(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : null}

      {borrando ? (
        <div className="flex flex-col gap-3 rounded-card border-2 border-foreground p-4">
          <p className="text-subtitle">¿Eliminar “{borrando.nombre}”?</p>
          <p className="text-body text-muted-foreground">
            El boulder y sus marcadores dejan de verse, pero se conservan.
          </p>
          <div className="flex gap-2">
            <Button
              disabled={eliminarBoulder.isPending}
              onClick={() => {
                void confirmarEliminar();
              }}
            >
              {eliminarBoulder.isPending ? 'Eliminando…' : 'Eliminar'}
            </Button>
            <Button variant="outline" onClick={() => setBorrando(null)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : null}

      <BoulderCanvas imagenUrl={foto.url} marcadores={seleccionado?.marcadores ?? []} />

      {seleccionado ? (
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="filled">{seleccionado.grado}</Badge>
          <span className="min-w-0 flex-1 truncate text-body font-medium">{seleccionado.nombre}</span>
          {seleccionado.colorToma ? (
            <span className="text-caption text-muted-foreground">{seleccionado.colorToma}</span>
          ) : null}
        </div>
      ) : null}

      {boulders.length === 0 ? (
        <EmptyState
          title="Esta foto no tiene boulders"
          description="Marcá la salida, las manos, los pies y el final de cada boulder."
          action={
            <Button asChild>
              <Link to={`/muros/${muroIdSeguro}/fotos/${fotoIdSeguro}/boulder/nuevo`}>
                <Plus className="size-4" aria-hidden="true" />
                Nuevo boulder
              </Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
          {boulders.map((boulder) => {
            const activo = boulder.id === seleccionadoId;

            return (
              <li key={boulder.id} className="flex items-center gap-2 p-3">
                <button
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setSeleccionadoId(boulder.id)}
                  className={cn(
                    'min-h-touch min-w-0 flex-1 rounded-field px-2 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground',
                    activo ? 'bg-surface' : 'hover:bg-surface',
                  )}
                >
                  <span className="block truncate text-body font-medium">{boulder.nombre}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge variant={activo ? 'filled' : 'outline'}>{boulder.grado}</Badge>
                    {boulder.colorToma ? (
                      <span className="text-caption text-muted-foreground">
                        {boulder.colorToma}
                      </span>
                    ) : null}
                  </span>
                </button>
                <Button asChild variant="outline" size="icon" aria-label={`Editar ${boulder.nombre}`}>
                  <Link to={`/muros/${muroIdSeguro}/fotos/${fotoIdSeguro}/boulder/${boulder.id}`}>
                    <Pencil className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Eliminar ${boulder.nombre}`}
                  onClick={() => setBorrando(boulder)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}

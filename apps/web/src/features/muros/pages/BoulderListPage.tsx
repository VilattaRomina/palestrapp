import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Grado } from '@pale/shared';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { Page } from '@/components/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BoulderCanvas } from '../components/BoulderCanvas';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { FiltroEstado } from '../components/FiltroEstado';
import { FiltroGrado } from '../components/FiltroGrado';
import { PageHeader } from '../components/PageHeader';
import { useBoulders } from '../hooks/useBoulders';
import { useEliminarFoto, useFotos, useMuro } from '../hooks/useMuros';
import {
  filtrarPorEstado,
  filtrarPorGrado,
  gradosDisponibles,
  type EstadoBoulder,
} from '../lib/boulders';
import { mensajeError } from '../lib/errores';

export function BoulderListPage() {
  const { muroId, fotoId } = useParams<{ muroId: string; fotoId: string }>();
  const navigate = useNavigate();
  const muroIdSeguro = muroId ?? '';
  const fotoIdSeguro = fotoId ?? '';
  const muroQuery = useMuro(muroId);
  const fotosQuery = useFotos(muroId);
  const bouldersQuery = useBoulders(fotoId);
  const eliminarFoto = useEliminarFoto();
  const [grado, setGrado] = useState<Grado | 'todos'>('todos');
  const [estado, setEstado] = useState<EstadoBoulder>('todos');
  const [borrandoFoto, setBorrandoFoto] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const foto = fotosQuery.data?.find((item) => item.id === fotoIdSeguro);
  const boulders = useMemo(() => bouldersQuery.data ?? [], [bouldersQuery.data]);
  const grados = useMemo(() => gradosDisponibles(boulders), [boulders]);
  const visibles = boulders.filter((boulder) => boulder.visible).length;

  const ordenados = useMemo(
    () => [...boulders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [boulders],
  );
  const filtrados = useMemo(
    () => filtrarPorEstado(filtrarPorGrado(ordenados, grado), estado),
    [ordenados, grado, estado],
  );

  useEffect(() => {
    if (grado !== 'todos' && !grados.includes(grado)) {
      setGrado('todos');
    }
  }, [grado, grados]);

  const nuevoBoulderUrl = `/muros/${muroIdSeguro}/fotos/${fotoIdSeguro}/boulder/nuevo`;

  async function confirmarEliminarFoto() {
    setErrorAccion(null);

    try {
      await eliminarFoto.mutateAsync({ id: fotoIdSeguro, muroId: muroIdSeguro });
      void navigate(`/muros/${muroIdSeguro}`);
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  }

  function verTodos() {
    setGrado('todos');
    setEstado('todos');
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
        title={muroQuery.data?.nombre ?? 'Boulders'}
        subtitle={`Foto ${foto.orden + 1} · ${boulders.length} boulders · ${visibles} visibles`}
        backTo={`/muros/${muroIdSeguro}`}
        actions={
          <Button
            variant="outline"
            size="icon"
            aria-label="Eliminar foto"
            onClick={() => setBorrandoFoto(true)}
          >
            <Trash2 className="size-5" aria-hidden="true" />
          </Button>
        }
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="flex flex-col gap-2">
        <FiltroGrado grados={grados} seleccionado={grado} onChange={setGrado} />
        <FiltroEstado seleccionado={estado} onChange={setEstado} />
      </div>

      {boulders.length === 0 ? (
        <EmptyState
          title="Esta foto no tiene boulders"
          description="Marcá la salida, las manos, los pies y el final de cada boulder."
          action={
            <Button asChild>
              <Link to={nuevoBoulderUrl}>
                <Plus className="size-4" aria-hidden="true" />
                Nuevo boulder
              </Link>
            </Button>
          }
        />
      ) : filtrados.length === 0 ? (
        <EmptyState
          title="No hay boulders con esos filtros"
          description="Probá con otro grado u otro estado."
          action={
            <Button variant="outline" onClick={verTodos}>
              Ver todos
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {filtrados.map((boulder) => (
            <li key={boulder.id}>
              <Link
                to={`/muros/${muroIdSeguro}/fotos/${fotoIdSeguro}/boulder/${boulder.id}`}
                className={cn(
                  'flex items-center gap-3 rounded-card border border-border p-2 pr-3 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground',
                  !boulder.visible && 'opacity-70',
                )}
              >
                <div className="w-24 shrink-0">
                  <BoulderCanvas
                    imagenUrl={foto.thumbUrl}
                    marcadores={boulder.marcadores}
                    altoMaximo={96}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium">{boulder.nombre}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge variant="filled">{boulder.grado}</Badge>
                    <Badge variant={boulder.visible ? 'outline' : 'muted'}>
                      {boulder.visible ? 'Visible' : 'Oculto'}
                    </Badge>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Button asChild className="w-full">
        <Link to={nuevoBoulderUrl}>
          <Plus className="size-4" aria-hidden="true" />
          Nuevo boulder
        </Link>
      </Button>

      <ConfirmacionDialog
        open={borrandoFoto}
        onOpenChange={setBorrandoFoto}
        titulo="¿Eliminar esta foto?"
        descripcion="Se eliminan sus boulders y no se podrá recuperar."
        textoConfirmar="Eliminar"
        pendiente={eliminarFoto.isPending}
        confirmar={() => {
          void confirmarEliminarFoto();
        }}
      />
    </Page>
  );
}

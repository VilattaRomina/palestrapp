import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { Page } from '@/components/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatoFecha, hoyIso } from '@/lib/fecha';
import { toastError, toastExito } from '@/lib/toast';
import { BoulderCanvas } from '../components/BoulderCanvas';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { LeyendaMarcadores } from '../components/LeyendaMarcadores';
import { PageHeader } from '../components/PageHeader';
import {
  useBoulder,
  useCambiarVisibilidadBoulder,
  useEliminarBoulder,
} from '../hooks/useBoulders';
import { estadoBoulder } from '../lib/boulders';
import { mensajeError } from '../lib/errores';

export function BoulderDetallePage() {
  const { boulderId } = useParams<{ boulderId: string }>();
  const navigate = useNavigate();
  const boulderQuery = useBoulder(boulderId);
  const cambiarVisibilidad = useCambiarVisibilidadBoulder();
  const eliminarBoulder = useEliminarBoulder();
  const [confirmandoEliminar, setConfirmandoEliminar] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const boulder = boulderQuery.data;
  const hoy = hoyIso();

  async function alternarVisibilidad() {
    if (!boulder) {
      return;
    }

    setErrorAccion(null);

    try {
      await cambiarVisibilidad.mutateAsync({
        id: boulder.id,
        visible: !boulder.visible,
        muroFotoId: boulder.muroFotoId,
      });
      toastExito(boulder.visible ? 'Boulder oculto' : 'Boulder visible');
    } catch (error) {
      setErrorAccion(mensajeError(error));
      toastError(error, 'No se pudo cambiar la visibilidad del boulder');
    }
  }

  async function confirmarEliminar() {
    if (!boulder) {
      return;
    }

    setErrorAccion(null);

    try {
      await eliminarBoulder.mutateAsync({ id: boulder.id, muroFotoId: boulder.muroFotoId });
      toastExito('Boulder eliminado');
      void navigate('/boulders');
    } catch (error) {
      setErrorAccion(mensajeError(error));
      toastError(error, 'No se pudo eliminar el boulder');
    }
  }

  if (boulderQuery.isPending) {
    return (
      <Page>
        <PageHeader title="Boulder" backTo="/boulders" />
        <p className="text-body text-muted-foreground">Cargando boulder…</p>
      </Page>
    );
  }

  if (boulderQuery.isError) {
    return (
      <Page>
        <PageHeader title="Boulder" backTo="/boulders" />
        <ErrorBanner message={mensajeError(boulderQuery.error)} />
      </Page>
    );
  }

  if (!boulder) {
    return (
      <Page>
        <PageHeader title="Boulder" backTo="/boulders" />
        <EmptyState
          title="Boulder no encontrado"
          description="Puede haberse eliminado o el enlace no es válido."
          action={
            <Button asChild>
              <Link to="/boulders">Volver a boulders</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  const estado = estadoBoulder(boulder, hoy);

  return (
    <Page>
      <PageHeader
        title={boulder.nombre}
        subtitle={`${boulder.muroNombre} · Foto ${boulder.fotoOrden + 1}`}
        backTo="/boulders"
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="filled">{boulder.grado}</Badge>
        <Badge
          variant={estado === 'visible' ? 'outline' : estado === 'oculto' ? 'muted' : 'filled'}
        >
          {estado === 'visible' ? 'Visible' : estado === 'oculto' ? 'Oculto' : 'Vencido'}
        </Badge>
        {boulder.fechaVencimiento ? (
          <span className="text-caption text-muted-foreground">
            {estado === 'vencido' ? 'Venció el' : 'Vence el'}{' '}
            {formatoFecha(boulder.fechaVencimiento)}
          </span>
        ) : null}
      </div>

      <BoulderCanvas imagenUrl={boulder.url} marcadores={boulder.marcadores} zoom />

      <LeyendaMarcadores />

      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link to={`/boulders/${boulder.id}/editar`}>
            <Pencil className="size-4" aria-hidden="true" />
            Editar
          </Link>
        </Button>
        <Button
          variant="outline"
          disabled={cambiarVisibilidad.isPending}
          onClick={() => {
            void alternarVisibilidad();
          }}
        >
          {boulder.visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
          {boulder.visible ? 'Ocultar' : 'Mostrar'}
        </Button>
        <Button variant="outline" onClick={() => setConfirmandoEliminar(true)}>
          <Trash2 className="size-4" aria-hidden="true" />
          Eliminar
        </Button>
      </div>

      <ConfirmacionDialog
        open={confirmandoEliminar}
        onOpenChange={setConfirmandoEliminar}
        titulo={`¿Eliminar “${boulder.nombre}”?`}
        descripcion="El boulder y sus marcadores dejan de verse, pero se conservan."
        textoConfirmar="Eliminar"
        pendiente={eliminarBoulder.isPending}
        confirmar={() => {
          void confirmarEliminar();
        }}
      />
    </Page>
  );
}

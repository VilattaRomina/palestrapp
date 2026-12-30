import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Grado } from '@pale/shared';
import { Page } from '@/components/Page';
import { IconoCargando } from '@/components/Cargando';
import { EsqueletoPantalla } from '@/components/Skeleton';
import { Button } from '@/components/ui/button';
import { toastError, toastExito } from '@/lib/toast';
import { guardarBoulderSchema } from '@/services/muroSchemas';
import type { MuroFotoGaleria } from '@/services/types';
import { ControlesEditorBoulder } from '../components/ControlesEditorBoulder';
import { DialogoCambioFoto } from '../components/DialogoCambioFoto';
import { EditorMarcadores } from '../components/EditorMarcadores';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { PageHeader } from '@/components/PageHeader';
import { PanelDetallesBoulder } from '../components/PanelDetallesBoulder';
import { PanelTipoMarcador } from '../components/PanelTipoMarcador';
import { SelectorFoto } from '../components/SelectorFoto';
import { useBoulder, useGuardarBoulder } from '../hooks/useBoulders';
import { useEditorMarcadores } from '../hooks/useEditorMarcadores';
import { useFotosGaleria } from '../hooks/useMuros';
import {
  evaluarCambioFoto,
  marcadoresTrasCambioFoto,
  type DecisionCambioFoto,
} from '../lib/cambioFoto';
import { mensajeError } from '../lib/errores';
import { fotoUnica } from '../lib/selectorFoto';

export function EditorBoulderPage() {
  const { boulderId } = useParams<{ boulderId: string }>();
  const navigate = useNavigate();
  const esNueva = !boulderId;
  const boulderIdSeguro = boulderId ?? '';
  const boulderQuery = useBoulder(esNueva ? undefined : boulderId);
  const fotosQuery = useFotosGaleria();
  const guardarBoulder = useGuardarBoulder();
  const boulder = esNueva ? undefined : boulderQuery.data;
  const {
    seleccionado,
    panelAbierto,
    borrador,
    marcadores,
    puedeEliminar,
    cargar,
    tocar,
    seleccionar,
    elegirTipo,
    cerrarPanel,
    mover,
    cambiarSecuencia,
    eliminarSeleccionado,
    reemplazarMarcadores,
  } = useEditorMarcadores();

  const [fotoSeleccionada, setFotoSeleccionada] = useState<MuroFotoGaleria | null>(null);
  const [mostrandoSelector, setMostrandoSelector] = useState(esNueva);
  const [mostrandoDetalles, setMostrandoDetalles] = useState(false);
  const [fotoPendiente, setFotoPendiente] = useState<MuroFotoGaleria | null>(null);
  const [nombre, setNombre] = useState('');
  const [grado, setGrado] = useState<Grado>('6a');
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [ocultandoMarcadores, setOcultandoMarcadores] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cargadoRef = useRef<string | null>(null);
  const preseleccionHechaRef = useRef(false);

  const volver = esNueva ? '/boulders' : `/boulders/${boulderIdSeguro}`;

  useEffect(() => {
    if (!esNueva || preseleccionHechaRef.current || !fotosQuery.data) {
      return;
    }

    const unica = fotoUnica(fotosQuery.data);

    if (unica) {
      preseleccionHechaRef.current = true;
      setFotoSeleccionada(unica);
      setMostrandoSelector(false);
    }
  }, [esNueva, fotosQuery.data]);

  useEffect(() => {
    if (esNueva || !boulder || cargadoRef.current === boulder.id) {
      return;
    }

    const fotoActual: MuroFotoGaleria = {
      id: boulder.muroFotoId,
      muroId: boulder.muroId,
      muroNombre: boulder.muroNombre,
      path: '',
      thumbPath: '',
      orden: boulder.fotoOrden,
      url: boulder.url,
      thumbUrl: boulder.thumbUrl,
      createdAt: boulder.createdAt,
      updatedAt: boulder.updatedAt,
    };

    setNombre(boulder.nombre);
    setGrado(boulder.grado);
    setFechaVencimiento(boulder.fechaVencimiento ?? '');
    cargar(
      boulder.marcadores.map((marcador) => ({
        tipo: marcador.tipo,
        x: marcador.x,
        y: marcador.y,
        rx: marcador.rx,
        ry: marcador.ry,
        ...(marcador.secuencia === undefined ? {} : { secuencia: marcador.secuencia }),
      })),
    );
    setFotoSeleccionada(fotoActual);
    setMostrandoSelector(false);
    setMostrandoDetalles(false);
    setError(null);
    cargadoRef.current = boulder.id;
  }, [boulder, esNueva, cargar]);

  function alElegirFoto(foto: MuroFotoGaleria) {
    const estadoCambio = evaluarCambioFoto({
      fotoActualId: fotoSeleccionada?.id ?? '',
      nuevaFotoId: foto.id,
      totalMarcadores: marcadores.length,
    });

    if (estadoCambio === 'sin-cambios') {
      setMostrandoSelector(false);
      return;
    }

    if (estadoCambio === 'directo') {
      setFotoSeleccionada(foto);
      setMostrandoSelector(false);
      return;
    }

    setFotoPendiente(foto);
  }

  function decidirCambioFoto(decision: DecisionCambioFoto) {
    if (!fotoPendiente) {
      return;
    }

    reemplazarMarcadores(marcadoresTrasCambioFoto(marcadores, decision));
    setFotoSeleccionada(fotoPendiente);
    setFotoPendiente(null);
    setMostrandoSelector(false);
  }

  function cancelarSelector() {
    if (fotoSeleccionada) {
      setMostrandoSelector(false);
      return;
    }

    void navigate(volver);
  }

  function cerrarPaneles() {
    if (mostrandoDetalles) {
      setMostrandoDetalles(false);
    }

    if (panelAbierto) {
      cerrarPanel();
    }
  }

  async function alGuardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!fotoSeleccionada) {
      setError('Elegí una foto para el boulder.');
      return;
    }

    const resultado = guardarBoulderSchema.safeParse({
      ...(esNueva ? {} : { id: boulderId }),
      muroFotoId: fotoSeleccionada.id,
      nombre,
      grado,
      fechaVencimiento: fechaVencimiento === '' ? null : fechaVencimiento,
      marcadores,
    });

    if (!resultado.success) {
      cerrarPanel();
      setMostrandoDetalles(true);
      setError(resultado.error.issues[0]?.message ?? 'Revisá los datos del boulder');
      return;
    }

    try {
      await guardarBoulder.mutateAsync(resultado.data);
      toastExito(esNueva ? 'Boulder creado' : 'Boulder guardado');
      await navigate(volver);
    } catch (err) {
      setError(mensajeError(err));
      toastError(err, 'No se pudo guardar el boulder');
    }
  }

  if (!esNueva && boulderQuery.isPending) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
        <Page>
          <PageHeader title="Editar boulder" backTo={volver} />
          <EsqueletoPantalla etiqueta="Cargando boulder…" />
        </Page>
      </div>
    );
  }

  if (!esNueva && boulderQuery.isError) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
        <Page>
          <PageHeader title="Editar boulder" backTo={volver} />
          <ErrorBanner message={mensajeError(boulderQuery.error)} />
        </Page>
      </div>
    );
  }

  if (!esNueva && boulderQuery.isSuccess && !boulder) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
        <Page>
          <PageHeader title="Editar boulder" backTo={volver} />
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
      </div>
    );
  }

  if (!esNueva && boulder && cargadoRef.current !== boulder.id) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
        <Page>
          <PageHeader title="Editar boulder" backTo={volver} />
          <EsqueletoPantalla etiqueta="Cargando boulder…" />
        </Page>
      </div>
    );
  }

  const marcadorSeleccionado =
    seleccionado !== null ? (marcadores[seleccionado] ?? null) : null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-background text-foreground">
      {mostrandoSelector || !fotoSeleccionada ? (
        <main className="mx-auto flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto overscroll-contain pl-[calc(1rem+env(safe-area-inset-left))] pr-[calc(1rem+env(safe-area-inset-right))] pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
          <PageHeader
            title={esNueva ? 'Nuevo boulder' : 'Editar boulder'}
            backTo={fotoSeleccionada ? undefined : volver}
          />
          <SelectorFoto
            fotoSeleccionada={fotoSeleccionada}
            onSeleccionar={alElegirFoto}
            onCancelar={cancelarSelector}
          />
        </main>
      ) : (
        <form
          className="relative h-full w-full overflow-hidden"
          onSubmit={(event) => {
            void alGuardar(event);
          }}
        >
          <h1 className="sr-only">{esNueva ? 'Nuevo boulder' : 'Editar boulder'}</h1>

          <EditorMarcadores
            imagenUrl={fotoSeleccionada.url}
            marcadores={marcadores}
            borrador={borrador}
            seleccionado={seleccionado}
            marcadoresVisibles={!ocultandoMarcadores}
            onTocarVacio={(x, y) => {
              setMostrandoDetalles(false);
              tocar({ tipo: 'vacio', x, y });
            }}
            onTocarMarcador={(indice) => {
              setMostrandoDetalles(false);
              tocar({ tipo: 'marcador', indice });
            }}
            onInteraccionMarcador={(indice) => {
              setMostrandoDetalles(false);
              seleccionar(indice);
            }}
            onCambiar={mover}
          />

          <header className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-2 pl-[calc(0.75rem+env(safe-area-inset-left))] pr-[calc(0.75rem+env(safe-area-inset-right))] pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3">
            <Button
              type="button"
              variant="outline"
              className="pointer-events-auto"
              onClick={() => {
                void navigate(volver);
              }}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={guardarBoulder.isPending}
              className="pointer-events-auto min-w-24"
            >
              {guardarBoulder.isPending ? (
                <>
                  <IconoCargando className="size-4" />
                  Guardando…
                </>
              ) : (
                'Guardar'
              )}
            </Button>
          </header>

          {error ? (
            <div className="absolute inset-x-3 top-20 z-50">
              <ErrorBanner message={error} />
            </div>
          ) : null}

          <ControlesEditorBoulder
            ocultandoMarcadores={ocultandoMarcadores}
            onVerDetalles={() => {
              cerrarPanel();
              setMostrandoDetalles(true);
            }}
            onOcultarMarcadores={() => setOcultandoMarcadores(true)}
            onMostrarMarcadores={() => setOcultandoMarcadores(false)}
          />

          {panelAbierto || mostrandoDetalles ? (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className="absolute inset-0 z-30 cursor-default focus-visible:outline-none"
              onClick={cerrarPaneles}
            />
          ) : null}

          {panelAbierto ? (
            <PanelTipoMarcador
              tipoActivo={borrador ? null : (marcadorSeleccionado?.tipo ?? null)}
              esBorrador={borrador !== null}
              puedeEliminar={puedeEliminar}
              secuencia={borrador ? borrador.secuencia : marcadorSeleccionado?.secuencia}
              onElegir={elegirTipo}
              onCambiarSecuencia={cambiarSecuencia}
              onEliminar={() => {
                eliminarSeleccionado();
                setMostrandoDetalles(false);
              }}
              onCerrar={cerrarPanel}
            />
          ) : null}

          {mostrandoDetalles ? (
            <PanelDetallesBoulder
              foto={fotoSeleccionada}
              nombre={nombre}
              grado={grado}
              fechaVencimiento={fechaVencimiento}
              onNombre={setNombre}
              onGrado={setGrado}
              onFechaVencimiento={setFechaVencimiento}
              onCambiarFoto={() => {
                setMostrandoDetalles(false);
                setMostrandoSelector(true);
              }}
              onCerrar={() => setMostrandoDetalles(false)}
            />
          ) : null}
        </form>
      )}

      <DialogoCambioFoto
        open={fotoPendiente !== null}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setFotoPendiente(null);
          }
        }}
        onDecidir={decidirCambioFoto}
      />
    </div>
  );
}

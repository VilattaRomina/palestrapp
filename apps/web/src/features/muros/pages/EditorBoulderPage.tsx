import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Grado } from '@pale/shared';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toastError, toastExito } from '@/lib/toast';
import { guardarBoulderSchema } from '@/services/muroSchemas';
import type { MarcadorInput, MuroFotoGaleria, TipoMarcador } from '@/services/types';
import { DialogoCambioFoto } from '../components/DialogoCambioFoto';
import { EditorMarcadores } from '../components/EditorMarcadores';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { GradoSelect } from '../components/GradoSelect';
import { LeyendaMarcadores } from '../components/LeyendaMarcadores';
import { PageHeader } from '../components/PageHeader';
import { SelectorFoto } from '../components/SelectorFoto';
import { SelectorTipoMarcador } from '../components/SelectorTipoMarcador';
import { useBoulder, useGuardarBoulder } from '../hooks/useBoulders';
import { useFotosGaleria } from '../hooks/useMuros';
import {
  evaluarCambioFoto,
  marcadoresTrasCambioFoto,
  type DecisionCambioFoto,
} from '../lib/cambioFoto';
import { mensajeError } from '../lib/errores';
import { crearMarcador } from '../lib/marcadores';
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

  const [fotoSeleccionada, setFotoSeleccionada] = useState<MuroFotoGaleria | null>(null);
  const [mostrandoSelector, setMostrandoSelector] = useState(esNueva);
  const [fotoPendiente, setFotoPendiente] = useState<MuroFotoGaleria | null>(null);
  const [nombre, setNombre] = useState('');
  const [grado, setGrado] = useState<Grado>('6a');
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [marcadores, setMarcadores] = useState<MarcadorInput[]>([]);
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  const [tipoActivo, setTipoActivo] = useState<TipoMarcador>('salida');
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
    setMarcadores(
      boulder.marcadores.map((marcador) => ({
        tipo: marcador.tipo,
        x: marcador.x,
        y: marcador.y,
        rx: marcador.rx,
        ry: marcador.ry,
      })),
    );
    setFotoSeleccionada(fotoActual);
    setMostrandoSelector(false);
    setSeleccionado(null);
    setError(null);
    cargadoRef.current = boulder.id;
  }, [boulder, esNueva]);

  function agregarMarcador(x: number, y: number) {
    const indice = marcadores.length;
    setMarcadores((actuales) => [...actuales, crearMarcador(tipoActivo, x, y)]);
    setSeleccionado(indice);
  }

  function eliminarMarcador() {
    if (seleccionado === null) {
      return;
    }

    setMarcadores((actuales) => actuales.filter((_, indice) => indice !== seleccionado));
    setSeleccionado(null);
  }

  function cambiarMarcador(indice: number, marcador: MarcadorInput) {
    setMarcadores((actuales) =>
      actuales.map((actual, posicion) => (posicion === indice ? marcador : actual)),
    );
  }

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

    setMarcadores((actuales) => marcadoresTrasCambioFoto(actuales, decision));
    setSeleccionado(null);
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
      <Page>
        <PageHeader title="Editar boulder" backTo={volver} />
        <p className="text-body text-muted-foreground">Cargando boulder…</p>
      </Page>
    );
  }

  if (!esNueva && boulderQuery.isError) {
    return (
      <Page>
        <PageHeader title="Editar boulder" backTo={volver} />
        <ErrorBanner message={mensajeError(boulderQuery.error)} />
      </Page>
    );
  }

  if (!esNueva && boulderQuery.isSuccess && !boulder) {
    return (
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
    );
  }

  if (!esNueva && boulder && cargadoRef.current !== boulder.id) {
    return (
      <Page>
        <PageHeader title="Editar boulder" backTo={volver} />
        <p className="text-body text-muted-foreground">Cargando boulder…</p>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title={esNueva ? 'Nuevo boulder' : 'Editar boulder'}
        backTo={volver}
      />

      {mostrandoSelector || !fotoSeleccionada ? (
        <SelectorFoto
          fotoSeleccionada={fotoSeleccionada}
          onSeleccionar={alElegirFoto}
          onCancelar={cancelarSelector}
        />
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            void alGuardar(event);
          }}
        >
          {error ? <ErrorBanner message={error} /> : null}

          <div className="flex items-center gap-3 rounded-card border border-border p-2">
            <img
              src={fotoSeleccionada.thumbUrl}
              alt={`Foto ${fotoSeleccionada.orden + 1} de ${fotoSeleccionada.muroNombre}`}
              className="size-16 shrink-0 rounded-field object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-body font-medium">{fotoSeleccionada.muroNombre}</p>
              <p className="text-caption text-muted-foreground">
                Foto {fotoSeleccionada.orden + 1}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMostrandoSelector(true)}
            >
              Cambiar foto
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="boulder-nombre">Nombre</Label>
              <span className="text-caption text-muted-foreground">{nombre.length}/80</span>
            </div>
            <Input
              id="boulder-nombre"
              value={nombre}
              maxLength={80}
              onChange={(event) => setNombre(event.target.value)}
              placeholder="El del diedro"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="boulder-grado">Grado</Label>
            <GradoSelect id="boulder-grado" value={grado} onChange={setGrado} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="boulder-vencimiento">Vencimiento (opcional)</Label>
            <Input
              id="boulder-vencimiento"
              type="date"
              value={fechaVencimiento}
              onChange={(event) => setFechaVencimiento(event.target.value)}
            />
          </div>

          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-subtitle">Marcadores</h2>
              <p className="mt-1 text-caption text-muted-foreground">
                Elegí un tipo y tocá la foto para agregar un marcador. Arrastralos,
                redimensionalos o borralos.
              </p>
            </div>

            <SelectorTipoMarcador valor={tipoActivo} onCambiar={setTipoActivo} />
            <LeyendaMarcadores />

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={eliminarMarcador}
                disabled={seleccionado === null}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Eliminar
              </Button>
            </div>

            <EditorMarcadores
              imagenUrl={fotoSeleccionada.url}
              marcadores={marcadores}
              seleccionado={seleccionado}
              onSeleccionar={setSeleccionado}
              onCambiar={cambiarMarcador}
              onAgregar={agregarMarcador}
            />
          </section>

          <div className="flex gap-2">
            <Button type="submit" disabled={guardarBoulder.isPending}>
              {guardarBoulder.isPending ? 'Guardando…' : 'Guardar boulder'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void navigate(volver);
              }}
            >
              Cancelar
            </Button>
          </div>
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
    </Page>
  );
}

import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Grado } from '@pale/shared';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { guardarBoulderSchema } from '@/services/muroSchemas';
import type { MarcadorInput, TipoMarcador } from '@/services/types';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { EditorMarcadores } from '../components/EditorMarcadores';
import { GradoSelect } from '../components/GradoSelect';
import { LeyendaMarcadores } from '../components/LeyendaMarcadores';
import { PageHeader } from '../components/PageHeader';
import { SelectorTipoMarcador } from '../components/SelectorTipoMarcador';
import { useBoulders, useGuardarBoulder } from '../hooks/useBoulders';
import { useFotos } from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';
import { crearMarcador } from '../lib/marcadores';

export function EditorBoulderPage() {
  const { muroId, fotoId, boulderId } = useParams<{
    muroId: string;
    fotoId: string;
    boulderId: string;
  }>();
  const navigate = useNavigate();
  const muroIdSeguro = muroId ?? '';
  const fotoIdSeguro = fotoId ?? '';
  const esNueva = !boulderId || boulderId === 'nuevo';
  const fotosQuery = useFotos(muroId);
  const bouldersQuery = useBoulders(esNueva ? undefined : fotoId);
  const guardarBoulder = useGuardarBoulder();
  const foto = fotosQuery.data?.find((item) => item.id === fotoIdSeguro);
  const boulder = esNueva
    ? undefined
    : bouldersQuery.data?.find((item) => item.id === boulderId);

  const [nombre, setNombre] = useState('');
  const [grado, setGrado] = useState<Grado>('6a');
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [marcadores, setMarcadores] = useState<MarcadorInput[]>([]);
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  const [tipoActivo, setTipoActivo] = useState<TipoMarcador>('salida');
  const [error, setError] = useState<string | null>(null);
  const cargadoRef = useRef<string | null>(null);

  const volver = esNueva
    ? `/muros/${muroIdSeguro}/fotos/${fotoIdSeguro}`
    : `/muros/${muroIdSeguro}/fotos/${fotoIdSeguro}/boulder/${boulderId}`;

  useEffect(() => {
    if (!esNueva) {
      return;
    }

    cargadoRef.current = null;
    setNombre('');
    setGrado('6a');
    setFechaVencimiento('');
    setMarcadores([]);
    setSeleccionado(null);
    setError(null);
  }, [esNueva, fotoId]);

  useEffect(() => {
    if (esNueva || !boulder || cargadoRef.current === boulder.id) {
      return;
    }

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
    setSeleccionado(null);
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

  async function alGuardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const resultado = guardarBoulderSchema.safeParse({
      ...(esNueva ? {} : { id: boulderId }),
      muroFotoId: fotoIdSeguro,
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
      await navigate(volver);
    } catch (err) {
      setError(mensajeError(err));
    }
  }

  if (fotosQuery.isPending || (!esNueva && bouldersQuery.isPending)) {
    return (
      <Page>
        <PageHeader title={esNueva ? 'Nuevo boulder' : 'Editar boulder'} backTo={volver} />
        <p className="text-body text-muted-foreground">Cargando boulder…</p>
      </Page>
    );
  }

  if (fotosQuery.isError) {
    return (
      <Page>
        <PageHeader title={esNueva ? 'Nuevo boulder' : 'Editar boulder'} backTo={volver} />
        <ErrorBanner message={mensajeError(fotosQuery.error)} />
      </Page>
    );
  }

  if (!esNueva && bouldersQuery.isError) {
    return (
      <Page>
        <PageHeader title="Editar boulder" backTo={volver} />
        <ErrorBanner message={mensajeError(bouldersQuery.error)} />
      </Page>
    );
  }

  if (!foto) {
    return (
      <Page>
        <PageHeader title={esNueva ? 'Nuevo boulder' : 'Editar boulder'} backTo={volver} />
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

  if (!esNueva && bouldersQuery.isSuccess && !boulder) {
    return (
      <Page>
        <PageHeader title="Editar boulder" backTo={volver} />
        <EmptyState
          title="Boulder no encontrado"
          description="Puede haberse eliminado o el enlace no es válido."
          action={
            <Button asChild>
              <Link to={volver}>Volver a la foto</Link>
            </Button>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title={esNueva ? 'Nuevo boulder' : 'Editar boulder'}
        subtitle={`Foto ${foto.orden + 1}`}
        backTo={volver}
      />

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          void alGuardar(event);
        }}
      >
        {error ? <ErrorBanner message={error} /> : null}

        <div className="flex flex-col gap-2">
          <Label htmlFor="boulder-nombre">Nombre</Label>
          <Input
            id="boulder-nombre"
            value={nombre}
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
            imagenUrl={foto.url}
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
    </Page>
  );
}

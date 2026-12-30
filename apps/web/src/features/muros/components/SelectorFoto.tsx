import { Camera, Check, ImagePlus } from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { toastError, toastExito } from '@/lib/toast';
import { cn } from '@/lib/utils';
import type { MuroFotoGaleria } from '@/services/types';
import { useFotosGaleria, useGuardarMuro, useMuros, useSubirFoto } from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';
import { agruparFotosPorMuro, resolverMuroDestino } from '../lib/selectorFoto';
import { EmptyState } from '@/components/EmptyState';
import { Esqueleto, Skeleton } from '@/components/Skeleton';
import { ErrorBanner } from '@/components/ErrorBanner';

type Pestana = 'galeria' | 'nueva';

interface SelectorFotoProps {
  fotoSeleccionada: MuroFotoGaleria | null;
  onSeleccionar: (foto: MuroFotoGaleria) => void;
  onCancelar?: (() => void) | undefined;
}

export function SelectorFoto({ fotoSeleccionada, onSeleccionar, onCancelar }: SelectorFotoProps) {
  const fotosQuery = useFotosGaleria();
  const murosQuery = useMuros();
  const guardarMuro = useGuardarMuro();
  const subirFoto = useSubirFoto();
  const [pestana, setPestana] = useState<Pestana>('galeria');
  const [muroSeleccion, setMuroSeleccion] = useState('__nuevo__');
  const [muroNuevoNombre, setMuroNuevoNombre] = useState('');
  const [error, setError] = useState<string | null>(null);

  const muros = useMemo(() => murosQuery.data ?? [], [murosQuery.data]);
  const fotos = useMemo(() => fotosQuery.data ?? [], [fotosQuery.data]);
  const grupos = useMemo(() => agruparFotosPorMuro(fotos), [fotos]);
  const esMuroNuevo = muroSeleccion === '__nuevo__';
  const procesando = guardarMuro.isPending || subirFoto.isPending;

  useEffect(() => {
    if (murosQuery.isPending) {
      return;
    }

    if (muros.length === 0) {
      setMuroSeleccion('__nuevo__');
      return;
    }

    if (muroSeleccion === '__nuevo__') {
      return;
    }

    if (!muros.some((muro) => muro.id === muroSeleccion)) {
      setMuroSeleccion(muros[0]?.id ?? '__nuevo__');
    }
  }, [muros, murosQuery.isPending, muroSeleccion]);

  useEffect(() => {
    if (fotosQuery.isSuccess && fotos.length === 0) {
      setPestana('nueva');
    }
  }, [fotos.length, fotosQuery.isSuccess]);

  async function alElegirArchivo(event: ChangeEvent<HTMLInputElement>) {
    const archivo = event.target.files?.[0];
    event.target.value = '';

    if (!archivo) {
      return;
    }

    setError(null);

    const destino = resolverMuroDestino({
      esNuevo: esMuroNuevo,
      muroId: muroSeleccion,
      muroNuevoNombre,
    });

    if (!destino) {
      setError('Elegí un muro o escribí el nombre del nuevo muro.');
      return;
    }

    try {
      let muroId: string;
      let muroNombre: string;

      if (destino.tipo === 'nuevo') {
        const muro = await guardarMuro.mutateAsync({ nombre: destino.nombre });
        muroId = muro.id;
        muroNombre = muro.nombre;
      } else {
        const muro = muros.find((item) => item.id === destino.muroId);

        if (!muro) {
          setError('No se encontró el muro elegido.');
          return;
        }

        muroId = muro.id;
        muroNombre = muro.nombre;
      }

      const subida = await subirFoto.mutateAsync({ muroId, archivo });
      onSeleccionar({ ...subida, muroNombre });
      toastExito('Foto subida');
    } catch (err) {
      setError(mensajeError(err));
      toastError(err, 'No se pudo subir la foto');
    }
  }

  const sinFotos = fotosQuery.isSuccess && fotos.length === 0;

  return (
    <section className="flex flex-col gap-4 rounded-card border border-border p-4">
      <div>
        <h2 className="text-subtitle">Foto del boulder</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          Elegí una foto de la galería o subí una nueva. Se guarda en WebP de hasta 1600 px con
          una miniatura de 400 px.
        </p>
      </div>

      <div
        role="group"
        aria-label="Origen de la foto"
        className="flex gap-1 rounded-chip border border-border p-1"
      >
        {(
          [
            { valor: 'galeria', etiqueta: 'De la galería' },
            { valor: 'nueva', etiqueta: 'Foto nueva' },
          ] as const
        ).map(({ valor, etiqueta }) => (
          <button
            key={valor}
            type="button"
            aria-pressed={pestana === valor}
            onClick={() => setPestana(valor)}
            className={cn(
              'min-h-touch flex-1 rounded-chip px-3 text-label font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              pestana === valor
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground hover:bg-surface',
            )}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      {pestana === 'galeria' ? (
        fotosQuery.isPending ? (
          <Esqueleto etiqueta="Cargando fotos…">
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 6 }, (_, indice) => (
                <Skeleton key={indice} className="aspect-[4/3] w-full rounded-field" />
              ))}
            </div>
          </Esqueleto>
        ) : fotosQuery.isError ? (
          <ErrorBanner message={mensajeError(fotosQuery.error)} />
        ) : sinFotos ? (
          <EmptyState
            title="Todavía no hay fotos"
            description="Subí la primera foto desde la pestaña “Foto nueva”."
          />
        ) : (
          <div className="flex flex-col gap-4">
            {grupos.map((grupo) => (
              <section key={grupo.muroId} className="flex flex-col gap-2">
                <h3 className="text-label">{grupo.muroNombre}</h3>
                <ul className="grid grid-cols-3 gap-2">
                  {grupo.fotos.map((foto) => {
                    const activa = fotoSeleccionada?.id === foto.id;

                    return (
                      <li key={foto.id}>
                        <button
                          type="button"
                          aria-pressed={activa}
                          aria-label={`Elegir foto ${foto.orden + 1} de ${grupo.muroNombre}`}
                          onClick={() => onSeleccionar(foto)}
                          className={cn(
                            'relative block aspect-[4/3] w-full overflow-hidden rounded-field border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                            activa ? 'border-2 border-foreground' : 'border-border',
                          )}
                        >
                          <img
                            src={foto.thumbUrl}
                            alt={`Foto ${foto.orden + 1} de ${grupo.muroNombre}`}
                            className="size-full object-cover"
                            loading="lazy"
                          />
                          {activa ? (
                            <span className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                              <Check className="size-4" aria-hidden="true" />
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )
      ) : (
        <div className="flex flex-col gap-4">
          {murosQuery.isError ? <ErrorBanner message={mensajeError(murosQuery.error)} /> : null}

          <div className="flex flex-col gap-2">
            <Label htmlFor="selector-foto-muro">Muro</Label>
            <Select
              id="selector-foto-muro"
              value={muroSeleccion}
              disabled={procesando}
              onChange={(event) => setMuroSeleccion(event.target.value)}
            >
              {muros.map((muro) => (
                <option key={muro.id} value={muro.id}>
                  {muro.nombre}
                </option>
              ))}
              <option value="__nuevo__">Nuevo muro…</option>
            </Select>
          </div>

          {esMuroNuevo ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor="selector-foto-muro-nuevo">Nombre del nuevo muro</Label>
              <Input
                id="selector-foto-muro-nuevo"
                value={muroNuevoNombre}
                placeholder="Pared de entrada"
                disabled={procesando}
                onChange={(event) => setMuroNuevoNombre(event.target.value)}
              />
            </div>
          ) : null}

          {error ? <ErrorBanner message={error} /> : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="inline-flex min-h-touch flex-1 cursor-pointer items-center justify-center gap-2 rounded-field bg-primary px-4 text-label text-primary-foreground hover:opacity-90 has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50">
              <Camera className="size-4" aria-hidden="true" />
              Cámara
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                disabled={procesando}
                onChange={(event) => {
                  void alElegirArchivo(event);
                }}
              />
            </label>
            <label className="inline-flex min-h-touch flex-1 cursor-pointer items-center justify-center gap-2 rounded-field border border-border bg-background px-4 text-label text-foreground hover:bg-surface has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50">
              <ImagePlus className="size-4" aria-hidden="true" />
              Galería
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={procesando}
                onChange={(event) => {
                  void alElegirArchivo(event);
                }}
              />
            </label>
          </div>

          {procesando ? (
            <p className="text-caption text-muted-foreground" role="status">
              Procesando foto…
            </p>
          ) : null}
        </div>
      )}

      {onCancelar ? (
        <Button type="button" variant="outline" onClick={onCancelar}>
          Cancelar
        </Button>
      ) : null}
    </section>
  );
}

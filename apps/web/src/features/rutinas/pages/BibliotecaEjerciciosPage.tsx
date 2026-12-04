import { zodResolver } from '@hookform/resolvers/zod';
import { CATEGORIAS_EJERCICIO, MEDIDAS_EJERCICIO } from '@pale/shared';
import { Archive, BookOpen, Copy, Pencil, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { EjercicioMedia } from '@/components/EjercicioMedia';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { subirMediaEjercicio } from '@/services/ejerciciosService';
import { crearEjercicioSchema } from '@/services/rutinasSchemas';
import type {
  ActualizarEjercicioInput,
  CrearEjercicioInput,
  Ejercicio,
} from '@/services/types';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import {
  useActualizarEjercicio,
  useArchivarEjercicio,
  useCrearEjercicio,
  useDuplicarEjercicio,
  useEjercicios,
} from '../hooks/useEjercicios';
import { etiquetaCategoria, etiquetaMedida } from '../lib/categorias';
import { mensajeError } from '../lib/errores';

export function BibliotecaEjerciciosPage() {
  const ejerciciosQuery = useEjercicios();
  const crearEjercicio = useCrearEjercicio();
  const actualizarEjercicio = useActualizarEjercicio();
  const archivarEjercicio = useArchivarEjercicio();
  const duplicarEjercicio = useDuplicarEjercicio();
  const [formularioVisible, setFormularioVisible] = useState(false);
  const [editando, setEditando] = useState<Ejercicio | null>(null);
  const [archivando, setArchivando] = useState<Ejercicio | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [archivoMedia, setArchivoMedia] = useState<File | null>(null);
  const [imagenActual, setImagenActual] = useState<string | null>(null);
  const [quitarMedia, setQuitarMedia] = useState(false);
  const [subiendoMedia, setSubiendoMedia] = useState(false);
  const [previewArchivo, setPreviewArchivo] = useState<string | null>(null);
  const [mediaInputKey, setMediaInputKey] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CrearEjercicioInput>({
    resolver: zodResolver(crearEjercicioSchema),
    defaultValues: { nombre: '', categoria: 'escalada', medida: 'repeticiones' },
  });

  useEffect(() => {
    if (!archivoMedia) {
      setPreviewArchivo(null);
      return;
    }

    const url = URL.createObjectURL(archivoMedia);
    setPreviewArchivo(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [archivoMedia]);

  const mediaPreview = previewArchivo ?? (quitarMedia ? null : imagenActual);

  const activos = ejerciciosQuery.data?.filter((ejercicio) => ejercicio.activo) ?? [];
  const archivados = ejerciciosQuery.data?.filter((ejercicio) => !ejercicio.activo) ?? [];

  function resetMedia() {
    setArchivoMedia(null);
    setImagenActual(null);
    setQuitarMedia(false);
    setMediaInputKey((actual) => actual + 1);
  }

  function abrirNuevo() {
    setEditando(null);
    setErrorAccion(null);
    resetMedia();
    reset({ nombre: '', categoria: 'escalada', medida: 'repeticiones' });
    setFormularioVisible(true);
  }

  function abrirEditar(ejercicio: Ejercicio) {
    setEditando(ejercicio);
    setErrorAccion(null);
    resetMedia();
    setImagenActual(ejercicio.imagenUrl ?? null);
    reset({
      nombre: ejercicio.nombre,
      categoria: ejercicio.categoria,
      medida: ejercicio.medida,
    });
    setFormularioVisible(true);
  }

  function cancelarFormulario() {
    setFormularioVisible(false);
    setEditando(null);
    setErrorAccion(null);
    resetMedia();
    reset({ nombre: '', categoria: 'escalada', medida: 'repeticiones' });
  }

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      let imagenUrl: string | null | undefined;

      if (archivoMedia) {
        setSubiendoMedia(true);
        imagenUrl = await subirMediaEjercicio(archivoMedia);
      } else if (quitarMedia) {
        imagenUrl = null;
      }

      if (editando) {
        const payload: ActualizarEjercicioInput = {
          ...input,
          ...(imagenUrl === undefined ? {} : { imagenUrl }),
        };
        await actualizarEjercicio.mutateAsync({ id: editando.id, input: payload });
      } else {
        const payload: CrearEjercicioInput = {
          ...input,
          ...(imagenUrl === undefined || imagenUrl === null ? {} : { imagenUrl }),
        };
        await crearEjercicio.mutateAsync(payload);
      }

      cancelarFormulario();
    } catch (error) {
      setErrorAccion(mensajeError(error));
    } finally {
      setSubiendoMedia(false);
    }
  });

  async function confirmarArchivo() {
    if (!archivando) {
      return;
    }

    setErrorAccion(null);

    try {
      await archivarEjercicio.mutateAsync(archivando.id);
      setArchivando(null);
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  }

  const guardando =
    crearEjercicio.isPending || actualizarEjercicio.isPending || subiendoMedia;

  return (
    <PageContainer>
      <PageHeader
        title="Ejercicios"
        subtitle={`${activos.length} activos`}
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" size="icon" aria-label="Referencia visual">
              <Link to="/ejercicios/referencia">
                <BookOpen className="size-5" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="icon" onClick={abrirNuevo} aria-label="Nuevo ejercicio">
              <Plus className="size-5" aria-hidden="true" />
            </Button>
          </div>
        }
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}
      {archivando ? (
        <div className="flex flex-col gap-3 rounded-card border-2 border-foreground p-4">
          <div>
            <p className="text-subtitle">Archivar “{archivando.nombre}”</p>
            <p className="mt-1 text-body text-muted-foreground">
              Deja de estar disponible en la biblioteca. Las rutinas que ya lo usan lo
              mantienen.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                void confirmarArchivo();
              }}
              disabled={archivarEjercicio.isPending}
            >
              Archivar
            </Button>
            <Button variant="outline" onClick={() => setArchivando(null)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : null}

      {formularioVisible ? (
        <form
          className="flex flex-col gap-3 rounded-card border border-border p-4"
          onSubmit={(event) => {
            void onSubmit(event);
          }}
        >
          <p className="text-subtitle">{editando ? 'Editar ejercicio' : 'Nuevo ejercicio'}</p>
          <div className="flex flex-col gap-2">
            <Label htmlFor="nombre-ejercicio">Nombre</Label>
            <Input
              id="nombre-ejercicio"
              autoFocus
              aria-invalid={Boolean(errors.nombre)}
              {...register('nombre')}
            />
            {errors.nombre ? (
              <p className="text-caption text-muted-foreground">{errors.nombre.message}</p>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="categoria-ejercicio">Categoría</Label>
              <Select id="categoria-ejercicio" {...register('categoria')}>
                {CATEGORIAS_EJERCICIO.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {etiquetaCategoria(categoria)}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="medida-ejercicio">Medida</Label>
              <Select id="medida-ejercicio" {...register('medida')}>
                {MEDIDAS_EJERCICIO.map((medida) => (
                  <option key={medida} value={medida}>
                    {etiquetaMedida(medida)}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="media-ejercicio">Imagen o video (opcional)</Label>
            <Input
              key={mediaInputKey}
              id="media-ejercicio"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
              onChange={(event) => {
                const archivo = event.currentTarget.files?.[0] ?? null;
                setArchivoMedia(archivo);
                setQuitarMedia(false);
              }}
            />
            <p className="text-caption text-muted-foreground">
              Un MP4 o WebM corto en loop es lo más liviano. Las imágenes JPG, PNG y WebP se
              optimizan solas; GIF hasta 8 MB y video hasta 15 MB.
            </p>
            {mediaPreview ? (
              <div className="relative w-fit">
                <EjercicioMedia
                  src={mediaPreview}
                  alt="Vista previa del ejercicio"
                  esVideo={
                    archivoMedia ? archivoMedia.type.startsWith('video/') : undefined
                  }
                  className="size-28 rounded-card border border-border object-cover"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Quitar imagen o video"
                  className="absolute -top-2 -right-2 size-8"
                  onClick={() => {
                    setArchivoMedia(null);
                    setQuitarMedia(true);
                    setMediaInputKey((actual) => actual + 1);
                  }}
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button type="button" variant="outline" onClick={cancelarFormulario}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : null}

      {ejerciciosQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando ejercicios…</p>
      ) : null}

      {ejerciciosQuery.isError ? (
        <ErrorBanner message={mensajeError(ejerciciosQuery.error)} />
      ) : null}

      {ejerciciosQuery.isSuccess ? (
        <>
          {activos.length === 0 ? (
            <EmptyState
              title="No hay ejercicios activos"
              description="Creá el primero para empezar a armar rutinas."
              action={
                <Button onClick={abrirNuevo}>
                  <Plus className="size-4" aria-hidden="true" />
                  Nuevo ejercicio
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
              {activos.map((ejercicio) => (
                <li key={ejercicio.id} className="flex items-center gap-2 p-3">
                  {ejercicio.imagenUrl ? (
                    <EjercicioMedia
                      src={ejercicio.imagenUrl}
                      alt=""
                      className="size-14 shrink-0 rounded-card border border-border object-cover"
                    />
                  ) : null}
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-body font-medium">{ejercicio.nombre}</span>
                    <div className="flex flex-wrap gap-1">
                      {ejercicio.esBase ? <Badge variant="outline">Base</Badge> : null}
                      <Badge variant="muted">{etiquetaCategoria(ejercicio.categoria)}</Badge>
                    </div>
                  </div>
                  {ejercicio.esBase ? (
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Duplicar ${ejercicio.nombre}`}
                      disabled={duplicarEjercicio.isPending}
                      onClick={() => {
                        duplicarEjercicio.mutate(ejercicio.id);
                      }}
                    >
                      <Copy className="size-4" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Editar ${ejercicio.nombre}`}
                      onClick={() => abrirEditar(ejercicio)}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Archivar ${ejercicio.nombre}`}
                    onClick={() => setArchivando(ejercicio)}
                  >
                    <Archive className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          {archivados.length > 0 ? (
            <section className="flex flex-col gap-2">
              <h2 className="text-subtitle">Archivados</h2>
              <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
                {archivados.map((ejercicio) => (
                  <li key={ejercicio.id} className="flex items-center gap-3 p-3">
                    <span className="min-w-0 flex-1 text-body text-muted-foreground">
                      {ejercicio.nombre}
                    </span>
                    <Badge variant="muted">Archivado</Badge>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </PageContainer>
  );
}

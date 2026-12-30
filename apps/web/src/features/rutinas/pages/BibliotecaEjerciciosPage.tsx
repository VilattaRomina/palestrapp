import { zodResolver } from '@hookform/resolvers/zod';
import { CATEGORIAS_EJERCICIO, MEDIDAS_EJERCICIO } from '@pale/shared';
import { Archive, Copy, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { IconoCargando } from '@/components/Cargando';
import { EsqueletoLista } from '@/components/Skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { crearEjercicioSchema } from '@/services/rutinasSchemas';
import type { CrearEjercicioInput, Ejercicio } from '@/services/types';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Page } from '@/components/Page';
import { PageHeader } from '@/components/PageHeader';
import {
  useActualizarEjercicio,
  useArchivarEjercicio,
  useCrearEjercicio,
  useDuplicarEjercicio,
  useEjercicios,
  useEliminarEjercicio,
} from '../hooks/useEjercicios';
import {
  agruparPorCategoria,
  coincideBusqueda,
  etiquetaCategoria,
  etiquetaMedida,
} from '../lib/categorias';
import { mensajeError } from '../lib/errores';

type Filtro = 'todos' | 'base' | 'propios';

const FILTROS: { valor: Filtro; etiqueta: string }[] = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'base', etiqueta: 'Base' },
  { valor: 'propios', etiqueta: 'Mis ejercicios' },
];

export function BibliotecaEjerciciosPage() {
  const ejerciciosQuery = useEjercicios();
  const crearEjercicio = useCrearEjercicio();
  const actualizarEjercicio = useActualizarEjercicio();
  const archivarEjercicio = useArchivarEjercicio();
  const duplicarEjercicio = useDuplicarEjercicio();
  const eliminarEjercicio = useEliminarEjercicio();
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [formularioVisible, setFormularioVisible] = useState(false);
  const [editando, setEditando] = useState<Ejercicio | null>(null);
  const [archivando, setArchivando] = useState<Ejercicio | null>(null);
  const [eliminando, setEliminando] = useState<Ejercicio | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CrearEjercicioInput>({
    resolver: zodResolver(crearEjercicioSchema),
    defaultValues: { nombre: '', categoria: 'escalada', medida: 'repeticiones' },
  });

  const ejercicios = ejerciciosQuery.data ?? [];
  const activos = ejercicios.filter((ejercicio) => ejercicio.activo);
  const archivados = ejercicios.filter(
    (ejercicio) => !ejercicio.activo && !ejercicio.esBase,
  );
  const visibles = activos.filter((ejercicio) => {
    if (filtro === 'base' && !ejercicio.esBase) {
      return false;
    }

    if (filtro === 'propios' && ejercicio.esBase) {
      return false;
    }

    return coincideBusqueda(ejercicio.nombre, busqueda);
  });
  const gruposCategoria = agruparPorCategoria(visibles);
  const archivadosFiltrados = archivados.filter((ejercicio) =>
    coincideBusqueda(ejercicio.nombre, busqueda),
  );

  function abrirNuevo() {
    setEditando(null);
    setErrorAccion(null);
    reset({ nombre: '', categoria: 'escalada', medida: 'repeticiones' });
    setFormularioVisible(true);
  }

  function abrirEditar(ejercicio: Ejercicio) {
    setEditando(ejercicio);
    setErrorAccion(null);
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
    reset({ nombre: '', categoria: 'escalada', medida: 'repeticiones' });
  }

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      if (editando) {
        await actualizarEjercicio.mutateAsync({ id: editando.id, input });
      } else {
        await crearEjercicio.mutateAsync(input);
      }

      cancelarFormulario();
    } catch {
      return;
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

  async function confirmarEliminar() {
    if (!eliminando) {
      return;
    }

    setErrorAccion(null);

    try {
      await eliminarEjercicio.mutateAsync(eliminando.id);
      setEliminando(null);
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  }

  const guardando = crearEjercicio.isPending || actualizarEjercicio.isPending;

  return (
    <Page>
      <PageHeader
        title="Biblioteca"
        subtitle={`${activos.length} activos · ${archivados.length} archivados`}
        backTo="/rutinas"
        actions={
          <Button size="icon" onClick={abrirNuevo} aria-label="Nuevo ejercicio">
            <Plus className="size-5" aria-hidden="true" />
          </Button>
        }
      />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      {formularioVisible ? (
        <form
          className="flex flex-col gap-3 rounded-card border border-border p-4"
          onSubmit={(event) => {
            void onSubmit(event);
          }}
        >
          <p className="text-subtitle">
            {editando ? 'Editar ejercicio' : 'Nuevo ejercicio'}
          </p>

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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

          <div className="flex gap-2">
            <Button type="submit" disabled={guardando}>
              {guardando ? (
                <>
                  <IconoCargando className="size-4" />
                  Guardando…
                </>
              ) : (
                'Guardar'
              )}
            </Button>
            <Button type="button" variant="outline" onClick={cancelarFormulario}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : null}

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Buscar ejercicio"
            aria-label="Buscar ejercicio"
            className="pl-10"
            value={busqueda}
            onChange={(event) => setBusqueda(event.currentTarget.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTROS.map((opcion) => (
            <Button
              key={opcion.valor}
              type="button"
              size="sm"
              variant={filtro === opcion.valor ? 'default' : 'outline'}
              aria-pressed={filtro === opcion.valor}
              onClick={() => setFiltro(opcion.valor)}
            >
              {opcion.etiqueta}
            </Button>
          ))}
        </div>
      </div>

      {ejerciciosQuery.isPending ? (
        <EsqueletoLista etiqueta="Cargando ejercicios…" />
      ) : null}

      {ejerciciosQuery.isError ? (
        <ErrorBanner message={mensajeError(ejerciciosQuery.error)} />
      ) : null}

      {ejerciciosQuery.isSuccess ? (
        <>
          {visibles.length === 0 ? (
            <EmptyState
              title="No hay ejercicios para mostrar"
              description={
                busqueda.trim().length > 0
                  ? `Sin resultados para «${busqueda.trim()}».`
                  : 'Creá tu primer ejercicio o duplicá uno del catálogo base.'
              }
              action={
                filtro === 'base' ? undefined : (
                  <Button onClick={abrirNuevo}>
                    <Plus className="size-4" aria-hidden="true" />
                    Nuevo ejercicio
                  </Button>
                )
              }
            />
          ) : (
            gruposCategoria.map((grupo) => (
              <section key={grupo.categoria} className="flex flex-col gap-2">
                <h2 className="text-subtitle">{grupo.etiqueta}</h2>
                <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
                  {grupo.ejercicios.map((ejercicio) => (
                    <li key={ejercicio.id} className="flex items-center gap-2 p-3">
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-body font-medium">
                          {ejercicio.nombre}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {ejercicio.esBase ? (
                            <Badge variant="outline">Base</Badge>
                          ) : (
                            <Badge variant="muted">Propio</Badge>
                          )}
                          <Badge variant="muted">{etiquetaMedida(ejercicio.medida)}</Badge>
                          {ejercicio.rutinasCount > 0 ? (
                            <Badge variant="outline">
                              En {ejercicio.rutinasCount}{' '}
                              {ejercicio.rutinasCount === 1 ? 'rutina' : 'rutinas'}
                            </Badge>
                          ) : null}
                        </div>
                      </div>

                      {ejercicio.esBase ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label={`Duplicar ${ejercicio.nombre}`}
                          disabled={duplicarEjercicio.isPending}
                          onClick={() => duplicarEjercicio.mutate(ejercicio.id)}
                        >
                          <Copy className="size-4" aria-hidden="true" />
                        </Button>
                      ) : (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label={`Editar ${ejercicio.nombre}`}
                            onClick={() => abrirEditar(ejercicio)}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label={`Archivar ${ejercicio.nombre}`}
                            onClick={() => setArchivando(ejercicio)}
                          >
                            <Archive className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label={`Eliminar ${ejercicio.nombre}`}
                            onClick={() => setEliminando(ejercicio)}
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </Button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}

          {filtro !== 'base' && archivadosFiltrados.length > 0 ? (
            <section className="flex flex-col gap-2">
              <h2 className="text-subtitle">Archivados</h2>
              <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
                {archivadosFiltrados.map((ejercicio) => (
                  <li key={ejercicio.id} className="flex items-center gap-2 p-3">
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-body text-muted-foreground">
                        {ejercicio.nombre}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="muted">Archivado</Badge>
                        {ejercicio.rutinasCount > 0 ? (
                          <Badge variant="outline">
                            En {ejercicio.rutinasCount}{' '}
                            {ejercicio.rutinasCount === 1 ? 'rutina' : 'rutinas'}
                          </Badge>
                        ) : (
                          <Badge variant="outline">Sin uso</Badge>
                        )}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={`Eliminar ${ejercicio.nombre}`}
                      onClick={() => setEliminando(ejercicio)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}

      <ConfirmacionDialog
        open={Boolean(archivando)}
        onOpenChange={(abierto) => {
          if (!abierto && !archivarEjercicio.isPending) {
            setArchivando(null);
          }
        }}
        titulo={`Archivar “${archivando?.nombre ?? 'ejercicio'}”`}
        descripcion="Dejará de estar disponible para nuevas rutinas. Las rutinas que ya lo usan lo mantienen."
        textoConfirmar="Archivar"
        pendiente={archivarEjercicio.isPending}
        confirmar={() => {
          void confirmarArchivo();
        }}
      />

      <ConfirmacionDialog
        open={Boolean(eliminando)}
        onOpenChange={(abierto) => {
          if (!abierto && !eliminarEjercicio.isPending) {
            setEliminando(null);
          }
        }}
        titulo={`Eliminar “${eliminando?.nombre ?? 'ejercicio'}”`}
        descripcion={
          eliminando && eliminando.rutinasCount > 0
            ? `Se borrará definitivamente de tu biblioteca. En ${eliminando.rutinasCount} ${
                eliminando.rutinasCount === 1 ? 'rutina que lo usa' : 'rutinas que lo usan'
              } quedará como ejercicio libre.`
            : 'Se borrará definitivamente de tu biblioteca. Esta acción no se puede deshacer.'
        }
        textoConfirmar="Eliminar"
        pendiente={eliminarEjercicio.isPending}
        confirmar={() => {
          void confirmarEliminar();
        }}
      />
    </Page>
  );
}

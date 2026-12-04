import { Check, Plus, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { toastError, toastExito } from '@/lib/toast';
import {
  imagenReferencia,
  type ReferenciaEjercicio,
} from '@/services/referenciaEjerciciosService';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { useCrearEjercicio, useEjercicios } from '../hooks/useEjercicios';
import { useReferenciaEjercicios } from '../hooks/useReferenciaEjercicios';
import {
  categoriasReferencia,
  etiquetaCategoriaReferencia,
  etiquetaNivelReferencia,
  existeEnBiblioteca,
  filtrarReferencias,
  inferirCategoriaEjercicio,
  inferirMedidaEjercicio,
  TODAS_LAS_CATEGORIAS,
} from '../lib/referencia';
import { mensajeError } from '../lib/errores';

const POR_PAGINA = 24;

function limpiarPaso(paso: string): string {
  return paso.replace(/^Step:\s*\d+\s*/, '');
}

export function ReferenciaEjerciciosPage() {
  const referenciasQuery = useReferenciaEjercicios();
  const ejerciciosQuery = useEjercicios();
  const crearEjercicio = useCrearEjercicio();
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState(TODAS_LAS_CATEGORIAS);
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [agregandoId, setAgregandoId] = useState<string | null>(null);

  const biblioteca = useMemo(
    () => ejerciciosQuery.data ?? [],
    [ejerciciosQuery.data],
  );
  const referencias = useMemo(
    () => referenciasQuery.data ?? [],
    [referenciasQuery.data],
  );
  const categorias = useMemo(() => categoriasReferencia(referencias), [referencias]);
  const filtradas = useMemo(
    () => filtrarReferencias(referencias, busqueda, categoria),
    [referencias, busqueda, categoria],
  );
  const mostradas = filtradas.slice(0, visibles);

  useEffect(() => {
    setVisibles(POR_PAGINA);
  }, [busqueda, categoria]);

  async function agregarAEjercicios(referencia: ReferenciaEjercicio) {
    if (existeEnBiblioteca(biblioteca, referencia.name)) {
      toastExito('Ese ejercicio ya está en tu biblioteca');
      return;
    }

    setAgregandoId(referencia.id);

    try {
      const imagen = referencia.images[0];

      await crearEjercicio.mutateAsync({
        nombre: referencia.name,
        categoria: inferirCategoriaEjercicio(referencia),
        medida: inferirMedidaEjercicio(referencia),
        ...(imagen === undefined ? {} : { imagenUrl: imagenReferencia(imagen) }),
      });
      toastExito('Ejercicio agregado a tu biblioteca');
    } catch (error) {
      toastError(error, 'No se pudo agregar el ejercicio');
    } finally {
      setAgregandoId(null);
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Referencia visual"
        subtitle="Catálogo Free Exercise DB · en inglés"
        backTo="/ejercicios"
        showNav={false}
      />

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Buscar por nombre, músculo o equipamiento"
            aria-label="Buscar en el catálogo de referencia"
            className="pl-10"
            value={busqueda}
            onChange={(event) => setBusqueda(event.currentTarget.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="categoria-referencia" className="sr-only">
            Categoría
          </Label>
          <Select
            id="categoria-referencia"
            value={categoria}
            onChange={(event) => setCategoria(event.currentTarget.value)}
          >
            <option value={TODAS_LAS_CATEGORIAS}>Todas las categorías</option>
            {categorias.map((valor) => (
              <option key={valor} value={valor}>
                {etiquetaCategoriaReferencia(valor)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {referenciasQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando referencia…</p>
      ) : null}

      {referenciasQuery.isError ? (
        <ErrorBanner message={mensajeError(referenciasQuery.error)} />
      ) : null}

      {referenciasQuery.isSuccess ? (
        <>
          <p className="text-caption text-muted-foreground">
            {filtradas.length} {filtradas.length === 1 ? 'ejercicio' : 'ejercicios'}
          </p>

          {filtradas.length === 0 ? (
            <EmptyState
              title="Sin resultados"
              description="Probá con otro nombre, músculo o categoría."
            />
          ) : (
            <>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {mostradas.map((referencia) => {
                  const imagen = referencia.images[0];
                  const yaEsta = existeEnBiblioteca(biblioteca, referencia.name);
                  const agregando = agregandoId === referencia.id;

                  return (
                    <li
                      key={referencia.id}
                      className="flex flex-col overflow-hidden rounded-card border border-border"
                    >
                      {imagen ? (
                        <img
                          src={imagenReferencia(imagen)}
                          alt={referencia.name}
                          loading="lazy"
                          width={850}
                          height={567}
                          className="aspect-[4/3] w-full bg-surface object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[4/3] w-full items-center justify-center bg-surface text-caption text-muted-foreground">
                          Sin imagen
                        </div>
                      )}
                      <div className="flex flex-1 flex-col gap-2 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-body font-medium">{referencia.name}</h2>
                          <Badge variant="muted">
                            {etiquetaCategoriaReferencia(referencia.category)}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {referencia.equipment ? (
                            <Badge variant="outline">{referencia.equipment}</Badge>
                          ) : null}
                          {referencia.level ? (
                            <Badge variant="outline">
                              {etiquetaNivelReferencia(referencia.level)}
                            </Badge>
                          ) : null}
                        </div>
                        {referencia.primaryMuscles.length > 0 ? (
                          <p className="text-caption text-muted-foreground">
                            {referencia.primaryMuscles.join(', ')}
                            {referencia.secondaryMuscles.length > 0
                              ? ` · ${referencia.secondaryMuscles.join(', ')}`
                              : ''}
                          </p>
                        ) : null}
                        {referencia.instructions.length > 0 ? (
                          <details className="text-caption">
                            <summary className="cursor-pointer text-label underline underline-offset-4">
                              Instrucciones
                            </summary>
                            <ol className="mt-2 flex list-decimal flex-col gap-1 pl-4 text-muted-foreground">
                              {referencia.instructions.map((paso, indice) => (
                                <li key={indice}>{limpiarPaso(paso)}</li>
                              ))}
                            </ol>
                          </details>
                        ) : null}
                        <Button
                          type="button"
                          variant={yaEsta ? 'outline' : 'default'}
                          className="mt-auto w-full"
                          disabled={yaEsta || agregando}
                          onClick={() => {
                            void agregarAEjercicios(referencia);
                          }}
                        >
                          {yaEsta ? (
                            <>
                              <Check className="size-4" aria-hidden="true" />
                              En tu biblioteca
                            </>
                          ) : agregando ? (
                            'Agregando…'
                          ) : (
                            <>
                              <Plus className="size-4" aria-hidden="true" />
                              Agregar a mi biblioteca
                            </>
                          )}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {visibles < filtradas.length ? (
                <Button
                  variant="outline"
                  onClick={() => setVisibles((actual) => actual + POR_PAGINA)}
                >
                  Mostrar más
                </Button>
              ) : null}
            </>
          )}
        </>
      ) : null}

      <p className="text-caption text-muted-foreground">
        Datos e imágenes de{' '}
        <a
          href="https://github.com/yuhonas/free-exercise-db"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >
          Free Exercise DB
        </a>{' '}
        (dominio público). Es un catálogo de referencia y no forma parte de tu biblioteca.
      </p>
    </PageContainer>
  );
}

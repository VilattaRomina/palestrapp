import { Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { guardarRutinaSchema } from '@/services/rutinasSchemas';
import type { GuardarRutinaInput } from '@/services/types';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { RutinaEjercicioCard } from '../components/RutinaEjercicioCard';
import { useCrearEjercicio, useEjercicios } from '../hooks/useEjercicios';
import {
  useAlumnosParaAsignar,
  useDuplicarRutina,
  useGuardarRutina,
  useRutinaDetalle,
} from '../hooks/useRutinas';
import { aInput, crearBorrador, desdeRutinaEjercicio, type BorradorItem } from '../lib/borrador';
import { mensajeError } from '../lib/errores';
import { moverAbajo, moverArriba } from '../lib/orden';

export function ArmarRutinaPage() {
  const { rutinaId } = useParams<{ rutinaId: string }>();
  const navigate = useNavigate();
  const esNueva = !rutinaId;
  const detalleQuery = useRutinaDetalle(rutinaId);
  const alumnosQuery = useAlumnosParaAsignar();
  const ejerciciosQuery = useEjercicios();
  const guardarRutina = useGuardarRutina();
  const duplicarRutina = useDuplicarRutina();
  const crearEjercicio = useCrearEjercicio();

  const [nombre, setNombre] = useState('');
  const [alumnoId, setAlumnoId] = useState('');
  const [items, setItems] = useState<BorradorItem[]>([]);
  const [expandidoId, setExpandidoId] = useState<string | null>(null);
  const [ejercicioSeleccionado, setEjercicioSeleccionado] = useState('');
  const [nuevoEjercicio, setNuevoEjercicio] = useState('');
  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const cargadoId = useRef<string | null>(null);

  useEffect(() => {
    if (rutinaId) {
      return;
    }

    cargadoId.current = null;
    setNombre('');
    setAlumnoId('');
    setItems([]);
    setExpandidoId(null);
    setError(null);
    setMensaje(null);
  }, [rutinaId]);

  useEffect(() => {
    if (!detalleQuery.data || cargadoId.current === rutinaId) {
      return;
    }

    const borradores = detalleQuery.data.ejercicios.map(desdeRutinaEjercicio);

    setNombre(detalleQuery.data.rutina.nombre);
    setAlumnoId(detalleQuery.data.rutina.alumnoId);
    setItems(borradores);
    setExpandidoId(borradores[0]?.id ?? null);
    cargadoId.current = rutinaId ?? null;
  }, [detalleQuery.data, rutinaId]);

  useEffect(() => {
    if (!esNueva || alumnoId || !alumnosQuery.data?.length) {
      return;
    }

    setAlumnoId(alumnosQuery.data[0]?.id ?? '');
  }, [alumnosQuery.data, alumnoId, esNueva]);

  const alumnoActual = alumnosQuery.data?.find((alumno) => alumno.id === alumnoId);
  const titulo = esNueva ? 'Nueva rutina' : `Rutina de ${alumnoActual?.nombre ?? 'alumno'}`;
  const subtitulo = `${items.length} ${items.length === 1 ? 'ejercicio' : 'ejercicios'}`;
  const ejerciciosDisponibles =
    ejerciciosQuery.data?.filter(
      (ejercicio) =>
        ejercicio.activo && !items.some((item) => item.ejercicioId === ejercicio.id),
    ) ?? [];
  const guardando = guardarRutina.isPending || duplicarRutina.isPending;
  const hayAlumnos = (alumnosQuery.data?.length ?? 0) > 0;
  const alumnoEnLista = alumnosQuery.data?.some((alumno) => alumno.id === alumnoId) ?? false;

  function actualizarItem(id: string, actualizar: (item: BorradorItem) => BorradorItem) {
    setItems((prev) => prev.map((item) => (item.id === id ? actualizar(item) : item)));
  }

  function cambiarMetrica(id: string, metrica: 'repeticiones' | 'duracion') {
    actualizarItem(id, (item) => {
      if (item.metrica === metrica) {
        return item;
      }

      const copia = { ...item, metrica };

      if (metrica === 'repeticiones') {
        delete copia.duracionSegundos;
        copia.repeticiones = item.duracionSegundos ?? 10;
      } else {
        delete copia.repeticiones;
        copia.duracionSegundos = item.repeticiones ? item.repeticiones * 5 : 40;
      }

      return copia;
    });
  }

  function cambiarDescanso(id: string, value: number | undefined) {
    actualizarItem(id, (item) => {
      const copia = { ...item };

      if (value === undefined) {
        delete copia.descansoSegundos;
      } else {
        copia.descansoSegundos = value;
      }

      return copia;
    });
  }

  function cambiarNotas(id: string, value: string) {
    actualizarItem(id, (item) => {
      const copia = { ...item };

      if (value.length === 0) {
        delete copia.notas;
      } else {
        copia.notas = value;
      }

      return copia;
    });
  }

  function mover(id: string, direccion: 'arriba' | 'abajo') {
    const index = items.findIndex((item) => item.id === id);

    if (index < 0) {
      return;
    }

    setItems(direccion === 'arriba' ? moverArriba(items, index) : moverAbajo(items, index));
  }

  function quitar(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setExpandidoId((prev) => (prev === id ? null : prev));
  }

  function agregarEjercicio() {
    const ejercicio = ejerciciosDisponibles.find(
      (candidato) => candidato.id === ejercicioSeleccionado,
    );

    if (!ejercicio) {
      return;
    }

    const item = crearBorrador(ejercicio);

    setItems((prev) => [...prev, item]);
    setExpandidoId(item.id);
    setEjercicioSeleccionado('');
    setMensaje(null);
  }

  async function crearYAgregar() {
    const nombreNuevo = nuevoEjercicio.trim();

    if (!nombreNuevo) {
      return;
    }

    setError(null);

    try {
      const ejercicio = await crearEjercicio.mutateAsync({ nombre: nombreNuevo });
      const item = crearBorrador(ejercicio);

      setItems((prev) => [...prev, item]);
      setExpandidoId(item.id);
      setNuevoEjercicio('');
      setMostrarNuevo(false);
      setMensaje(null);
    } catch (errorCreacion) {
      setError(mensajeError(errorCreacion));
    }
  }

  function construirPayload(): GuardarRutinaInput | null {
    if (!alumnoId) {
      setError('Elegí un alumno para la rutina');
      return null;
    }

    if (items.length === 0) {
      setError('Agregá al menos un ejercicio');
      return null;
    }

    return {
      ...(rutinaId ? { id: rutinaId } : {}),
      alumnoId,
      nombre: nombre.trim(),
      ejercicios: items.map(aInput),
    };
  }

  function validarPayload(): GuardarRutinaInput | null {
    const payload = construirPayload();

    if (!payload) {
      return null;
    }

    const resultado = guardarRutinaSchema.safeParse(payload);

    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisá los datos de la rutina');
      return null;
    }

    return payload;
  }

  async function guardar() {
    setError(null);
    setMensaje(null);

    const payload = validarPayload();

    if (!payload) {
      return;
    }

    try {
      const rutina = await guardarRutina.mutateAsync(payload);

      if (!rutinaId) {
        await navigate(`/rutinas/${rutina.id}`, { replace: true });
      }

      setMensaje('Rutina guardada');
    } catch (errorGuardado) {
      setError(mensajeError(errorGuardado));
    }
  }

  async function duplicar() {
    setError(null);
    setMensaje(null);

    const payload = validarPayload();

    if (!payload) {
      return;
    }

    try {
      const guardada = await guardarRutina.mutateAsync(payload);
      const copia = await duplicarRutina.mutateAsync(guardada.id);

      await navigate(`/rutinas/${copia.id}`);
    } catch (errorDuplicado) {
      setError(mensajeError(errorDuplicado));
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title={titulo}
        subtitle={subtitulo}
        backTo="/rutinas"
        showNav={false}
      />

      {error ? <ErrorBanner message={error} /> : null}
      {mensaje ? (
        <p role="status" className="rounded-card border border-border bg-surface p-3 text-body">
          {mensaje}
        </p>
      ) : null}

      {rutinaId && detalleQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando rutina…</p>
      ) : null}

      {rutinaId && detalleQuery.isError ? (
        <ErrorBanner message={mensajeError(detalleQuery.error)} />
      ) : null}

      {(!rutinaId || detalleQuery.isSuccess) && (
        <>
          <section className="flex flex-col gap-3 rounded-card border border-border p-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nombre-rutina">Nombre de la rutina</Label>
              <Input
                id="nombre-rutina"
                value={nombre}
                placeholder="Ej. Plan semanal"
                onChange={(event) => setNombre(event.currentTarget.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="alumno-rutina">Alumno</Label>
              <Select
                id="alumno-rutina"
                value={alumnoId}
                disabled={alumnosQuery.isPending || !hayAlumnos}
                onChange={(event) => setAlumnoId(event.currentTarget.value)}
              >
                <option value="">
                  {alumnosQuery.isPending ? 'Cargando alumnos…' : 'Elegir alumno'}
                </option>
                {alumnoId && !alumnoEnLista ? (
                  <option value={alumnoId}>Alumno actual</option>
                ) : null}
                {alumnosQuery.data?.map((alumno) => (
                  <option key={alumno.id} value={alumno.id}>
                    {alumno.nombre}
                  </option>
                ))}
              </Select>
              <p className="text-caption text-muted-foreground">
                Al guardar, la rutina queda activa para este alumno.
              </p>
            </div>

            {alumnosQuery.isError ? (
              <ErrorBanner message={mensajeError(alumnosQuery.error)} />
            ) : null}
            {!alumnosQuery.isPending && !hayAlumnos ? (
              <p className="text-caption text-muted-foreground">
                No hay alumnos activos para asignar.
              </p>
            ) : null}
          </section>

          {items.length === 0 ? (
            <EmptyState
              title="La rutina está vacía"
              description="Agregá ejercicios desde la biblioteca para empezar."
            />
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((item, index) => (
                <RutinaEjercicioCard
                  key={item.id}
                  item={item}
                  index={index}
                  total={items.length}
                  expandido={expandidoId === item.id}
                  onExpandir={() => setExpandidoId(item.id)}
                  onContraer={() => setExpandidoId(null)}
                  onQuitar={() => quitar(item.id)}
                  onSubir={() => mover(item.id, 'arriba')}
                  onBajar={() => mover(item.id, 'abajo')}
                  onCambiarSeries={(value) =>
                    actualizarItem(item.id, (actual) => ({ ...actual, series: value }))
                  }
                  onCambiarMetrica={(metrica) => cambiarMetrica(item.id, metrica)}
                  onCambiarRepeticiones={(value) =>
                    actualizarItem(item.id, (actual) => ({ ...actual, repeticiones: value }))
                  }
                  onCambiarDuracion={(value) =>
                    actualizarItem(item.id, (actual) => ({
                      ...actual,
                      duracionSegundos: value,
                    }))
                  }
                  onCambiarDescanso={(value) => cambiarDescanso(item.id, value)}
                  onCambiarNotas={(value) => cambiarNotas(item.id, value)}
                />
              ))}
            </div>
          )}

          <section className="flex flex-col gap-3 rounded-card border border-dashed border-border p-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ejercicio-biblioteca">Agregar de la biblioteca</Label>
              <Select
                id="ejercicio-biblioteca"
                value={ejercicioSeleccionado}
                disabled={ejerciciosQuery.isPending || ejerciciosDisponibles.length === 0}
                onChange={(event) => setEjercicioSeleccionado(event.currentTarget.value)}
              >
                <option value="">
                  {ejerciciosQuery.isPending ? 'Cargando ejercicios…' : 'Elegir ejercicio'}
                </option>
                {ejerciciosDisponibles.map((ejercicio) => (
                  <option key={ejercicio.id} value={ejercicio.id}>
                    {ejercicio.nombre}
                  </option>
                ))}
              </Select>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={agregarEjercicio}
              disabled={!ejercicioSeleccionado}
            >
              <Plus className="size-4" aria-hidden="true" />
              Agregar
            </Button>

            {ejerciciosQuery.isError ? (
              <ErrorBanner message={mensajeError(ejerciciosQuery.error)} />
            ) : null}

            {!ejerciciosQuery.isPending && ejerciciosDisponibles.length === 0 ? (
              <p className="text-caption text-muted-foreground">
                No hay más ejercicios activos para agregar. Podés crear uno nuevo.
              </p>
            ) : null}

            {mostrarNuevo ? (
              <div className="flex flex-col gap-2">
                <Input
                  value={nuevoEjercicio}
                  placeholder="Nombre del ejercicio"
                  onChange={(event) => setNuevoEjercicio(event.currentTarget.value)}
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      void crearYAgregar();
                    }}
                    disabled={crearEjercicio.isPending || nuevoEjercicio.trim().length === 0}
                  >
                    {crearEjercicio.isPending ? 'Creando…' : 'Crear y agregar'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setMostrarNuevo(false);
                      setNuevoEjercicio('');
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="min-h-touch self-start text-label underline underline-offset-4"
                onClick={() => setMostrarNuevo(true)}
              >
                Crear actividad nueva
              </button>
            )}
          </section>

          <div className="sticky bottom-0 -mx-4 mt-auto flex gap-2 border-t border-border bg-background px-4 py-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => {
                void duplicar();
              }}
              disabled={guardando || items.length === 0}
            >
              Duplicar
            </Button>
            <Button
              type="button"
              className="flex-[2]"
              onClick={() => {
                void guardar();
              }}
              disabled={guardando || items.length === 0 || !hayAlumnos}
            >
              {guardando ? 'Guardando…' : 'Guardar rutina'}
            </Button>
          </div>
        </>
      )}
    </PageContainer>
  );
}

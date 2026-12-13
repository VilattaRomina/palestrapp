import { Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { CategoriaEjercicio, EtiquetaRutina, MedidaEjercicio } from '@pale/shared';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { toastError, toastExito } from '@/lib/toast';
import { guardarRutinaSchema } from '@/services/rutinasSchemas';
import type { Ejercicio, GuardarRutinaInput } from '@/services/types';
import { DialogoDuplicarRutina } from '../components/DialogoDuplicarRutina';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { RutinaEjercicioCard } from '../components/RutinaEjercicioCard';
import { RutinaGrupoCard } from '../components/RutinaGrupoCard';
import { useEjercicios } from '../hooks/useEjercicios';
import {
  useAlumnosParaAsignar,
  useDuplicarRutina,
  useGuardarRutina,
  useRutinaDetalle,
} from '../hooks/useRutinas';
import {
  aInputGrupo,
  crearBorradorEjercicio,
  crearBorradorGrupo,
  crearBorradorLibre,
  desdeRutinaDetalle,
  firmaRutina,
  type BorradorEjercicio,
  type BorradorGrupo,
} from '../lib/borrador';
import { esEtiquetaRutina, OPCIONES_ETIQUETA_RUTINA } from '../lib/etiquetas';
import { mensajeError } from '../lib/errores';
import { nombreCompleto } from '@/features/alumnos/lib/formato';
import {
  contarEjercicios,
  duplicarGrupo,
  eliminarGrupo,
  mover,
  moverEjercicio,
  moverEjercicioAGrupo,
  quitarEjercicio,
} from '../lib/grupos';

export function ArmarRutinaPage() {
  const { rutinaId } = useParams<{ rutinaId: string }>();
  const [searchParams] = useSearchParams();
  const alumnoIdInicial = searchParams.get('alumnoId');
  const navigate = useNavigate();
  const esNueva = !rutinaId;
  const detalleQuery = useRutinaDetalle(rutinaId);
  const alumnosQuery = useAlumnosParaAsignar();
  const ejerciciosQuery = useEjercicios();
  const guardarRutina = useGuardarRutina();
  const duplicarRutina = useDuplicarRutina();

  const [nombre, setNombre] = useState('');
  const [alumnoId, setAlumnoId] = useState('');
  const [etiqueta, setEtiqueta] = useState<EtiquetaRutina | null>(null);
  const [grupos, setGrupos] = useState<BorradorGrupo[]>(() => [crearBorradorGrupo()]);
  const [expandidoId, setExpandidoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lineaBase, setLineaBase] = useState(() =>
    firmaRutina('', '', null, [crearBorradorGrupo()]),
  );
  const [destino, setDestino] = useState<string | null>(null);
  const [duplicarAbierto, setDuplicarAbierto] = useState(false);
  const [descansosInvalidos, setDescansosInvalidos] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );
  const cargadoId = useRef<string | null>(null);

  useEffect(() => {
    if (rutinaId) {
      return;
    }

    const inicial = [crearBorradorGrupo()];

    cargadoId.current = null;
    setNombre('');
    setAlumnoId(alumnoIdInicial ?? '');
    setEtiqueta(null);
    setGrupos(inicial);
    setExpandidoId(null);
    setError(null);
    setLineaBase(firmaRutina('', alumnoIdInicial ?? '', null, inicial));
    setDestino(null);
    setDuplicarAbierto(false);
    setDescansosInvalidos(new Set<string>());
  }, [rutinaId, alumnoIdInicial]);

  useEffect(() => {
    if (!detalleQuery.data || cargadoId.current === rutinaId) {
      return;
    }

    const borrador = desdeRutinaDetalle(detalleQuery.data);

    setNombre(borrador.nombre);
    setAlumnoId(borrador.alumnoId);
    setEtiqueta(borrador.etiqueta);
    setGrupos(borrador.grupos);
    setExpandidoId(borrador.grupos.flatMap((grupo) => grupo.ejercicios)[0]?.id ?? null);
    setLineaBase(
      firmaRutina(borrador.nombre, borrador.alumnoId, borrador.etiqueta, borrador.grupos),
    );
    setDescansosInvalidos(new Set<string>());
    cargadoId.current = rutinaId ?? null;
  }, [detalleQuery.data, rutinaId]);

  useEffect(() => {
    if (!esNueva || alumnoId || !alumnosQuery.data?.length) {
      return;
    }

    const primero = alumnosQuery.data[0]?.id ?? '';
    setAlumnoId(primero);

    if (contarEjercicios(grupos) === 0 && nombre.trim() === '') {
      setLineaBase(firmaRutina('', primero, null, grupos));
    }
  }, [alumnosQuery.data, alumnoId, esNueva, grupos, nombre]);

  useEffect(() => {
    if (destino === null) {
      return;
    }

    setDestino(null);
    void navigate(destino);
  }, [destino, navigate]);

  const alumnoActual = alumnosQuery.data?.find((alumno) => alumno.id === alumnoId);
  const titulo = esNueva
    ? 'Nueva rutina'
    : `Rutina de ${alumnoActual ? nombreCompleto(alumnoActual) : 'alumno'}`;
  const totalEjercicios = contarEjercicios(grupos);
  const subtitulo = `${grupos.length} ${
    grupos.length === 1 ? 'grupo' : 'grupos'
  } · ${totalEjercicios} ${totalEjercicios === 1 ? 'ejercicio' : 'ejercicios'}`;
  const ejerciciosDisponibles = (ejerciciosQuery.data ?? []).filter(
    (ejercicio) =>
      ejercicio.activo &&
      !grupos.some((grupo) =>
        grupo.ejercicios.some((item) => item.ejercicioId === ejercicio.id),
      ),
  );
  const firmaActual = firmaRutina(nombre, alumnoId, etiqueta, grupos);
  const sucio = firmaActual !== lineaBase;
  const guardando = guardarRutina.isPending || duplicarRutina.isPending;
  const hayAlumnos = (alumnosQuery.data?.length ?? 0) > 0;
  const alumnoEnLista = alumnosQuery.data?.some((alumno) => alumno.id === alumnoId) ?? false;
  const hayDescansoInvalido = grupos.some((grupo) =>
    grupo.ejercicios.some((item) => descansosInvalidos.has(item.id)),
  );

  function marcarDescansoInvalido(itemId: string, invalido: boolean) {
    setDescansosInvalidos((prev) => {
      if (prev.has(itemId) === invalido) {
        return prev;
      }

      const copia = new Set(prev);

      if (invalido) {
        copia.add(itemId);
      } else {
        copia.delete(itemId);
      }

      return copia;
    });
  }

  function actualizarGrupo(
    grupoId: string,
    actualizar: (grupo: BorradorGrupo) => BorradorGrupo,
  ) {
    setGrupos((prev) => prev.map((grupo) => (grupo.id === grupoId ? actualizar(grupo) : grupo)));
  }

  function actualizarEjercicio(
    grupoId: string,
    itemId: string,
    actualizar: (item: BorradorEjercicio) => BorradorEjercicio,
  ) {
    actualizarGrupo(grupoId, (grupo) => ({
      ...grupo,
      ejercicios: grupo.ejercicios.map((item) =>
        item.id === itemId ? actualizar(item) : item,
      ),
    }));
  }

  function cambiarMetrica(grupoId: string, itemId: string, metrica: 'repeticiones' | 'duracion') {
    actualizarEjercicio(grupoId, itemId, (item) => {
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

  function cambiarDescanso(grupoId: string, itemId: string, value: number | undefined) {
    actualizarEjercicio(grupoId, itemId, (item) => {
      const copia = { ...item };

      if (value === undefined) {
        delete copia.descansoSegundos;
      } else {
        copia.descansoSegundos = value;
      }

      return copia;
    });
  }

  function cambiarNotas(grupoId: string, itemId: string, value: string) {
    actualizarEjercicio(grupoId, itemId, (item) => {
      const copia = { ...item };

      if (value.length === 0) {
        delete copia.notas;
      } else {
        copia.notas = value;
      }

      return copia;
    });
  }

  function moverGrupo(grupoId: string, direccion: 'arriba' | 'abajo') {
    const index = grupos.findIndex((grupo) => grupo.id === grupoId);

    if (index < 0) {
      return;
    }

    setGrupos((prev) =>
      mover(prev, index, direccion === 'arriba' ? index - 1 : index + 1),
    );
  }

  function copiarGrupo(grupoId: string) {
    const grupo = grupos.find((item) => item.id === grupoId);

    if (!grupo) {
      return;
    }

    const copia = duplicarGrupo(grupo);
    const index = grupos.findIndex((item) => item.id === grupoId);
    const siguiente = [...grupos];
    siguiente.splice(index + 1, 0, copia);
    setGrupos(siguiente);
  }

  function borrarGrupo(grupoId: string) {
    setGrupos((prev) => eliminarGrupo(prev, grupoId));
  }

  function agregarGrupo() {
    setGrupos((prev) => [...prev, crearBorradorGrupo(`Grupo ${prev.length + 1}`)]);
  }

  function agregarEjercicio(grupoId: string, ejercicio: Ejercicio) {
    const item = crearBorradorEjercicio(ejercicio);

    actualizarGrupo(grupoId, (grupo) => ({
      ...grupo,
      ejercicios: [...grupo.ejercicios, item],
    }));
    setExpandidoId(item.id);
  }

  function agregarLibre(
    grupoId: string,
    nombreLibre: string,
    categoria: CategoriaEjercicio,
    medida: MedidaEjercicio,
    guardarEnBiblioteca: boolean,
  ) {
    const item = {
      ...crearBorradorLibre(nombreLibre, categoria, medida),
      guardarEnBiblioteca,
    };

    actualizarGrupo(grupoId, (grupo) => ({
      ...grupo,
      ejercicios: [...grupo.ejercicios, item],
    }));
    setExpandidoId(item.id);
  }

  function moverItem(grupoId: string, itemId: string, direccion: 'arriba' | 'abajo') {
    const grupo = grupos.find((item) => item.id === grupoId);
    const index = grupo?.ejercicios.findIndex((item) => item.id === itemId) ?? -1;

    if (index < 0) {
      return;
    }

    setGrupos((prev) =>
      moverEjercicio(
        prev,
        grupoId,
        index,
        direccion === 'arriba' ? index - 1 : index + 1,
      ),
    );
  }

  function moverItemAGrupo(itemId: string, grupoDestinoId: string) {
    setGrupos((prev) => moverEjercicioAGrupo(prev, itemId, grupoDestinoId));
  }

  function quitarItem(grupoId: string, itemId: string) {
    setGrupos((prev) => quitarEjercicio(prev, grupoId, itemId));
    setExpandidoId((prev) => (prev === itemId ? null : prev));
  }

  function construirPayload(): GuardarRutinaInput | null {
    if (!alumnoId) {
      setError('Elegí un alumno para la rutina');
      return null;
    }

    if (grupos.length === 0) {
      setError('Agregá al menos un grupo');
      return null;
    }

    if (totalEjercicios === 0) {
      setError('Agregá al menos un ejercicio');
      return null;
    }

    return {
      ...(rutinaId ? { id: rutinaId } : {}),
      alumnoId,
      nombre: nombre.trim(),
      etiqueta,
      grupos: grupos.map(aInputGrupo),
    };
  }

  function validarPayload(): GuardarRutinaInput | null {
    if (hayDescansoInvalido) {
      setError('Revisá el descanso marcado en rojo.');
      return null;
    }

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

  async function ejecutarGuardar(payload: GuardarRutinaInput) {
    try {
      await guardarRutina.mutateAsync(payload);
      toastExito('Rutina guardada');
      setLineaBase(firmaActual);
      setDestino('/rutinas');
    } catch (errorGuardado) {
      toastError(errorGuardado, 'No se pudo guardar la rutina');
    }
  }

  async function guardar() {
    setError(null);

    const payload = validarPayload();

    if (!payload) {
      return;
    }

    await ejecutarGuardar(payload);
  }

  function abrirDuplicar() {
    setError(null);

    if (!validarPayload()) {
      return;
    }

    setDuplicarAbierto(true);
  }

  async function ejecutarDuplicar(payload: GuardarRutinaInput, alumnoDestinoId: string) {
    try {
      const guardada = await guardarRutina.mutateAsync(payload);
      const copia = await duplicarRutina.mutateAsync({
        id: guardada.id,
        alumnoId: alumnoDestinoId,
      });

      toastExito('Rutina duplicada');
      setLineaBase(firmaActual);
      setDuplicarAbierto(false);
      setDestino(`/rutinas/${copia.id}`);
    } catch (errorDuplicado) {
      toastError(errorDuplicado, 'No se pudo duplicar la rutina');
    }
  }

  async function duplicarHacia(alumnoDestinoId: string) {
    setDuplicarAbierto(false);

    const payload = validarPayload();

    if (!payload) {
      return;
    }

    await ejecutarDuplicar(payload, alumnoDestinoId);
  }

  return (
    <PageContainer>
      <PageHeader title={titulo} subtitle={subtitulo} backTo="/rutinas" />

      {error ? <ErrorBanner message={error} /> : null}

      {rutinaId && detalleQuery.isPending ? (
        <p className="text-body text-muted-foreground">Cargando rutina…</p>
      ) : null}

      {rutinaId && detalleQuery.isError ? (
        <ErrorBanner message={mensajeError(detalleQuery.error)} />
      ) : null}

      {(!rutinaId || detalleQuery.isSuccess) && (
        <>
          <section className="flex flex-col gap-3 rounded-card border border-border p-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="nombre-rutina">Nombre de la rutina</Label>
              <Input
                id="nombre-rutina"
                value={nombre}
                placeholder="Ej. Plan semanal"
                onChange={(event) => setNombre(event.currentTarget.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="etiqueta-rutina">Etiqueta</Label>
              <Select
                id="etiqueta-rutina"
                value={etiqueta ?? ''}
                onChange={(event) => {
                  const valor = event.currentTarget.value;
                  setEtiqueta(esEtiquetaRutina(valor) ? valor : null);
                }}
              >
                <option value="">Sin etiqueta</option>
                {OPCIONES_ETIQUETA_RUTINA.map((opcion) => (
                  <option key={opcion.value} value={opcion.value}>
                    {opcion.label}
                  </option>
                ))}
              </Select>
              <p className="text-caption text-muted-foreground">
                Opcional. Sirve para ordenar las rutinas del alumno.
              </p>
            </div>

            <div className="flex flex-col gap-2">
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
                    {nombreCompleto(alumno)} · {alumno.email}
                  </option>
                ))}
              </Select>
              {esNueva ? (
                <p className="text-caption text-muted-foreground">
                  Al guardar, la rutina queda activa para este alumno.
                </p>
              ) : null}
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

          {ejerciciosQuery.isError ? (
            <ErrorBanner message={mensajeError(ejerciciosQuery.error)} />
          ) : null}

          <div className="flex flex-col gap-4">
            {grupos.map((grupo, index) => (
              <RutinaGrupoCard
                key={grupo.id}
                grupo={grupo}
                index={index}
                total={grupos.length}
                ejerciciosDisponibles={ejerciciosDisponibles}
                cargandoEjercicios={ejerciciosQuery.isPending}
                onCambiarTitulo={(value) =>
                  actualizarGrupo(grupo.id, (actual) => ({ ...actual, titulo: value }))
                }
                onCambiarNota={(value) =>
                  actualizarGrupo(grupo.id, (actual) => {
                    const copia = { ...actual };

                    if (value.length === 0) {
                      delete copia.nota;
                    } else {
                      copia.nota = value;
                    }

                    return copia;
                  })
                }
                onSubir={() => moverGrupo(grupo.id, 'arriba')}
                onBajar={() => moverGrupo(grupo.id, 'abajo')}
                onDuplicar={() => copiarGrupo(grupo.id)}
                onEliminar={() => borrarGrupo(grupo.id)}
                onAgregarEjercicio={(ejercicio) => agregarEjercicio(grupo.id, ejercicio)}
                onAgregarLibre={(nombreLibre, categoria, medida, guardarEnBiblioteca) =>
                  agregarLibre(
                    grupo.id,
                    nombreLibre,
                    categoria,
                    medida,
                    guardarEnBiblioteca,
                  )
                }
              >
                {grupo.ejercicios.map((item, itemIndex) => (
                  <RutinaEjercicioCard
                    key={item.id}
                    item={item}
                    grupoId={grupo.id}
                    grupos={grupos}
                    index={itemIndex}
                    total={grupo.ejercicios.length}
                    expandido={expandidoId === item.id}
                    onExpandir={() => setExpandidoId(item.id)}
                    onContraer={() => setExpandidoId(null)}
                    onQuitar={() => quitarItem(grupo.id, item.id)}
                    onSubir={() => moverItem(grupo.id, item.id, 'arriba')}
                    onBajar={() => moverItem(grupo.id, item.id, 'abajo')}
                    onMoverAGrupo={(grupoDestinoId) => moverItemAGrupo(item.id, grupoDestinoId)}
                    onCambiarSeries={(value) =>
                      actualizarEjercicio(grupo.id, item.id, (actual) => ({
                        ...actual,
                        series: value,
                      }))
                    }
                    onCambiarMetrica={(metrica) => cambiarMetrica(grupo.id, item.id, metrica)}
                    onCambiarRepeticiones={(value) =>
                      actualizarEjercicio(grupo.id, item.id, (actual) => ({
                        ...actual,
                        repeticiones: value,
                      }))
                    }
                    onCambiarDuracion={(value) =>
                      actualizarEjercicio(grupo.id, item.id, (actual) => ({
                        ...actual,
                        duracionSegundos: value,
                      }))
                    }
                    onCambiarDescanso={(value) => cambiarDescanso(grupo.id, item.id, value)}
                    onDescansoInvalido={(invalido) =>
                      marcarDescansoInvalido(item.id, invalido)
                    }
                    onCambiarNotas={(value) => cambiarNotas(grupo.id, item.id, value)}
                    onCambiarGuardarEnBiblioteca={(value) =>
                      actualizarEjercicio(grupo.id, item.id, (actual) => ({
                        ...actual,
                        guardarEnBiblioteca: value,
                      }))
                    }
                    onCambiarCategoria={(value) =>
                      actualizarEjercicio(grupo.id, item.id, (actual) => ({
                        ...actual,
                        categoria: value,
                      }))
                    }
                    onCambiarMedida={(value) =>
                      actualizarEjercicio(grupo.id, item.id, (actual) => ({
                        ...actual,
                        medida: value,
                      }))
                    }
                  />
                ))}
              </RutinaGrupoCard>
            ))}
          </div>

          <Button type="button" variant="outline" onClick={agregarGrupo}>
            <Plus className="size-4" aria-hidden="true" />
            Agregar grupo
          </Button>

          <div className="sticky bottom-0 -mx-4 mt-auto flex gap-2 border-t border-border bg-background px-4 py-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={abrirDuplicar}
              disabled={guardando || totalEjercicios === 0 || !hayAlumnos}
            >
              Duplicar
            </Button>
            <Button
              type="button"
              className="flex-[2]"
              onClick={() => {
                void guardar();
              }}
              disabled={guardando || totalEjercicios === 0 || !hayAlumnos}
            >
              {guardando ? 'Guardando…' : 'Guardar rutina'}
            </Button>
          </div>
        </>
      )}

      <DialogoDuplicarRutina
        open={duplicarAbierto}
        onOpenChange={setDuplicarAbierto}
        alumnos={alumnosQuery.data ?? []}
        onConfirmar={(alumnoDestinoId) => {
          void duplicarHacia(alumnoDestinoId);
        }}
      />

      <AvisoCambiosSinGuardar sucio={sucio} onGuardar={guardar} />
    </PageContainer>
  );
}

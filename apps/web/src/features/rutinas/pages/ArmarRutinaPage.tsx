import { Plus } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { CategoriaEjercicio, MedidaEjercicio } from '@pale/shared';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { IconoCargando } from '@/components/Cargando';
import { EsqueletoRutina } from '@/components/Skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { toastError, toastExito } from '@/lib/toast';
import { guardarRutinaSchema } from '@/services/rutinasSchemas';
import type { Ejercicio, GuardarRutinaInput } from '@/services/types';
import { DialogoDuplicarRutina } from '../components/DialogoDuplicarRutina';
import { PanelAgregarEjercicio } from '../components/PanelAgregarEjercicio';
import { PanelEditarEjercicio } from '../components/PanelEditarEjercicio';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Page } from '@/components/Page';
import { PageHeader } from '@/components/PageHeader';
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

import { mensajeError } from '../lib/errores';
import { nombreCompleto } from '@/features/alumnos/lib/formato';
import {
  contarEjercicios,
  duplicarEjercicio,
  duplicarGrupo,
  eliminarGrupo,
  mover,
  moverEjercicio,
  moverEjercicioAGrupo,
  quitarEjercicio,
} from '../lib/grupos';

type PanelActivo =
  | { modo: 'agregar'; grupoId: string }
  | { modo: 'editar'; itemId: string };

function encontrarEjercicio(
  grupos: BorradorGrupo[],
  itemId: string,
): { grupoId: string; item: BorradorEjercicio } | null {
  for (const grupo of grupos) {
    const item = grupo.ejercicios.find((ejercicio) => ejercicio.id === itemId);

    if (item) {
      return { grupoId: grupo.id, item };
    }
  }

  return null;
}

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

  const [grupos, setGrupos] = useState<BorradorGrupo[]>(() => [crearBorradorGrupo()]);
  const [panel, setPanel] = useState<PanelActivo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lineaBase, setLineaBase] = useState(() =>
    firmaRutina('', '', [crearBorradorGrupo()]),
  );
  const [destino, setDestino] = useState<string | null>(null);
  const [duplicarAbierto, setDuplicarAbierto] = useState(false);
  const cargadoId = useRef<string | null>(null);
  const cerrarPanel = useCallback(() => setPanel(null), []);

  useEffect(() => {
    if (rutinaId) {
      return;
    }

    const inicial = [crearBorradorGrupo()];

    cargadoId.current = null;
    setNombre('');
    setAlumnoId(alumnoIdInicial ?? '');
    setGrupos(inicial);
    setPanel(null);
    setError(null);
    setLineaBase(firmaRutina('', alumnoIdInicial ?? '', inicial));
    setDestino(null);
    setDuplicarAbierto(false);
  }, [rutinaId, alumnoIdInicial]);

  useEffect(() => {
    if (!detalleQuery.data || cargadoId.current === rutinaId) {
      return;
    }

    const borrador = desdeRutinaDetalle(detalleQuery.data);

    setNombre(borrador.nombre);
    setAlumnoId(borrador.alumnoId);
    setGrupos(borrador.grupos);
    setPanel(null);
    setLineaBase(firmaRutina(borrador.nombre, borrador.alumnoId, borrador.grupos));
    cargadoId.current = rutinaId ?? null;
  }, [detalleQuery.data, rutinaId]);

  useEffect(() => {
    if (!esNueva || alumnoId || !alumnosQuery.data?.length) {
      return;
    }

    const primero = alumnosQuery.data[0]?.id ?? '';
    setAlumnoId(primero);

    if (contarEjercicios(grupos) === 0 && nombre.trim() === '') {
      setLineaBase(firmaRutina('', primero, grupos));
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
  const firmaActual = firmaRutina(nombre, alumnoId, grupos);
  const sucio = firmaActual !== lineaBase;
  const guardando = guardarRutina.isPending || duplicarRutina.isPending;
  const hayAlumnos = (alumnosQuery.data?.length ?? 0) > 0;
  const alumnoEnLista = alumnosQuery.data?.some((alumno) => alumno.id === alumnoId) ?? false;
  const grupoAgregando =
    panel?.modo === 'agregar'
      ? (grupos.find((grupo) => grupo.id === panel.grupoId) ?? null)
      : null;
  const ejercicioEditando =
    panel?.modo === 'editar' ? encontrarEjercicio(grupos, panel.itemId) : null;

  function actualizarGrupo(
    grupoId: string,
    actualizar: (grupo: BorradorGrupo) => BorradorGrupo,
  ) {
    setGrupos((prev) => prev.map((grupo) => (grupo.id === grupoId ? actualizar(grupo) : grupo)));
  }

  function actualizarItem(
    itemId: string,
    actualizar: (item: BorradorEjercicio) => BorradorEjercicio,
  ) {
    setGrupos((prev) =>
      prev.map((grupo) => ({
        ...grupo,
        ejercicios: grupo.ejercicios.map((item) =>
          item.id === itemId ? actualizar(item) : item,
        ),
      })),
    );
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
    setPanel(null);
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
    setPanel(null);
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
    setPanel((prev) => (prev?.modo === 'editar' && prev.itemId === itemId ? null : prev));
  }

  function duplicarItem(itemId: string) {
    const resultado = duplicarEjercicio(grupos, itemId);

    if (!resultado.copiaId) {
      return;
    }

    setGrupos(resultado.grupos);
    setPanel({ modo: 'editar', itemId: resultado.copiaId });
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
      grupos: grupos.map(aInputGrupo),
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
    <Page>
      <PageHeader title={titulo} subtitle={subtitulo} backTo="/rutinas" />

      {error ? <ErrorBanner message={error} /> : null}

      {rutinaId && detalleQuery.isPending ? (
        <EsqueletoRutina etiqueta="Cargando rutina…" />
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
                onAgregarEjercicio={() => setPanel({ modo: 'agregar', grupoId: grupo.id })}
                onEditarEjercicio={(itemId) => setPanel({ modo: 'editar', itemId })}
                onSubirEjercicio={(itemId) => moverItem(grupo.id, itemId, 'arriba')}
                onBajarEjercicio={(itemId) => moverItem(grupo.id, itemId, 'abajo')}
                onQuitarEjercicio={(itemId) => quitarItem(grupo.id, itemId)}
              />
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
              {guardando ? (
                <>
                  <IconoCargando className="size-4" />
                  Guardando…
                </>
              ) : (
                'Guardar rutina'
              )}
            </Button>
          </div>
        </>
      )}

      {grupoAgregando ? (
        <PanelAgregarEjercicio
          grupoTitulo={
            grupoAgregando.titulo.trim() ||
            `Grupo ${grupos.findIndex((grupo) => grupo.id === grupoAgregando.id) + 1}`
          }
          ejerciciosDisponibles={ejerciciosDisponibles}
          cargandoEjercicios={ejerciciosQuery.isPending}
          onAgregar={(ejercicio) => agregarEjercicio(grupoAgregando.id, ejercicio)}
          onAgregarLibre={(nombreLibre, categoria, medida, guardarEnBiblioteca) =>
            agregarLibre(
              grupoAgregando.id,
              nombreLibre,
              categoria,
              medida,
              guardarEnBiblioteca,
            )
          }
          onCerrar={cerrarPanel}
        />
      ) : null}

      {ejercicioEditando ? (
        <PanelEditarEjercicio
          item={ejercicioEditando.item}
          grupoId={ejercicioEditando.grupoId}
          grupos={grupos}
          onCerrar={cerrarPanel}
          onActualizar={(actualizar) =>
            actualizarItem(ejercicioEditando.item.id, actualizar)
          }
          onMoverAGrupo={(grupoDestinoId) =>
            moverItemAGrupo(ejercicioEditando.item.id, grupoDestinoId)
          }
          onDuplicar={() => duplicarItem(ejercicioEditando.item.id)}
          onQuitar={() => quitarItem(ejercicioEditando.grupoId, ejercicioEditando.item.id)}
        />
      ) : null}

      <DialogoDuplicarRutina
        open={duplicarAbierto}
        onOpenChange={setDuplicarAbierto}
        alumnos={alumnosQuery.data ?? []}
        onConfirmar={(alumnoDestinoId) => {
          void duplicarHacia(alumnoDestinoId);
        }}
      />

      <AvisoCambiosSinGuardar sucio={sucio} onGuardar={guardar} />
    </Page>
  );
}

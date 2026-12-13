import {
  CATEGORIAS_EJERCICIO,
  MEDIDAS_EJERCICIO,
  type CategoriaEjercicio,
  type MedidaEjercicio,
} from '@pale/shared';
import { ArrowDown, ArrowUp, Copy, Plus, Search, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { Ejercicio } from '@/services/types';
import type { BorradorGrupo } from '../lib/borrador';
import {
  agruparPorCategoria,
  coincideBusqueda,
  etiquetaCategoria,
  etiquetaMedida,
} from '../lib/categorias';

interface RutinaGrupoCardProps {
  grupo: BorradorGrupo;
  index: number;
  total: number;
  ejerciciosDisponibles: Ejercicio[];
  cargandoEjercicios: boolean;
  onCambiarTitulo: (value: string) => void;
  onCambiarNota: (value: string) => void;
  onSubir: () => void;
  onBajar: () => void;
  onDuplicar: () => void;
  onEliminar: () => void;
  onAgregarEjercicio: (ejercicio: Ejercicio) => void;
  onAgregarLibre: (
    nombre: string,
    categoria: CategoriaEjercicio,
    medida: MedidaEjercicio,
    guardarEnBiblioteca: boolean,
  ) => void;
  children: ReactNode;
}

export function RutinaGrupoCard({
  grupo,
  index,
  total,
  ejerciciosDisponibles,
  cargandoEjercicios,
  onCambiarTitulo,
  onCambiarNota,
  onSubir,
  onBajar,
  onDuplicar,
  onEliminar,
  onAgregarEjercicio,
  onAgregarLibre,
  children,
}: RutinaGrupoCardProps) {
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState('');
  const [mostrarLibre, setMostrarLibre] = useState(false);
  const [nombreLibre, setNombreLibre] = useState('');
  const [categoriaLibre, setCategoriaLibre] =
    useState<CategoriaEjercicio>('escalada');
  const [medidaLibre, setMedidaLibre] = useState<MedidaEjercicio>('repeticiones');
  const [guardarLibre, setGuardarLibre] = useState(true);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);

  const idBase = `grupo-${grupo.id}`;
  const ejerciciosFiltrados = ejerciciosDisponibles.filter((ejercicio) =>
    coincideBusqueda(ejercicio.nombre, busqueda),
  );
  const gruposCategoria = agruparPorCategoria(ejerciciosFiltrados);

  function agregarSeleccionado() {
    const ejercicio = ejerciciosDisponibles.find((item) => item.id === seleccionado);

    if (!ejercicio) {
      return;
    }

    onAgregarEjercicio(ejercicio);
    setSeleccionado('');
    setBusqueda('');
  }

  function agregarLibre() {
    const nombre = nombreLibre.trim();

    if (!nombre) {
      return;
    }

    onAgregarLibre(nombre, categoriaLibre, medidaLibre, guardarLibre);
    setNombreLibre('');
    setMostrarLibre(false);
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-border p-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-2">
          <div className="flex flex-col gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Subir grupo ${grupo.titulo}`}
              disabled={index === 0}
              onClick={onSubir}
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Bajar grupo ${grupo.titulo}`}
              disabled={index === total - 1}
              onClick={onBajar}
            >
              <ArrowDown className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor={`${idBase}-titulo`}>Grupo</Label>
            <Input
              id={`${idBase}-titulo`}
              value={grupo.titulo}
              placeholder="Ej. Calentamiento"
              onChange={(event) => onCambiarTitulo(event.currentTarget.value)}
            />
          </div>

          <div className="flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Duplicar grupo ${grupo.titulo}`}
              onClick={onDuplicar}
            >
              <Copy className="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Eliminar grupo ${grupo.titulo}`}
              title={total === 1 ? 'La rutina necesita al menos un grupo' : undefined}
              disabled={total === 1}
              onClick={() => setConfirmarEliminar(true)}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={`${idBase}-nota`}>Nota del grupo</Label>
          <Textarea
            id={`${idBase}-nota`}
            placeholder="Opcional. Ej. Antes de escalar."
            value={grupo.nota ?? ''}
            onChange={(event) => onCambiarNota(event.currentTarget.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {grupo.ejercicios.length === 0 ? (
          <p className="text-body text-muted-foreground">Este grupo todavía no tiene ejercicios.</p>
        ) : (
          children
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-dashed border-border p-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${idBase}-busqueda`}>Agregar ejercicio</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={`${idBase}-busqueda`}
              type="search"
              placeholder="Buscar en el catálogo"
              aria-label={`Buscar ejercicio para ${grupo.titulo}`}
              className="pl-10"
              value={busqueda}
              onChange={(event) => {
                setBusqueda(event.currentTarget.value);
                setSeleccionado('');
              }}
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              aria-label={`Ejercicio para ${grupo.titulo}`}
              value={seleccionado}
              disabled={cargandoEjercicios || gruposCategoria.length === 0}
              onChange={(event) => setSeleccionado(event.currentTarget.value)}
            >
              <option value="">
                {cargandoEjercicios ? 'Cargando ejercicios…' : 'Elegir ejercicio'}
              </option>
              {gruposCategoria.map((categoria) => (
                <optgroup key={categoria.categoria} label={categoria.etiqueta}>
                  {categoria.ejercicios.map((ejercicio) => (
                    <option key={ejercicio.id} value={ejercicio.id}>
                      {ejercicio.nombre}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
            <Button
              type="button"
              variant="outline"
              onClick={agregarSeleccionado}
              disabled={!seleccionado}
            >
              <Plus className="size-4" aria-hidden="true" />
              Agregar
            </Button>
          </div>

          {!cargandoEjercicios &&
          ejerciciosDisponibles.length > 0 &&
          ejerciciosFiltrados.length === 0 ? (
            <p className="text-caption text-muted-foreground">
              Sin resultados para «{busqueda.trim()}».
            </p>
          ) : null}

          {!cargandoEjercicios && ejerciciosDisponibles.length === 0 ? (
            <p className="text-caption text-muted-foreground">
              No hay más ejercicios del catálogo para agregar.
            </p>
          ) : null}
        </div>

        {mostrarLibre ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${idBase}-libre`}>Nombre del ejercicio libre</Label>
              <Input
                id={`${idBase}-libre`}
                value={nombreLibre}
                maxLength={80}
                placeholder="Ej. Escalada con mochila"
                onChange={(event) => setNombreLibre(event.currentTarget.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${idBase}-libre-categoria`}>Categoría</Label>
                <Select
                  id={`${idBase}-libre-categoria`}
                  value={categoriaLibre}
                  onChange={(event) =>
                    setCategoriaLibre(event.currentTarget.value as CategoriaEjercicio)
                  }
                >
                  {CATEGORIAS_EJERCICIO.map((categoria) => (
                    <option key={categoria} value={categoria}>
                      {etiquetaCategoria(categoria)}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor={`${idBase}-libre-medida`}>Medida</Label>
                <Select
                  id={`${idBase}-libre-medida`}
                  value={medidaLibre}
                  onChange={(event) =>
                    setMedidaLibre(event.currentTarget.value as MedidaEjercicio)
                  }
                >
                  {MEDIDAS_EJERCICIO.map((medida) => (
                    <option key={medida} value={medida}>
                      {etiquetaMedida(medida)}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Switch
                id={`${idBase}-libre-guardar`}
                checked={guardarLibre}
                onCheckedChange={setGuardarLibre}
              />
              <div className="flex flex-col">
                <Label htmlFor={`${idBase}-libre-guardar`}>
                  Guardar en mi biblioteca
                </Label>
                <p className="text-caption text-muted-foreground">
                  Se agrega a tus ejercicios al guardar la rutina.
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                onClick={agregarLibre}
                disabled={nombreLibre.trim().length === 0}
              >
                Agregar libre
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setMostrarLibre(false);
                  setNombreLibre('');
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
            onClick={() => setMostrarLibre(true)}
          >
            Agregar ejercicio libre
          </button>
        )}
      </div>

      <ConfirmacionDialog
        open={confirmarEliminar}
        onOpenChange={setConfirmarEliminar}
        titulo={`Eliminar «${grupo.titulo}»`}
        descripcion={
          grupo.ejercicios.length === 0
            ? 'Se eliminará el grupo vacío.'
            : `Se eliminarán el grupo y sus ${grupo.ejercicios.length} ${
                grupo.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'
              }.`
        }
        textoConfirmar="Eliminar grupo"
        confirmar={() => {
          setConfirmarEliminar(false);
          onEliminar();
        }}
      />
    </section>
  );
}

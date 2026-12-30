import {
  CATEGORIAS_EJERCICIO,
  MEDIDAS_EJERCICIO,
  type CategoriaEjercicio,
  type MedidaEjercicio,
} from '@pale/shared';
import { Plus, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PanelInferior } from '@/components/PanelInferior';
import { EsqueletoLista } from '@/components/Skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { Ejercicio } from '@/services/types';
import {
  agruparPorCategoria,
  coincideBusqueda,
  etiquetaCategoria,
  etiquetaMedida,
} from '../lib/categorias';

type ModoAgregar = 'biblioteca' | 'libre';

interface PanelAgregarEjercicioProps {
  grupoTitulo: string;
  ejerciciosDisponibles: Ejercicio[];
  cargandoEjercicios: boolean;
  onAgregar: (ejercicio: Ejercicio) => void;
  onAgregarLibre: (
    nombre: string,
    categoria: CategoriaEjercicio,
    medida: MedidaEjercicio,
    guardarEnBiblioteca: boolean,
  ) => void;
  onCerrar: () => void;
}

export function PanelAgregarEjercicio({
  grupoTitulo,
  ejerciciosDisponibles,
  cargandoEjercicios,
  onAgregar,
  onAgregarLibre,
  onCerrar,
}: PanelAgregarEjercicioProps) {
  const [modo, setModo] = useState<ModoAgregar>('biblioteca');
  const [busqueda, setBusqueda] = useState('');
  const [nombreLibre, setNombreLibre] = useState('');
  const [categoriaLibre, setCategoriaLibre] = useState<CategoriaEjercicio>('escalada');
  const [medidaLibre, setMedidaLibre] = useState<MedidaEjercicio>('repeticiones');
  const [guardarLibre, setGuardarLibre] = useState(true);

  const ejerciciosFiltrados = ejerciciosDisponibles.filter((ejercicio) =>
    coincideBusqueda(ejercicio.nombre, busqueda),
  );
  const gruposCategoria = agruparPorCategoria(ejerciciosFiltrados);

  function agregarLibre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nombre = nombreLibre.trim();

    if (!nombre) {
      return;
    }

    onAgregarLibre(nombre, categoriaLibre, medidaLibre, guardarLibre);
  }

  return (
    <PanelInferior titulo="Agregar ejercicio" onCerrar={onCerrar}>
      <p className="text-caption text-muted-foreground">Para «{grupoTitulo}»</p>

      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Origen del ejercicio">
        <Button
          type="button"
          role="tab"
          aria-selected={modo === 'biblioteca'}
          variant={modo === 'biblioteca' ? 'default' : 'outline'}
          onClick={() => setModo('biblioteca')}
        >
          Biblioteca
        </Button>
        <Button
          type="button"
          role="tab"
          aria-selected={modo === 'libre'}
          variant={modo === 'libre' ? 'default' : 'outline'}
          onClick={() => setModo('libre')}
        >
          Libre
        </Button>
      </div>

      {modo === 'biblioteca' ? (
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Buscar en la biblioteca"
              aria-label="Buscar ejercicio"
              className="pl-10"
              value={busqueda}
              onChange={(event) => setBusqueda(event.currentTarget.value)}
            />
          </div>

          {cargandoEjercicios ? (
            <EsqueletoLista filas={3} etiqueta="Cargando ejercicios…" />
          ) : ejerciciosDisponibles.length === 0 ? (
            <p className="text-caption text-muted-foreground">
              No hay más ejercicios en la biblioteca para agregar.
            </p>
          ) : ejerciciosFiltrados.length === 0 ? (
            <p className="text-caption text-muted-foreground">
              Sin resultados para «{busqueda.trim()}».
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {gruposCategoria.map((categoria) => (
                <section key={categoria.categoria} className="flex flex-col gap-1">
                  <h3 className="text-caption font-medium text-muted-foreground">
                    {categoria.etiqueta}
                  </h3>
                  <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
                    {categoria.ejercicios.map((ejercicio) => (
                      <li key={ejercicio.id}>
                        <button
                          type="button"
                          aria-label={`Agregar ${ejercicio.nombre}`}
                          className="flex min-h-touch w-full items-center justify-between gap-2 px-3 py-2 text-left text-body text-foreground hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset"
                          onClick={() => onAgregar(ejercicio)}
                        >
                          <span className="min-w-0 flex-1 break-words">{ejercicio.nombre}</span>
                          <Plus
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={agregarLibre}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="libre-nombre">Nombre del ejercicio libre</Label>
            <Input
              id="libre-nombre"
              value={nombreLibre}
              maxLength={80}
              placeholder="Ej. Escalada con mochila"
              onChange={(event) => setNombreLibre(event.currentTarget.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="libre-categoria">Categoría</Label>
              <Select
                id="libre-categoria"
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
              <Label htmlFor="libre-medida">Medida</Label>
              <Select
                id="libre-medida"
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
              id="libre-guardar"
              checked={guardarLibre}
              onCheckedChange={setGuardarLibre}
            />
            <div className="flex flex-col">
              <Label htmlFor="libre-guardar">Guardar en mi biblioteca</Label>
              <p className="text-caption text-muted-foreground">
                Se agrega a tus ejercicios al guardar la rutina.
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1" disabled={nombreLibre.trim().length === 0}>
              Agregar ejercicio
            </Button>
            <Button type="button" variant="outline" className="flex-1" onClick={onCerrar}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
    </PanelInferior>
  );
}

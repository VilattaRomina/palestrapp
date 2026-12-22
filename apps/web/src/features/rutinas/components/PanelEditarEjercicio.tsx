import {
  CATEGORIAS_EJERCICIO,
  MEDIDAS_EJERCICIO,
  type CategoriaEjercicio,
  type MedidaEjercicio,
} from '@pale/shared';
import { Copy, Trash2 } from 'lucide-react';
import { PanelInferior } from '@/components/PanelInferior';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { BorradorEjercicio, BorradorGrupo, Metrica } from '../lib/borrador';
import { etiquetaCategoria, etiquetaMedida } from '../lib/categorias';

interface PanelEditarEjercicioProps {
  item: BorradorEjercicio;
  grupoId: string;
  grupos: BorradorGrupo[];
  onCerrar: () => void;
  onActualizar: (actualizar: (item: BorradorEjercicio) => BorradorEjercicio) => void;
  onMoverAGrupo: (grupoId: string) => void;
  onDuplicar: () => void;
  onQuitar: () => void;
}

export function PanelEditarEjercicio({
  item,
  grupoId,
  grupos,
  onCerrar,
  onActualizar,
  onMoverAGrupo,
  onDuplicar,
  onQuitar,
}: PanelEditarEjercicioProps) {
  const idBase = `ejercicio-${item.id}`;

  function cambiarMetrica(metrica: Metrica) {
    onActualizar((actual) => {
      if (actual.metrica === metrica) {
        return actual;
      }

      const copia = { ...actual, metrica };

      if (metrica === 'repeticiones') {
        delete copia.duracion;
        copia.repeticiones = actual.repeticiones ?? 10;
      } else {
        delete copia.repeticiones;
        copia.duracion = actual.duracion ?? '';
      }

      return copia;
    });
  }

  function cambiarDescanso(value: string) {
    onActualizar((actual) => {
      const copia = { ...actual };

      if (value.length === 0) {
        delete copia.descanso;
      } else {
        copia.descanso = value;
      }

      return copia;
    });
  }

  function cambiarNotas(value: string) {
    onActualizar((actual) => {
      const copia = { ...actual };

      if (value.length === 0) {
        delete copia.notas;
      } else {
        copia.notas = value;
      }

      return copia;
    });
  }

  return (
    <PanelInferior titulo="Editar ejercicio" onCerrar={onCerrar}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-body font-medium break-words">{item.ejercicioNombre}</p>
        {item.ejercicioId === null ? <Badge variant="muted">Libre</Badge> : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${idBase}-series`}>Series</Label>
          <Input
            id={`${idBase}-series`}
            type="number"
            min={1}
            inputMode="numeric"
            value={item.series}
            onChange={(event) =>
              onActualizar((actual) => ({
                ...actual,
                series: Number(event.currentTarget.value),
              }))
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Métrica</Label>
          <div className="flex gap-2">
            <Button
              type="button"
              className="flex-1"
              variant={item.metrica === 'repeticiones' ? 'default' : 'outline'}
              onClick={() => cambiarMetrica('repeticiones')}
            >
              Reps
            </Button>
            <Button
              type="button"
              className="flex-1"
              variant={item.metrica === 'duracion' ? 'default' : 'outline'}
              onClick={() => cambiarMetrica('duracion')}
            >
              Duración
            </Button>
          </div>
        </div>

        {item.metrica === 'repeticiones' ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${idBase}-repeticiones`}>Reps</Label>
            <Input
              id={`${idBase}-repeticiones`}
              type="number"
              min={1}
              inputMode="numeric"
              value={item.repeticiones ?? 0}
              onChange={(event) =>
                onActualizar((actual) => ({
                  ...actual,
                  repeticiones: Number(event.currentTarget.value),
                }))
              }
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${idBase}-duracion`}>Duración</Label>
            <Input
              id={`${idBase}-duracion`}
              type="text"
              autoComplete="off"
              placeholder="Ej. 40 segundos o 1 min"
              value={item.duracion ?? ''}
              onChange={(event) =>
                onActualizar((actual) => ({
                  ...actual,
                  duracion: event.currentTarget.value,
                }))
              }
            />
          </div>
        )}

        <div className="flex flex-col gap-2">
          <Label htmlFor={`${idBase}-descanso`}>Descanso</Label>
          <Input
            id={`${idBase}-descanso`}
            type="text"
            autoComplete="off"
            placeholder="Ej. 1 min 30 s"
            value={item.descanso ?? ''}
            onChange={(event) => cambiarDescanso(event.currentTarget.value)}
          />
          <p className="text-caption text-muted-foreground">Opcional. Escribilo como quieras.</p>
        </div>
      </div>

      {item.ejercicioId === null ? (
        <div className="flex flex-col gap-3 rounded-card border border-border p-3">
          <div className="flex items-center gap-3">
            <Switch
              id={`${idBase}-guardar`}
              checked={item.guardarEnBiblioteca ?? false}
              onCheckedChange={(value) =>
                onActualizar((actual) => ({ ...actual, guardarEnBiblioteca: value }))
              }
            />
            <div className="flex flex-col">
              <Label htmlFor={`${idBase}-guardar`}>Guardar en mi biblioteca</Label>
              <p className="text-caption text-muted-foreground">
                Al guardar la rutina, se crea como ejercicio propio.
              </p>
            </div>
          </div>

          {item.guardarEnBiblioteca ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${idBase}-categoria`}>Categoría</Label>
                <Select
                  id={`${idBase}-categoria`}
                  value={item.categoria ?? 'escalada'}
                  onChange={(event) =>
                    onActualizar((actual) => ({
                      ...actual,
                      categoria: event.currentTarget.value as CategoriaEjercicio,
                    }))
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
                <Label htmlFor={`${idBase}-medida`}>Medida</Label>
                <Select
                  id={`${idBase}-medida`}
                  value={item.medida ?? 'repeticiones'}
                  onChange={(event) =>
                    onActualizar((actual) => ({
                      ...actual,
                      medida: event.currentTarget.value as MedidaEjercicio,
                    }))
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
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idBase}-grupo`}>Grupo</Label>
        <Select
          id={`${idBase}-grupo`}
          value={grupoId}
          onChange={(event) => onMoverAGrupo(event.currentTarget.value)}
        >
          {grupos.map((grupo) => (
            <option key={grupo.id} value={grupo.id}>
              {grupo.titulo.trim() || 'Grupo sin título'}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idBase}-notas`}>Nota para el alumno</Label>
        <Textarea
          id={`${idBase}-notas`}
          placeholder="Opcional"
          value={item.notas ?? ''}
          onChange={(event) => cambiarNotas(event.currentTarget.value)}
        />
      </div>

      <div className="flex gap-2">
        <Button type="button" variant="outline" className="flex-1" onClick={onDuplicar}>
          <Copy className="size-4" aria-hidden="true" />
          Duplicar
        </Button>
        <Button type="button" variant="outline" className="flex-1" onClick={onQuitar}>
          <Trash2 className="size-4" aria-hidden="true" />
          Quitar
        </Button>
      </div>

      <Button type="button" className="w-full" onClick={onCerrar}>
        Listo
      </Button>
    </PanelInferior>
  );
}

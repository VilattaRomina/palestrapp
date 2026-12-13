import {
  CATEGORIAS_EJERCICIO,
  MEDIDAS_EJERCICIO,
  type CategoriaEjercicio,
  type MedidaEjercicio,
} from '@pale/shared';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { formatMinutos, parseDescansoMinutos } from '@/lib/descanso';
import { cn } from '@/lib/utils';
import type { BorradorEjercicio, BorradorGrupo } from '../lib/borrador';
import { etiquetaCategoria, etiquetaMedida } from '../lib/categorias';
import { resumenEjercicio } from '../lib/resumen';

const ATAJOS_DESCANSO = [
  { etiqueta: '30 s', segundos: 30 },
  { etiqueta: '1 min', segundos: 60 },
  { etiqueta: '1 min 30 s', segundos: 90 },
  { etiqueta: '2 min', segundos: 120 },
  { etiqueta: '3 min', segundos: 180 },
] as const;

interface RutinaEjercicioCardProps {
  item: BorradorEjercicio;
  grupoId: string;
  grupos: BorradorGrupo[];
  index: number;
  total: number;
  expandido: boolean;
  onExpandir: () => void;
  onContraer: () => void;
  onQuitar: () => void;
  onSubir: () => void;
  onBajar: () => void;
  onMoverAGrupo: (grupoId: string) => void;
  onCambiarSeries: (value: number) => void;
  onCambiarMetrica: (metrica: 'repeticiones' | 'duracion') => void;
  onCambiarRepeticiones: (value: number) => void;
  onCambiarDuracion: (value: number) => void;
  onCambiarDescanso: (value: number | undefined) => void;
  onDescansoInvalido: (invalido: boolean) => void;
  onCambiarNotas: (value: string) => void;
  onCambiarGuardarEnBiblioteca: (value: boolean) => void;
  onCambiarCategoria: (value: CategoriaEjercicio) => void;
  onCambiarMedida: (value: MedidaEjercicio) => void;
}

export function RutinaEjercicioCard({
  item,
  grupoId,
  grupos,
  index,
  total,
  expandido,
  onExpandir,
  onContraer,
  onQuitar,
  onSubir,
  onBajar,
  onMoverAGrupo,
  onCambiarSeries,
  onCambiarMetrica,
  onCambiarRepeticiones,
  onCambiarDuracion,
  onCambiarDescanso,
  onDescansoInvalido,
  onCambiarNotas,
  onCambiarGuardarEnBiblioteca,
  onCambiarCategoria,
  onCambiarMedida,
}: RutinaEjercicioCardProps) {
  const idBase = `ejercicio-${item.id}`;
  const [descansoTexto, setDescansoTexto] = useState(() =>
    formatMinutos(item.descansoSegundos),
  );
  const [descansoError, setDescansoError] = useState<string | null>(null);

  function aplicarDescanso(texto: string) {
    setDescansoTexto(texto);
    const resultado = parseDescansoMinutos(texto);

    if (!resultado.ok) {
      setDescansoError(resultado.error);
      onDescansoInvalido(true);
      return;
    }

    setDescansoError(null);
    onDescansoInvalido(false);
    onCambiarDescanso(resultado.segundos);
  }

  function usarAtajo(segundos: number) {
    setDescansoTexto(formatMinutos(segundos));
    setDescansoError(null);
    onDescansoInvalido(false);
    onCambiarDescanso(segundos);
  }

  function normalizarDescanso() {
    if (descansoError !== null) {
      return;
    }

    const resultado = parseDescansoMinutos(descansoTexto);

    if (resultado.ok) {
      setDescansoTexto(formatMinutos(resultado.segundos));
    }
  }

  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-card border p-4',
        expandido ? 'border-2 border-foreground' : 'border-border',
      )}
    >
      <div className="flex items-start gap-2">
        <div className="flex flex-col gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Subir ${item.ejercicioNombre}`}
            disabled={index === 0}
            onClick={onSubir}
          >
            <ChevronUp className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Bajar ${item.ejercicioNombre}`}
            disabled={index === total - 1}
            onClick={onBajar}
          >
            <ChevronDown className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-subtitle">{item.ejercicioNombre}</p>
          <p className="text-caption text-muted-foreground">{resumenEjercicio(item)}</p>
          {item.ejercicioId === null ? (
            <Badge variant="muted" className="mt-2">
              Libre
            </Badge>
          ) : null}
        </div>

        <Button type="button" variant="outline" onClick={expandido ? onContraer : onExpandir}>
          {expandido ? 'Listo' : 'Editar'}
        </Button>
      </div>

      {expandido ? (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${idBase}-series`}>Series</Label>
              <Input
                id={`${idBase}-series`}
                type="number"
                min={1}
                inputMode="numeric"
                value={item.series}
                onChange={(event) => onCambiarSeries(Number(event.currentTarget.value))}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Métrica</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  className="flex-1"
                  variant={item.metrica === 'repeticiones' ? 'default' : 'outline'}
                  onClick={() => onCambiarMetrica('repeticiones')}
                >
                  Reps
                </Button>
                <Button
                  type="button"
                  className="flex-1"
                  variant={item.metrica === 'duracion' ? 'default' : 'outline'}
                  onClick={() => onCambiarMetrica('duracion')}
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
                    onCambiarRepeticiones(Number(event.currentTarget.value))
                  }
                />
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${idBase}-duracion`}>Duración (s)</Label>
                <Input
                  id={`${idBase}-duracion`}
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={item.duracionSegundos ?? 0}
                  onChange={(event) => onCambiarDuracion(Number(event.currentTarget.value))}
                />
              </div>
            )}

            <Campo
              id={`${idBase}-descanso`}
              label="Descanso (min)"
              error={descansoError ?? undefined}
              descripcionExtra={`${idBase}-descanso-ayuda`}
            >
              {(a11y) => (
                <div className="flex flex-col gap-2">
                  <Input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0"
                    value={descansoTexto}
                    onChange={(event) => aplicarDescanso(event.currentTarget.value)}
                    onBlur={normalizarDescanso}
                    {...a11y}
                  />
                  <p
                    id={`${idBase}-descanso-ayuda`}
                    className="text-caption text-muted-foreground"
                  >
                    Entre 0 y 15 minutos. Podés usar coma o punto.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ATAJOS_DESCANSO.map((atajo) => (
                      <Button
                        key={atajo.segundos}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => usarAtajo(atajo.segundos)}
                      >
                        {atajo.etiqueta}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </Campo>
          </div>

          {item.ejercicioId === null ? (
            <div className="flex flex-col gap-3 rounded-card border border-border p-3">
              <div className="flex items-center gap-3">
                <Switch
                  id={`${idBase}-guardar`}
                  checked={item.guardarEnBiblioteca ?? false}
                  onCheckedChange={onCambiarGuardarEnBiblioteca}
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
                        onCambiarCategoria(
                          event.currentTarget.value as CategoriaEjercicio,
                        )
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
                        onCambiarMedida(event.currentTarget.value as MedidaEjercicio)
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
                  {grupo.titulo}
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
              onChange={(event) => onCambiarNotas(event.currentTarget.value)}
            />
          </div>

          <div>
            <Button type="button" variant="outline" onClick={onQuitar}>
              <X className="size-4" aria-hidden="true" />
              Quitar
            </Button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

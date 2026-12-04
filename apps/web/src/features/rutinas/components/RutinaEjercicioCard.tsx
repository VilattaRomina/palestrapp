import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { EjercicioMedia } from '@/components/EjercicioMedia';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { BorradorItem } from '../lib/borrador';
import { resumenEjercicio } from '../lib/resumen';

interface RutinaEjercicioCardProps {
  item: BorradorItem;
  index: number;
  total: number;
  expandido: boolean;
  onExpandir: () => void;
  onContraer: () => void;
  onQuitar: () => void;
  onSubir: () => void;
  onBajar: () => void;
  onCambiarSeries: (value: number) => void;
  onCambiarMetrica: (metrica: 'repeticiones' | 'duracion') => void;
  onCambiarRepeticiones: (value: number) => void;
  onCambiarDuracion: (value: number) => void;
  onCambiarDescanso: (value: number | undefined) => void;
  onCambiarNotas: (value: string) => void;
}

export function RutinaEjercicioCard({
  item,
  index,
  total,
  expandido,
  onExpandir,
  onContraer,
  onQuitar,
  onSubir,
  onBajar,
  onCambiarSeries,
  onCambiarMetrica,
  onCambiarRepeticiones,
  onCambiarDuracion,
  onCambiarDescanso,
  onCambiarNotas,
}: RutinaEjercicioCardProps) {
  const idBase = `ejercicio-${item.id}`;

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

        {item.ejercicioImagenUrl ? (
          <EjercicioMedia
            src={item.ejercicioImagenUrl}
            alt=""
            className="size-20 shrink-0 rounded-card border border-border object-cover"
          />
        ) : null}

        <div className="min-w-0 flex-1">
          <p className="truncate text-subtitle">{item.ejercicioNombre}</p>
          <p className="text-caption text-muted-foreground">{resumenEjercicio(item)}</p>
          {!item.ejercicioActivo ? (
            <Badge variant="muted" className="mt-2">
              Archivado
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

            <div className="flex flex-col gap-2">
              <Label htmlFor={`${idBase}-descanso`}>Descanso (s)</Label>
              <Input
                id={`${idBase}-descanso`}
                type="number"
                min={0}
                inputMode="numeric"
                value={item.descansoSegundos ?? ''}
                onChange={(event) =>
                  onCambiarDescanso(
                    event.currentTarget.value === ''
                      ? undefined
                      : Number(event.currentTarget.value),
                  )
                }
              />
            </div>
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

          {!item.ejercicioActivo ? (
            <p className="text-caption text-muted-foreground">
              Este ejercicio ya no está en la biblioteca activa. Podés quitarlo o dejarlo en la
              rutina.
            </p>
          ) : null}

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

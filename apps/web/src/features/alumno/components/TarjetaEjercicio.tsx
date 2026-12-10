import { Card } from '@/components/ui/card';
import {
  formatDescanso,
  formatRepeticiones,
  formatSeries,
  formatTiempo,
} from '@/lib/descanso';
import type { RutinaEjercicio } from '@/services/types';

interface TarjetaEjercicioProps {
  ejercicio: RutinaEjercicio;
  mostrarNota?: boolean;
}

interface DatoProps {
  etiqueta: string;
  valor: string;
}

function Dato({ etiqueta, valor }: DatoProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-label text-muted-foreground">{etiqueta}</dt>
      <dd className="text-body break-words">{valor}</dd>
    </div>
  );
}

export function TarjetaEjercicio({
  ejercicio,
  mostrarNota = true,
}: TarjetaEjercicioProps) {
  const porTiempo = ejercicio.duracionSegundos !== undefined;
  const metrica = porTiempo
    ? formatTiempo(ejercicio.duracionSegundos ?? 0)
    : ejercicio.repeticiones !== undefined
      ? formatRepeticiones(ejercicio.repeticiones)
      : 'Sin métrica';

  return (
    <Card className="p-4">
      <div className="flex flex-col gap-3">
        <p className="text-subtitle break-words">{ejercicio.ejercicioNombre}</p>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Dato etiqueta="Series" valor={formatSeries(ejercicio.series)} />
          <Dato
            etiqueta={porTiempo ? 'Tiempo por serie' : 'Repeticiones'}
            valor={metrica}
          />
          <Dato
            etiqueta="Descanso entre series"
            valor={formatDescanso(ejercicio.descansoSegundos)}
          />
        </dl>

        {mostrarNota && ejercicio.notas ? (
          <p className="text-caption text-muted-foreground">{ejercicio.notas}</p>
        ) : null}
      </div>
    </Card>
  );
}

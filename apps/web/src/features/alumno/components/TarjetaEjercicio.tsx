import { Card } from '@/components/ui/card';
import { formatRepeticiones, formatSeries, textoConValor } from '@/lib/descanso';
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
  const duracion = textoConValor(ejercicio.duracion);
  const porTiempo = ejercicio.duracion !== undefined;
  const metrica =
    duracion !== undefined
      ? duracion
      : ejercicio.repeticiones !== undefined
        ? formatRepeticiones(ejercicio.repeticiones)
        : 'Sin métrica';
  const descanso = textoConValor(ejercicio.descanso) ?? 'Sin descanso indicado';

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
            valor={descanso}
          />
        </dl>

        {mostrarNota && ejercicio.notas ? (
          <p className="text-caption text-muted-foreground">{ejercicio.notas}</p>
        ) : null}
      </div>
    </Card>
  );
}

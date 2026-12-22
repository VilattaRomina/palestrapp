import { Button } from '@/components/ui/button';
import type { Medicion } from '@/services/types';
import {
  formatearFecha,
  formatearFechaHistorial,
  ordenarRecientesPrimero,
  valoresCargados,
} from '../lib/ficha';

interface HistorialMedicionesProps {
  mediciones: Medicion[];
  editable: boolean;
  onEditar: (medicion: Medicion) => void;
  onEliminar: (medicion: Medicion) => void;
}

export function HistorialMediciones({
  mediciones,
  editable,
  onEditar,
  onEliminar,
}: HistorialMedicionesProps) {
  const ordenadas = ordenarRecientesPrimero(mediciones);

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
      {ordenadas.map((medicion) => {
        const valores = valoresCargados(medicion);
        const fecha = formatearFecha(medicion.fecha);

        return (
          <li key={medicion.id} className="flex flex-col gap-3 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h4 className="text-label text-muted-foreground">
                {formatearFechaHistorial(medicion.fecha)}
              </h4>

              {editable ? (
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEditar(medicion)}
                    aria-label={`Editar registro del ${fecha}`}
                  >
                    Editar
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEliminar(medicion)}
                    aria-label={`Eliminar registro del ${fecha}`}
                  >
                    Eliminar
                  </Button>
                </div>
              ) : null}
            </div>

            {valores.length > 0 ? (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                {valores.map((valor) => (
                  <div key={valor.campo} className="flex flex-col gap-0.5">
                    <dt className="text-caption text-muted-foreground break-words">
                      {valor.etiqueta}
                    </dt>
                    <dd className="text-body font-medium break-words">
                      {valor.texto}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-body text-muted-foreground">
                Sin valores cargados.
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

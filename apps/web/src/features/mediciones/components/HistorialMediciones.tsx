import { Button } from '@/components/ui/button';
import type { Medicion, TipoMedicion } from '@/services/types';
import {
  agruparPorFecha,
  detallesMedicion,
  formatearFechaHistorial,
  formatearFuerzaRelativa,
  formatearValorMedicion,
  fuerzaRelativaDeMedicion,
} from '../lib/ficha';

interface HistorialMedicionesProps {
  mediciones: Medicion[];
  tipos: TipoMedicion[];
  editable: boolean;
  onEditar: (medicion: Medicion) => void;
  onEliminar: (medicion: Medicion) => void;
}

export function HistorialMediciones({
  mediciones,
  tipos,
  editable,
  onEditar,
  onEliminar,
}: HistorialMedicionesProps) {
  const tiposPorCodigo = new Map(tipos.map((tipo) => [tipo.codigo, tipo]));
  const grupos = agruparPorFecha(mediciones);

  return (
    <div className="flex flex-col gap-4">
      {grupos.map((grupo) => (
        <div key={grupo.fecha} className="flex flex-col gap-2">
          <h4 className="text-label text-muted-foreground">
            {formatearFechaHistorial(grupo.fecha)}
          </h4>

          <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
            {grupo.mediciones.map((medicion) => {
              const tipo = tiposPorCodigo.get(medicion.tipo);
              const nombreTipo = tipo?.nombre ?? medicion.tipo;
              const fuerzaRelativa = fuerzaRelativaDeMedicion(
                medicion,
                mediciones,
                tipo,
              );
              const detalles = detallesMedicion(medicion);

              return (
                <li key={medicion.id} className="flex flex-col gap-2 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="text-caption text-muted-foreground break-words">
                        {nombreTipo}
                      </span>
                      <span className="text-body font-medium break-words">
                        {formatearValorMedicion(medicion, tipo)}
                      </span>
                    </div>

                    {editable ? (
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onEditar(medicion)}
                          aria-label={`Editar medición de ${nombreTipo}`}
                        >
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onEliminar(medicion)}
                          aria-label={`Eliminar medición de ${nombreTipo}`}
                        >
                          Eliminar
                        </Button>
                      </div>
                    ) : null}
                  </div>

                  {fuerzaRelativa !== undefined ? (
                    <p className="text-caption text-muted-foreground">
                      Fuerza relativa:{' '}
                      <span className="text-label text-foreground">
                        {formatearFuerzaRelativa(fuerzaRelativa)}
                      </span>
                    </p>
                  ) : null}

                  {detalles.length > 0 ? (
                    <p className="text-caption text-muted-foreground break-words">
                      {detalles.join(' · ')}
                    </p>
                  ) : null}

                  {medicion.nota ? (
                    <p className="text-caption text-muted-foreground break-words">
                      {medicion.nota}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

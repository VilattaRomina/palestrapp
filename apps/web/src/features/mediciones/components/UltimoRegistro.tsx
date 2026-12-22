import { Card } from '@/components/ui/card';
import type { Medicion } from '@/services/types';
import { formatearFecha, valoresCargados } from '../lib/ficha';

interface UltimoRegistroProps {
  medicion: Medicion;
}

export function UltimoRegistro({ medicion }: UltimoRegistroProps) {
  const valores = valoresCargados(medicion);

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex flex-col gap-1">
        <p className="text-label text-muted-foreground">Último registro</p>
        <p className="text-subtitle">{formatearFecha(medicion.fecha)}</p>
      </div>

      {valores.length > 0 ? (
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {valores.map((valor) => (
            <div key={valor.campo} className="flex flex-col gap-1">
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
          Sin valores cargados en este registro.
        </p>
      )}
    </Card>
  );
}

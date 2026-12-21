import {
  formatearFecha,
  formatearFuerzaRelativa,
  formatearValorMedicion,
  type ResumenMedicionTipo,
} from '../lib/ficha';
import { Card } from '@/components/ui/card';

interface ResumenFichaProps {
  resumen: ResumenMedicionTipo[];
}

export function ResumenFicha({ resumen }: ResumenFichaProps) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {resumen.map(({ tipo, ultima, mejor, fuerzaRelativa }) => (
        <li key={tipo.codigo} className="h-full">
          <Card className="flex h-full flex-col gap-2 p-4">
            <p className="text-label text-muted-foreground break-words">{tipo.nombre}</p>

            <div className="flex flex-col gap-1">
              <p className="text-subtitle break-words">
                {formatearValorMedicion(ultima, tipo)}
              </p>
              <p className="text-caption text-muted-foreground">
                {formatearFecha(ultima.fecha)}
              </p>
            </div>

            {mejor && mejor.id !== ultima.id ? (
              <div className="flex flex-col gap-1 border-t border-border pt-2">
                <p className="text-caption text-muted-foreground">Mejor marca</p>
                <p className="text-body font-medium break-words">
                  {formatearValorMedicion(mejor, tipo)}
                </p>
                <p className="text-caption text-muted-foreground">
                  {formatearFecha(mejor.fecha)}
                </p>
              </div>
            ) : null}

            {fuerzaRelativa !== undefined ? (
              <div className="flex flex-col gap-1 border-t border-border pt-2">
                <p className="text-caption text-muted-foreground">Fuerza relativa</p>
                <p className="text-body font-medium">
                  {formatearFuerzaRelativa(fuerzaRelativa)}
                </p>
              </div>
            ) : null}
          </Card>
        </li>
      ))}
    </ul>
  );
}

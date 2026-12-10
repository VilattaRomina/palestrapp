import { Layer, Stage } from 'react-konva';
import type { TipoMarcador } from '@/services/types';
import { cn } from '@/lib/utils';
import type { ColoresMarcador } from '../lib/konvaTheme';
import { MarcadorShape } from './MarcadorShape';

const TAMANO = 44;
const RADIO_X = 10;
const RADIO_Y = 7;
const RADIO_SALIDA = 9;
const CENTRO_Y = 22;
const CENTRO_Y_FINAL = 34;

interface MarcadorPreviewProps {
  tipo: TipoMarcador;
  colores: ColoresMarcador;
  className?: string;
}

export function MarcadorPreview({ tipo, colores, className }: MarcadorPreviewProps) {
  const centroY = tipo === 'final' ? CENTRO_Y_FINAL : CENTRO_Y;
  const radioX = tipo === 'salida' ? RADIO_SALIDA : RADIO_X;
  const radioY = tipo === 'salida' ? RADIO_SALIDA : RADIO_Y;

  return (
    <div className={cn('shrink-0', className)} aria-hidden="true">
      <Stage width={TAMANO} height={TAMANO} listening={false}>
        <Layer>
          <MarcadorShape
            tipo={tipo}
            x={TAMANO / 2}
            y={centroY}
            rx={radioX}
            ry={radioY}
            colores={colores}
          />
        </Layer>
      </Stage>
    </div>
  );
}

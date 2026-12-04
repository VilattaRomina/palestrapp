import { Image as KonvaImage, Layer, Stage } from 'react-konva';
import { escalarParaContenedor } from '@/lib/images';
import { cn } from '@/lib/utils';
import type { TipoMarcador } from '@/services/types';
import { useAnchoElemento } from '../hooks/useAnchoElemento';
import { useEnPantalla } from '../hooks/useEnPantalla';
import { useImagen } from '../hooks/useImagen';
import { useColoresMarcador } from '../lib/konvaTheme';
import { MarcadorShape } from './MarcadorShape';

const ALTO_MAXIMO_POR_DEFECTO = 460;

export interface MarcadorVisible {
  tipo: TipoMarcador;
  x: number;
  y: number;
  rx: number;
  ry: number;
}

interface BoulderCanvasProps {
  imagenUrl: string;
  marcadores: readonly MarcadorVisible[];
  altoMaximo?: number;
  diferido?: boolean;
}

export function BoulderCanvas({
  imagenUrl,
  marcadores,
  altoMaximo = ALTO_MAXIMO_POR_DEFECTO,
  diferido = false,
}: BoulderCanvasProps) {
  const { ref, ancho } = useAnchoElemento<HTMLDivElement>();
  const enPantalla = useEnPantalla(ref, diferido);
  const imagen = useImagen(enPantalla ? imagenUrl : undefined);
  const colores = useColoresMarcador();

  const dimensiones =
    imagen && ancho > 0
      ? escalarParaContenedor(imagen.naturalWidth, imagen.naturalHeight, ancho, altoMaximo)
      : null;

  return (
    <div ref={ref} className="w-full">
      {imagen && dimensiones ? (
        <div className="overflow-hidden rounded-card border border-border bg-surface">
          <Stage width={dimensiones.width} height={dimensiones.height} listening={false}>
            <Layer>
              <KonvaImage
                image={imagen}
                width={dimensiones.width}
                height={dimensiones.height}
                listening={false}
              />
              {marcadores.map((marcador, indice) => (
                <MarcadorShape
                  key={indice}
                  tipo={marcador.tipo}
                  x={marcador.x * dimensiones.width}
                  y={marcador.y * dimensiones.height}
                  rx={marcador.rx * dimensiones.width}
                  ry={marcador.ry * dimensiones.height}
                  colores={colores}
                />
              ))}
            </Layer>
          </Stage>
        </div>
      ) : (
        <div
          className={cn(
            'flex items-center justify-center rounded-card border border-border bg-surface text-body text-muted-foreground',
            !diferido && 'min-h-48',
          )}
          style={diferido ? { height: altoMaximo } : undefined}
        >
          {!diferido || enPantalla ? 'Cargando imagen…' : null}
        </div>
      )}
    </div>
  );
}

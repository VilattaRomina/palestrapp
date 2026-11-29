import { Arrow, Ellipse, Group } from 'react-konva';
import type { Group as KonvaGroup } from 'konva/lib/Group';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { TipoMarcador } from '@/services/types';
import type { ColoresMarcador } from '../lib/konvaTheme';

const GROSOR = 2.5;
const GROSOR_HALO = 6;

interface MarcadorShapeProps {
  tipo: TipoMarcador;
  x: number;
  y: number;
  rx: number;
  ry: number;
  colores: ColoresMarcador;
  draggable?: boolean | undefined;
  seleccionado?: boolean | undefined;
  registrarNodo?: ((nodo: KonvaGroup | null) => void) | undefined;
  onSeleccionar?: (() => void) | undefined;
  onArrastrar?: ((x: number, y: number) => void) | undefined;
  onTransformar?: ((x: number, y: number, rx: number, ry: number) => void) | undefined;
}

interface HaloProps {
  rx: number;
  ry: number;
  color: string;
}

function Halo({ rx, ry, color }: HaloProps) {
  return (
    <Ellipse
      radiusX={rx}
      radiusY={ry}
      stroke={color}
      strokeWidth={GROSOR_HALO}
      strokeScaleEnabled={false}
      listening={false}
    />
  );
}

function FormaMarcador({
  tipo,
  rx,
  ry,
  colores,
}: {
  tipo: TipoMarcador;
  rx: number;
  ry: number;
  colores: ColoresMarcador;
}) {
  const comun = {
    radiusX: rx,
    radiusY: ry,
    stroke: colores.trazo,
    strokeWidth: GROSOR,
    strokeScaleEnabled: false,
  };

  return (
    <>
      <Halo rx={rx} ry={ry} color={colores.halo} />
      {tipo === 'salida' ? (
        <>
          <Ellipse {...comun} />
          <Ellipse {...comun} radiusX={rx * 0.55} radiusY={ry * 0.55} />
        </>
      ) : null}
      {tipo === 'mano' ? <Ellipse {...comun} fill={colores.trazo} opacity={0.35} /> : null}
      {tipo === 'pie' ? <Ellipse {...comun} dash={[8, 6]} /> : null}
      {tipo === 'final' ? (
        <>
          <Ellipse {...comun} />
          <Arrow
            points={[0, -ry - 6, 0, -ry - 24]}
            stroke={colores.trazo}
            fill={colores.trazo}
            strokeWidth={GROSOR}
            pointerLength={8}
            pointerWidth={9}
            strokeScaleEnabled={false}
          />
        </>
      ) : null}
    </>
  );
}

export function MarcadorShape({
  tipo,
  x,
  y,
  rx,
  ry,
  colores,
  draggable,
  seleccionado,
  registrarNodo,
  onSeleccionar,
  onArrastrar,
  onTransformar,
}: MarcadorShapeProps) {
  const eventos = {
    ...(onSeleccionar ? { onClick: onSeleccionar, onTap: onSeleccionar } : {}),
    ...(onArrastrar
      ? {
          onDragEnd: (event: KonvaEventObject<DragEvent>) => {
            onArrastrar(event.target.x(), event.target.y());
          },
        }
      : {}),
    ...(onTransformar
      ? {
          onTransformEnd: (event: KonvaEventObject<Event>) => {
            const nodo = event.target;
            const escalaX = nodo.scaleX();
            const escalaY = nodo.scaleY();

            nodo.scaleX(1);
            nodo.scaleY(1);

            onTransformar(nodo.x(), nodo.y(), rx * escalaX, ry * escalaY);
          },
        }
      : {}),
  };

  return (
    <Group
      x={x}
      y={y}
      draggable={draggable ?? false}
      ref={registrarNodo}
      {...eventos}
    >
      {seleccionado ? (
        <Ellipse
          radiusX={rx + 7}
          radiusY={ry + 7}
          stroke={colores.trazo}
          strokeWidth={1.5}
          dash={[4, 4]}
          opacity={0.7}
          strokeScaleEnabled={false}
          listening={false}
        />
      ) : null}
      <FormaMarcador tipo={tipo} rx={rx} ry={ry} colores={colores} />
    </Group>
  );
}

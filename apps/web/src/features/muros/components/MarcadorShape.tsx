import { Arrow, Ellipse, Group, Rect } from 'react-konva';
import type { Group as KonvaGroup } from 'konva/lib/Group';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { TipoMarcador } from '@/services/types';
import type { ColoresMarcador } from '../lib/konvaTheme';

const ZONA_TOQUE_MINIMA = 44;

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
  onArrastrarInicio?: (() => void) | undefined;
  onArrastrar?: ((x: number, y: number) => void) | undefined;
  onTransformar?: ((x: number, y: number, rx: number, ry: number) => void) | undefined;
}

interface HaloProps {
  rx: number;
  ry: number;
  colores: ColoresMarcador;
}

function Halo({ rx, ry, colores }: HaloProps) {
  return (
    <Ellipse
      radiusX={rx}
      radiusY={ry}
      stroke={colores.contorno}
      strokeWidth={colores.grosorHalo}
      strokeScaleEnabled={false}
      opacity={colores.opacidadHalo}
      listening={false}
    />
  );
}

function Relleno({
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
  return (
    <Ellipse
      radiusX={rx}
      radiusY={ry}
      fill={colores.tipos[tipo]}
      opacity={colores.opacidadRelleno}
      strokeEnabled={false}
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
  const color = colores.tipos[tipo];
  const trazo = {
    stroke: color,
    strokeWidth: colores.grosorTrazo,
    strokeScaleEnabled: false,
    listening: false,
  };

  if (tipo === 'salida') {
    const cuadrado = {
      x: -rx,
      y: -ry,
      width: rx * 2,
      height: ry * 2,
      strokeScaleEnabled: false,
      listening: false,
    };

    return (
      <>
        <Rect
          {...cuadrado}
          stroke={colores.contorno}
          strokeWidth={colores.grosorHalo}
          opacity={colores.opacidadHalo}
          fillEnabled={false}
        />
        <Rect
          {...cuadrado}
          fill={color}
          opacity={colores.opacidadRelleno}
          strokeEnabled={false}
        />
        <Rect
          {...cuadrado}
          stroke={color}
          strokeWidth={colores.grosorTrazo}
          fillEnabled={false}
        />
      </>
    );
  }

  return (
    <>
      <Halo rx={rx} ry={ry} colores={colores} />
      <Relleno tipo={tipo} rx={rx} ry={ry} colores={colores} />

      {tipo === 'mano' ? (
        <Ellipse {...trazo} radiusX={rx} radiusY={ry} fillEnabled={false} />
      ) : null}

      {tipo === 'pie' ? (
        <Ellipse {...trazo} radiusX={rx} radiusY={ry} dash={[8, 6]} fillEnabled={false} />
      ) : null}

      {tipo === 'final' ? (
        <>
          <Ellipse {...trazo} radiusX={rx} radiusY={ry} fillEnabled={false} />
          <Arrow
            points={[0, -ry - 6, 0, -ry - 24]}
            stroke={colores.contorno}
            fill={colores.contorno}
            strokeWidth={colores.grosorHalo}
            opacity={colores.opacidadHalo}
            pointerLength={10}
            pointerWidth={11}
            strokeScaleEnabled={false}
            listening={false}
          />
          <Arrow
            points={[0, -ry - 6, 0, -ry - 24]}
            stroke={color}
            fill={color}
            strokeWidth={colores.grosorTrazo}
            pointerLength={8}
            pointerWidth={9}
            strokeScaleEnabled={false}
            listening={false}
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
  onArrastrarInicio,
  onArrastrar,
  onTransformar,
}: MarcadorShapeProps) {
  const anchoToque = Math.max(rx * 2, ZONA_TOQUE_MINIMA);
  const altoToque = Math.max(ry * 2, ZONA_TOQUE_MINIMA);

  const eventos = {
    ...(onSeleccionar ? { onClick: onSeleccionar, onTap: onSeleccionar } : {}),
    ...(onArrastrarInicio ? { onDragStart: onArrastrarInicio } : {}),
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
      <Rect
        x={-anchoToque / 2}
        y={-altoToque / 2}
        width={anchoToque}
        height={altoToque}
        fill="transparent"
      />
      {seleccionado ? (
        <Ellipse
          radiusX={rx + 7}
          radiusY={ry + 7}
          stroke={colores.contorno}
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

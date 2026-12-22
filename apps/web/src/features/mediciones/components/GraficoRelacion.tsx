import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Medicion } from '@/services/types';
import {
  construirSeriesGrafico,
  formatearDecimal,
  formatearFecha,
  formatearFechaCorta,
  type PuntoGrafico,
  type SerieGrafico,
  type SerieGraficoId,
} from '../lib/ficha';

interface GraficoRelacionProps {
  mediciones: Medicion[];
}

const ANCHO = 320;
const ALTO = 190;
const MARGEN_IZQUIERDA = 56;
const MARGEN_DERECHA = 16;
const AREA_SUP = 24;
const AREA_INF = 140;
const AREA_ANCHO = ANCHO - MARGEN_IZQUIERDA - MARGEN_DERECHA;
const AREA_ALTO = AREA_INF - AREA_SUP;

interface PuntoSeleccionado {
  serie: SerieGrafico;
  punto: PuntoGrafico;
}

function fechaTimestamp(iso: string): number {
  const [anio, mes, dia] = iso.split('-').map(Number);

  if (!anio || !mes || !dia) {
    return 0;
  }

  return Date.UTC(anio, mes - 1, dia);
}

function posicionX(timestamp: number, minimo: number, maximo: number): number {
  if (maximo === minimo) {
    return MARGEN_IZQUIERDA + AREA_ANCHO / 2;
  }

  return MARGEN_IZQUIERDA + ((timestamp - minimo) / (maximo - minimo)) * AREA_ANCHO;
}

function posicionY(valor: number, minimo: number, maximo: number): number {
  if (maximo === minimo) {
    return AREA_SUP + AREA_ALTO / 2;
  }

  return AREA_INF - ((valor - minimo) / (maximo - minimo)) * AREA_ALTO;
}

function claseTrazo(id: SerieGraficoId): string {
  return id === 'derecha' ? 'stroke-grafico-derecha' : 'stroke-grafico-izquierda';
}

function claseRelleno(id: SerieGraficoId): string {
  return id === 'derecha' ? 'fill-grafico-derecha' : 'fill-grafico-izquierda';
}

function Marcador({
  id,
  x,
  y,
  seleccionado,
}: {
  id: SerieGraficoId;
  x: number;
  y: number;
  seleccionado: boolean;
}) {
  if (id === 'derecha') {
    return (
      <circle
        cx={x}
        cy={y}
        r={seleccionado ? 5 : 4}
        strokeWidth={2}
        className={cn(claseRelleno(id), 'stroke-background')}
      />
    );
  }

  const lado = seleccionado ? 10 : 8;

  return (
    <rect
      x={x - lado / 2}
      y={y - lado / 2}
      width={lado}
      height={lado}
      strokeWidth={2}
      className={cn(claseRelleno(id), 'stroke-background')}
    />
  );
}

export function GraficoRelacion({ mediciones }: GraficoRelacionProps) {
  const [seleccionado, setSeleccionado] = useState<PuntoSeleccionado | null>(
    null,
  );

  if (mediciones.length < 2) {
    return (
      <Card className="p-4">
        <p className="text-body text-muted-foreground">
          Necesitás al menos dos registros para ver la evolución.
        </p>
      </Card>
    );
  }

  const series = construirSeriesGrafico(mediciones);
  const puntos = series.flatMap((serie) =>
    serie.puntos.map((punto) => ({
      serie,
      punto,
      timestamp: fechaTimestamp(punto.fecha),
    })),
  );

  if (puntos.length === 0) {
    return (
      <Card className="p-4">
        <p className="text-body text-muted-foreground">
          Todavía no hay relaciones fuerza-peso cargadas.
        </p>
      </Card>
    );
  }

  const timestamps = puntos.map((item) => item.timestamp);
  const valores = puntos.map((item) => item.punto.valor);
  const minTimestamp = Math.min(...timestamps);
  const maxTimestamp = Math.max(...timestamps);
  const minValor = Math.min(...valores);
  const maxValor = Math.max(...valores);
  const puntosOrdenados = [...puntos].sort(
    (a, b) => a.timestamp - b.timestamp,
  );
  const primero = puntosOrdenados[0];
  const ultimo = puntosOrdenados[puntosOrdenados.length - 1];

  const coordenadas = series.map((serie) => ({
    serie,
    puntos: serie.puntos.map((punto) => ({
      punto,
      x: posicionX(fechaTimestamp(punto.fecha), minTimestamp, maxTimestamp),
      y: posicionY(punto.valor, minValor, maxValor),
    })),
  }));

  const etiqueta =
    puntos.length === 1
      ? `Relación fuerza-peso: un registro`
      : `Relación fuerza-peso por mano: ${puntos.length} registros; ${formatearDecimal(minValor)} % a ${formatearDecimal(maxValor)} %`;

  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-wrap gap-x-4 gap-y-2"
        role="group"
        aria-label="Leyenda del gráfico"
      >
        {series.map((serie) => (
          <div key={serie.id} className="flex items-center gap-2">
            <svg
              width="36"
              height="14"
              viewBox="0 0 36 14"
              aria-hidden="true"
              className="shrink-0"
            >
              <line
                x1={1}
                y1={7}
                x2={35}
                y2={7}
                strokeWidth={2}
                strokeDasharray={serie.id === 'izquierda' ? '6 4' : undefined}
                className={claseTrazo(serie.id)}
              />
              <Marcador
                id={serie.id}
                x={18}
                y={7}
                seleccionado={false}
              />
            </svg>
            <span className="text-label text-foreground">{serie.nombre}</span>
          </div>
        ))}
      </div>

      <Card className="p-4">
        <figure className="flex flex-col gap-2">
          <figcaption className="text-label text-foreground break-words">
            Relación fuerza-peso por mano (%)
          </figcaption>

          <svg
            viewBox={`0 0 ${ANCHO} ${ALTO}`}
            className="h-auto w-full"
            role="img"
            aria-label={etiqueta}
          >
            <line
              x1={MARGEN_IZQUIERDA}
              x2={ANCHO - MARGEN_DERECHA}
              y1={AREA_SUP}
              y2={AREA_SUP}
              className="stroke-border"
              strokeWidth={1}
            />
            <line
              x1={MARGEN_IZQUIERDA}
              x2={ANCHO - MARGEN_DERECHA}
              y1={(AREA_SUP + AREA_INF) / 2}
              y2={(AREA_SUP + AREA_INF) / 2}
              className="stroke-border"
              strokeWidth={1}
            />
            <line
              x1={MARGEN_IZQUIERDA}
              x2={ANCHO - MARGEN_DERECHA}
              y1={AREA_INF}
              y2={AREA_INF}
              className="stroke-border"
              strokeWidth={1}
            />
            <line
              x1={MARGEN_IZQUIERDA}
              x2={MARGEN_IZQUIERDA}
              y1={AREA_SUP}
              y2={AREA_INF}
              className="stroke-border"
              strokeWidth={1}
            />

            {minValor === maxValor ? (
              <text
                x={4}
                y={(AREA_SUP + AREA_INF) / 2 + 4}
                className="fill-muted-foreground text-caption"
              >
                {formatearDecimal(minValor)} %
              </text>
            ) : (
              <>
                <text
                  x={4}
                  y={AREA_SUP + 4}
                  className="fill-muted-foreground text-caption"
                >
                  {formatearDecimal(maxValor)} %
                </text>
                <text
                  x={4}
                  y={AREA_INF + 4}
                  className="fill-muted-foreground text-caption"
                >
                  {formatearDecimal(minValor)} %
                </text>
              </>
            )}

            {coordenadas.map(({ serie, puntos: puntosSerie }) =>
              puntosSerie.length > 1 ? (
                <polyline
                  key={serie.id}
                  points={puntosSerie
                    .map((item) => `${item.x},${item.y}`)
                    .join(' ')}
                  fill="none"
                  strokeWidth={2}
                  strokeDasharray={
                    serie.id === 'izquierda' ? '6 4' : undefined
                  }
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className={claseTrazo(serie.id)}
                />
              ) : null,
            )}

            {coordenadas.map(({ serie, puntos: puntosSerie }) =>
              puntosSerie.map(({ punto, x, y }) => {
                const activo =
                  seleccionado?.serie.id === serie.id &&
                  seleccionado.punto.medicion.id === punto.medicion.id;

                return (
                  <g
                    key={`${serie.id}-${punto.medicion.id}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${serie.nombre}, ${formatearFecha(punto.fecha)}: ${formatearDecimal(punto.valor)} %`}
                    aria-pressed={activo}
                    className="cursor-pointer focus-visible:outline-none"
                    onClick={() =>
                      setSeleccionado({ serie, punto })
                    }
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSeleccionado({ serie, punto });
                      }
                    }}
                  >
                    <circle cx={x} cy={y} r={16} fill="transparent" />
                    <Marcador
                      id={serie.id}
                      x={x}
                      y={y}
                      seleccionado={activo}
                    />
                  </g>
                );
              }),
            )}

            {minTimestamp === maxTimestamp && primero ? (
              <text
                x={MARGEN_IZQUIERDA + AREA_ANCHO / 2}
                y={ALTO - 6}
                textAnchor="middle"
                className="fill-muted-foreground text-caption"
              >
                {formatearFechaCorta(primero.punto.fecha)}
              </text>
            ) : (
              primero &&
              ultimo && (
                <>
                  <text
                    x={MARGEN_IZQUIERDA}
                    y={ALTO - 6}
                    textAnchor="start"
                    className="fill-muted-foreground text-caption"
                  >
                    {formatearFechaCorta(primero.punto.fecha)}
                  </text>
                  <text
                    x={ANCHO - MARGEN_DERECHA}
                    y={ALTO - 6}
                    textAnchor="end"
                    className="fill-muted-foreground text-caption"
                  >
                    {formatearFechaCorta(ultimo.punto.fecha)}
                  </text>
                </>
              )
            )}
          </svg>

          {seleccionado ? (
            <p
              className="text-body text-foreground break-words"
              aria-live="polite"
            >
              <span className="text-label text-muted-foreground">
                {seleccionado.serie.nombre}
              </span>{' '}
              · {formatearFecha(seleccionado.punto.fecha)}:{' '}
              <span className="font-medium">
                {formatearDecimal(seleccionado.punto.valor)} %
              </span>
            </p>
          ) : (
            <p className="text-caption text-muted-foreground">
              Tocá un punto para ver la fecha y el valor.
            </p>
          )}
        </figure>
      </Card>
    </div>
  );
}

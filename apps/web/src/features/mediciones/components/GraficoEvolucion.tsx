import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  formatearFecha,
  formatearFechaCorta,
  formatearNumero,
  type SerieTipo,
} from '../lib/ficha';

interface GraficoEvolucionProps {
  series: SerieTipo[];
}

const ANCHO = 320;
const ALTO = 160;
const MARGEN_IZQUIERDA = 48;
const MARGEN_DERECHA = 16;
const AREA_SUP = 24;
const AREA_INF = 124;
const CENTRO_Y = (AREA_SUP + AREA_INF) / 2;
const AREA_ANCHO = ANCHO - MARGEN_IZQUIERDA - MARGEN_DERECHA;

function posicionX(indice: number, cantidad: number): number {
  if (cantidad === 1) {
    return MARGEN_IZQUIERDA + AREA_ANCHO / 2;
  }

  return MARGEN_IZQUIERDA + (indice / (cantidad - 1)) * AREA_ANCHO;
}

function posicionY(valor: number, minimo: number, maximo: number): number {
  if (minimo === maximo) {
    return CENTRO_Y;
  }

  return AREA_INF - ((valor - minimo) / (maximo - minimo)) * (AREA_INF - AREA_SUP);
}

export function GraficoEvolucion({ series }: GraficoEvolucionProps) {
  const [seleccionado, setSeleccionado] = useState<string | undefined>(undefined);
  const serieActiva = series.find((serie) => serie.tipo.codigo === seleccionado) ?? series[0];

  if (!serieActiva) {
    return null;
  }

  const { tipo, puntos } = serieActiva;
  const valores = puntos.map((punto) => punto.valor);
  const minimo = Math.min(...valores);
  const maximo = Math.max(...valores);
  const coordenadas = puntos.map((punto, indice) => ({
    ...punto,
    x: posicionX(indice, puntos.length),
    y: posicionY(punto.valor, minimo, maximo),
  }));
  const primero = puntos[0];
  const ultimo = puntos[puntos.length - 1];
  const indiceMinimo = valores.indexOf(minimo);
  const indiceMaximo = valores.indexOf(maximo);
  const etiquetaMinimo =
    tipo.formato === 'grado'
      ? (puntos[indiceMinimo]?.etiqueta ?? '')
      : formatearNumero(minimo);
  const etiquetaMaximo =
    tipo.formato === 'grado'
      ? (puntos[indiceMaximo]?.etiqueta ?? '')
      : formatearNumero(maximo);
  const etiqueta =
    primero && ultimo
      ? `${tipo.nombre}: ${puntos.length} ${
          puntos.length === 1 ? 'medición' : 'mediciones'
        }, desde ${primero.etiqueta} el ${formatearFecha(primero.medicion.fecha)} hasta ${
          ultimo.etiqueta
        } el ${formatearFecha(ultimo.medicion.fecha)}`
      : `Evolución de ${tipo.nombre}`;
  const etiquetaEjeMaximo = etiquetaMaximo;
  const etiquetaEjeMinimo = etiquetaMinimo;

  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Elegí una medición para ver su evolución"
      >
        {series.map((serie) => {
          const activo = serie.tipo.codigo === serieActiva.tipo.codigo;

          return (
            <button
              key={serie.tipo.codigo}
              type="button"
              aria-pressed={activo}
              onClick={() => setSeleccionado(serie.tipo.codigo)}
              className={cn(
                'min-h-touch rounded-chip border px-3 text-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                activo
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-surface text-foreground hover:bg-background',
              )}
            >
              {serie.tipo.nombre}
            </button>
          );
        })}
      </div>

      <Card className="p-4">
        <figure className="flex flex-col gap-2">
          <figcaption className="text-label text-foreground break-words">
            {tipo.nombre}
            {tipo.unidad ? ` (${tipo.unidad})` : ''}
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
              y1={CENTRO_Y}
              y2={CENTRO_Y}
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

            {minimo === maximo ? (
              <text
                x={4}
                y={CENTRO_Y + 4}
                className="fill-muted-foreground text-caption"
              >
                {etiquetaEjeMinimo}
              </text>
            ) : (
              <>
                <text
                  x={4}
                  y={AREA_SUP + 4}
                  className="fill-muted-foreground text-caption"
                >
                  {etiquetaEjeMaximo}
                </text>
                <text
                  x={4}
                  y={AREA_INF + 4}
                  className="fill-muted-foreground text-caption"
                >
                  {etiquetaEjeMinimo}
                </text>
              </>
            )}

            {coordenadas.length > 1 ? (
              <polyline
                points={coordenadas.map((punto) => `${punto.x},${punto.y}`).join(' ')}
                fill="none"
                className="stroke-foreground"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null}

            {coordenadas.map((punto) => (
              <circle
                key={punto.medicion.id}
                cx={punto.x}
                cy={punto.y}
                r={4}
                className="fill-foreground stroke-background"
                strokeWidth={2}
              />
            ))}

            {primero && ultimo ? (
              coordenadas.length === 1 ? (
                <text
                  x={posicionX(0, 1)}
                  y={ALTO - 6}
                  textAnchor="middle"
                  className="fill-muted-foreground text-caption"
                >
                  {formatearFechaCorta(primero.medicion.fecha)}
                </text>
              ) : (
                <>
                  <text
                    x={MARGEN_IZQUIERDA}
                    y={ALTO - 6}
                    textAnchor="start"
                    className="fill-muted-foreground text-caption"
                  >
                    {formatearFechaCorta(primero.medicion.fecha)}
                  </text>
                  <text
                    x={ANCHO - MARGEN_DERECHA}
                    y={ALTO - 6}
                    textAnchor="end"
                    className="fill-muted-foreground text-caption"
                  >
                    {formatearFechaCorta(ultimo.medicion.fecha)}
                  </text>
                </>
              )
            ) : null}
          </svg>
        </figure>
      </Card>
    </div>
  );
}

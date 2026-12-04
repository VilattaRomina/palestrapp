import { cn } from '@/lib/utils';
import type { TipoMarcador } from '@/services/types';
import { TIPOS_MARCADOR } from '../lib/marcadores';

const COLOR: Record<TipoMarcador, string> = {
  salida: 'var(--marcador-salida)',
  mano: 'var(--marcador-mano)',
  pie: 'var(--marcador-pie)',
  final: 'var(--marcador-final)',
};

const CONTORNO = 'var(--marcador-contorno)';

interface FormaProps {
  tipo: TipoMarcador;
  contorno: boolean;
}

function Forma({ tipo, contorno }: FormaProps) {
  const color = contorno ? CONTORNO : COLOR[tipo];
  const grosor = contorno ? 6 : 2.5;
  const dash = tipo === 'pie' && !contorno ? '5 4' : undefined;

  return (
    <g
      fill="none"
      stroke={color}
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tipo === 'salida' ? (
        <>
          <ellipse cx={20} cy={20} rx={12} ry={9} />
          <ellipse cx={20} cy={20} rx={6.6} ry={5} />
        </>
      ) : null}
      {tipo === 'mano' ? (
        <ellipse
          cx={20}
          cy={20}
          rx={12}
          ry={9}
          fill={contorno ? 'none' : COLOR[tipo]}
          stroke={color}
          style={
            contorno ? undefined : { fillOpacity: 'var(--marcador-mano-fill-opacity)' }
          }
        />
      ) : null}
      {tipo === 'pie' ? <ellipse cx={20} cy={20} rx={12} ry={9} strokeDasharray={dash} /> : null}
      {tipo === 'final' ? (
        <>
          <ellipse cx={20} cy={24} rx={11} ry={8} />
          <path d="M20 6 L15 11 M20 6 L25 11 M20 6 V13" />
        </>
      ) : null}
    </g>
  );
}

interface LeyendaMarcadoresProps {
  className?: string;
}

export function LeyendaMarcadores({ className }: LeyendaMarcadoresProps) {
  return (
    <ul
      className={cn('flex flex-wrap gap-x-4 gap-y-2', className)}
      aria-label="Leyenda de tipos de marcador"
    >
      {TIPOS_MARCADOR.map(({ tipo, etiqueta }) => (
        <li key={tipo} className="flex items-center gap-1.5 text-caption text-muted-foreground">
          <svg viewBox="0 0 40 40" className="size-6" aria-hidden="true">
            <Forma tipo={tipo} contorno />
            <Forma tipo={tipo} contorno={false} />
          </svg>
          <span>{etiqueta}</span>
        </li>
      ))}
    </ul>
  );
}

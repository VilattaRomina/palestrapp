import type { EstadoBoulder } from '../lib/boulders';
import { BotonFiltro } from './FiltroGrado';

const ESTADOS: { valor: EstadoBoulder; etiqueta: string }[] = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'visible', etiqueta: 'Visibles' },
  { valor: 'oculto', etiqueta: 'Ocultos' },
  { valor: 'vencido', etiqueta: 'Vencidos' },
];

interface FiltroEstadoProps {
  seleccionado: EstadoBoulder;
  onChange: (estado: EstadoBoulder) => void;
}

export function FiltroEstado({ seleccionado, onChange }: FiltroEstadoProps) {
  return (
    <div role="group" aria-label="Filtrar por estado" className="flex gap-2 overflow-x-auto pb-1">
      {ESTADOS.map(({ valor, etiqueta }) => (
        <BotonFiltro
          key={valor}
          activo={seleccionado === valor}
          onClick={() => onChange(valor)}
        >
          {etiqueta}
        </BotonFiltro>
      ))}
    </div>
  );
}

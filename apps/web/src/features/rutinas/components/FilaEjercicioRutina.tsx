import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { MenuAcciones } from '@/components/MenuAcciones';
import { Badge } from '@/components/ui/badge';
import type { BorradorEjercicio } from '../lib/borrador';
import { resumenEjercicio } from '../lib/resumen';

interface FilaEjercicioRutinaProps {
  item: BorradorEjercicio;
  index: number;
  total: number;
  onEditar: () => void;
  onSubir: () => void;
  onBajar: () => void;
  onQuitar: () => void;
}

export function FilaEjercicioRutina({
  item,
  index,
  total,
  onEditar,
  onSubir,
  onBajar,
  onQuitar,
}: FilaEjercicioRutinaProps) {
  const resumen = resumenEjercicio(item);

  return (
    <li className="flex items-center gap-1 p-1">
      <button
        type="button"
        aria-label={`Editar ${item.ejercicioNombre}: ${resumen}`}
        className="flex min-h-touch min-w-0 flex-1 flex-col items-start gap-0.5 rounded-field px-3 py-2 text-left transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset"
        onClick={onEditar}
      >
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-body font-medium break-words">{item.ejercicioNombre}</span>
          {item.ejercicioId === null ? <Badge variant="muted">Libre</Badge> : null}
        </span>
        <span className="text-caption break-words text-muted-foreground">{resumen}</span>
      </button>

      <MenuAcciones
        etiqueta={`Acciones de ${item.ejercicioNombre}`}
        opciones={[
          { etiqueta: 'Editar', icono: Pencil, onClick: onEditar },
          { etiqueta: 'Subir', icono: ArrowUp, onClick: onSubir, disabled: index === 0 },
          { etiqueta: 'Bajar', icono: ArrowDown, onClick: onBajar, disabled: index === total - 1 },
          { etiqueta: 'Quitar', icono: Trash2, onClick: onQuitar },
        ]}
      />
    </li>
  );
}

import { Button } from '@/components/ui/button';
import type { TipoMarcador } from '@/services/types';
import { TIPOS_MARCADOR } from '../lib/marcadores';

interface SelectorTipoMarcadorProps {
  valor: TipoMarcador;
  onCambiar: (tipo: TipoMarcador) => void;
}

export function SelectorTipoMarcador({ valor, onCambiar }: SelectorTipoMarcadorProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Tipo de marcador">
      {TIPOS_MARCADOR.map(({ tipo, etiqueta }) => (
        <Button
          key={tipo}
          type="button"
          variant={valor === tipo ? 'default' : 'outline'}
          aria-pressed={valor === tipo}
          onClick={() => onCambiar(tipo)}
        >
          {etiqueta}
        </Button>
      ))}
    </div>
  );
}

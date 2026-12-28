import { Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { TipoMarcador } from '@/services/types';
import { useColoresMarcador } from '../lib/konvaTheme';
import { TIPOS_MARCADOR } from '../lib/marcadores';
import { MarcadorPreview } from './MarcadorPreview';

interface PanelTipoMarcadorProps {
  tipoActivo: TipoMarcador | null;
  esBorrador: boolean;
  puedeEliminar: boolean;
  secuencia: number | undefined;
  onElegir: (tipo: TipoMarcador) => void;
  onCambiarSecuencia: (secuencia: number | undefined) => void;
  onEliminar: () => void;
  onCerrar: () => void;
}

export function PanelTipoMarcador({
  tipoActivo,
  esBorrador,
  puedeEliminar,
  secuencia,
  onElegir,
  onCambiarSecuencia,
  onEliminar,
  onCerrar,
}: PanelTipoMarcadorProps) {
  const colores = useColoresMarcador();
  const [secuenciaTexto, setSecuenciaTexto] = useState(
    secuencia === undefined ? '' : String(secuencia),
  );
  const mostrarSecuencia = esBorrador || tipoActivo === 'mano';

  function cambiarSecuencia(texto: string) {
    setSecuenciaTexto(texto);

    if (texto.length === 0) {
      onCambiarSecuencia(undefined);
      return;
    }

    const numero = Number(texto);

    if (Number.isInteger(numero) && numero > 0 && numero <= 32767) {
      onCambiarSecuencia(numero);
    }
  }

  return (
    <section
      role="dialog"
      aria-labelledby="panel-tipo-marcador-titulo"
      className="absolute left-[calc(0.75rem+env(safe-area-inset-left))] right-[calc(0.75rem+env(safe-area-inset-right))] bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-card border border-border bg-background p-4"
    >
      <div className="mx-auto flex max-w-md flex-col gap-3">
        <div className="mx-auto h-1 w-10 rounded-full bg-border" aria-hidden="true" />
        <div className="flex items-center justify-between gap-2">
          <h2 id="panel-tipo-marcador-titulo" className="text-subtitle">
            {esBorrador ? 'Elegí el tipo de toma' : 'Editar marcador'}
          </h2>
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Cerrar panel de tipo"
            onClick={onCerrar}
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>

        {mostrarSecuencia ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="secuencia-marcador">Número de secuencia</Label>
            <Input
              id="secuencia-marcador"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              placeholder="Opcional"
              value={secuenciaTexto}
              onChange={(event) => cambiarSecuencia(event.currentTarget.value)}
              onBlur={() =>
                setSecuenciaTexto(secuencia === undefined ? '' : String(secuencia))
              }
            />
            <p className="text-caption text-muted-foreground">
              Opcional. Se muestra sobre la toma de Mano.
            </p>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          {TIPOS_MARCADOR.map(({ tipo, etiqueta }) => (
            <Button
              key={tipo}
              type="button"
              variant={tipoActivo === tipo ? 'default' : 'outline'}
              aria-pressed={tipoActivo === tipo}
              onClick={() => onElegir(tipo)}
              className="justify-start"
            >
              <MarcadorPreview tipo={tipo} colores={colores} className="-my-2" />
              <span>{etiqueta}</span>
            </Button>
          ))}
        </div>

        {!esBorrador ? (
          <Button
            type="button"
            variant="outline"
            onClick={onEliminar}
            disabled={!puedeEliminar}
            className="w-full text-destructive"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Eliminar marcador
          </Button>
        ) : null}
      </div>
    </section>
  );
}

import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ZOOM_MAX, ZOOM_MIN } from '../lib/zoom';

interface ControlesZoomProps {
  escala: number;
  puedeRestablecer: boolean;
  onAlejar: () => void;
  onAcercar: () => void;
  onRestablecer: () => void;
}

export function ControlesZoom({
  escala,
  puedeRestablecer,
  onAlejar,
  onAcercar,
  onRestablecer,
}: ControlesZoomProps) {
  return (
    <div
      className="absolute right-[calc(0.5rem+env(safe-area-inset-right))] top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-0.5 rounded-card border border-border/20 bg-background/10 p-0.5 backdrop-blur-sm"
      role="group"
      aria-label="Controles de zoom"
    >
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label="Alejar"
        onClick={onAlejar}
        disabled={escala <= ZOOM_MIN}
        className="h-touch w-touch border-transparent bg-transparent hover:bg-background/30 disabled:opacity-30"
      >
        <ZoomOut className="size-4" aria-hidden="true" />
      </Button>
      <span
        className="text-center text-caption tabular-nums text-muted-foreground"
        aria-live="polite"
      >
        {Math.round(escala * 100)}%
      </span>
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label="Acercar"
        onClick={onAcercar}
        disabled={escala >= ZOOM_MAX}
        className="h-touch w-touch border-transparent bg-transparent hover:bg-background/30 disabled:opacity-30"
      >
        <ZoomIn className="size-4" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label="Restablecer zoom"
        onClick={onRestablecer}
        disabled={!puedeRestablecer}
        className="h-touch w-touch border-transparent bg-transparent hover:bg-background/30 disabled:opacity-30"
      >
        <RotateCcw className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

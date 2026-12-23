import { X } from 'lucide-react';
import type { Grado } from '@pale/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { MuroFotoGaleria } from '@/services/types';
import { GradoSelect } from './GradoSelect';

interface PanelDetallesBoulderProps {
  foto: MuroFotoGaleria;
  nombre: string;
  grado: Grado;
  fechaVencimiento: string;
  onNombre: (nombre: string) => void;
  onGrado: (grado: Grado) => void;
  onFechaVencimiento: (fecha: string) => void;
  onCambiarFoto: () => void;
  onCerrar: () => void;
}

export function PanelDetallesBoulder({
  foto,
  nombre,
  grado,
  fechaVencimiento,
  onNombre,
  onGrado,
  onFechaVencimiento,
  onCambiarFoto,
  onCerrar,
}: PanelDetallesBoulderProps) {
  return (
    <section
      role="dialog"
      aria-labelledby="panel-detalles-boulder-titulo"
      className="absolute left-[calc(0.75rem+env(safe-area-inset-left))] right-[calc(0.75rem+env(safe-area-inset-right))] bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 mx-auto max-h-[calc(100dvh-1.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] max-w-md overflow-y-auto overscroll-contain rounded-card border border-border bg-background p-4"
    >
      <div className="mx-auto flex max-w-md flex-col gap-4">
        <div className="mx-auto h-1 w-10 rounded-full bg-border" aria-hidden="true" />
        <div className="flex items-center justify-between gap-2">
          <h2 id="panel-detalles-boulder-titulo" className="text-subtitle">
            Detalles del boulder
          </h2>
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Cerrar detalles"
            onClick={onCerrar}
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>

        <div className="flex items-center gap-3 rounded-card border border-border p-2">
          <img
            src={foto.thumbUrl}
            alt={`Foto ${foto.orden + 1} de ${foto.muroNombre}`}
            className="size-16 shrink-0 rounded-field object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body font-medium">{foto.muroNombre}</p>
            <p className="text-caption text-muted-foreground">Foto {foto.orden + 1}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onCambiarFoto}>
            Cambiar foto
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="boulder-nombre">Nombre</Label>
            <span className="text-caption text-muted-foreground">{nombre.length}/80</span>
          </div>
          <Input
            id="boulder-nombre"
            value={nombre}
            maxLength={80}
            onChange={(event) => onNombre(event.target.value)}
            placeholder="El del diedro"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="boulder-grado">Grado</Label>
          <GradoSelect id="boulder-grado" value={grado} onChange={onGrado} />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="boulder-vencimiento">Vencimiento (opcional)</Label>
          <Input
            id="boulder-vencimiento"
            type="date"
            value={fechaVencimiento}
            onChange={(event) => onFechaVencimiento(event.target.value)}
          />
        </div>
      </div>
    </section>
  );
}

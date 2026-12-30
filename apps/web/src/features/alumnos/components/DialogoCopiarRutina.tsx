import { useEffect, useState } from 'react';
import { IconoCargando } from '@/components/Cargando';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { RutinaConAlumno } from '@/services/types';

interface DialogoCopiarRutinaProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rutinas: RutinaConAlumno[];
  onConfirmar: (rutinaId: string) => void;
  pendiente?: boolean;
  cargando?: boolean;
}

export function DialogoCopiarRutina({
  open,
  onOpenChange,
  rutinas,
  onConfirmar,
  pendiente = false,
  cargando = false,
}: DialogoCopiarRutinaProps) {
  const [rutinaId, setRutinaId] = useState('');

  useEffect(() => {
    if (open) {
      setRutinaId('');
    }
  }, [open]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Copiar rutina existente</AlertDialogTitle>
          <AlertDialogDescription>
            Elegí qué rutina querés copiar. La copia queda activa para este alumno y la
            original se conserva.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col gap-2">
          <Label htmlFor="rutina-copiar">Rutina origen</Label>
          <Select
            id="rutina-copiar"
            value={rutinaId}
            disabled={pendiente}
            onChange={(event) => setRutinaId(event.currentTarget.value)}
          >
            <option value="">
              {cargando ? 'Cargando rutinas…' : 'Elegir rutina'}
            </option>
            {rutinas.map((rutina) => (
              <option key={rutina.id} value={rutina.id}>
                {rutina.nombre} · {rutina.alumnoNombre}
              </option>
            ))}
          </Select>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pendiente}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={!rutinaId || pendiente}
            aria-busy={pendiente}
            onClick={(evento) => {
              evento.preventDefault();
              if (rutinaId) {
                onConfirmar(rutinaId);
              }
            }}
          >
            {pendiente ? (
              <>
                <IconoCargando className="size-4" />
                Copiando…
              </>
            ) : (
              'Copiar'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

import { useEffect, useState } from 'react';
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
import { nombreCompleto } from '@/features/alumnos/lib/formato';
import type { AlumnoOpcion } from '@/services/types';

interface DialogoDuplicarRutinaProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  alumnos: AlumnoOpcion[];
  onConfirmar: (alumnoId: string) => void;
  pendiente?: boolean;
}

export function DialogoDuplicarRutina({
  open,
  onOpenChange,
  alumnos,
  onConfirmar,
  pendiente = false,
}: DialogoDuplicarRutinaProps) {
  const [alumnoId, setAlumnoId] = useState('');
  const seleccionado = alumnos.find((alumno) => alumno.id === alumnoId);

  useEffect(() => {
    if (open) {
      setAlumnoId('');
    }
  }, [open]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Duplicar rutina</AlertDialogTitle>
          <AlertDialogDescription>
            Elegí a qué alumno querés asignar la copia. La copia queda activa para ese
            alumno y la rutina original se conserva.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col gap-2">
          <Label htmlFor="alumno-duplicar">Alumno destino</Label>
          <Select
            id="alumno-duplicar"
            value={alumnoId}
            disabled={pendiente}
            onChange={(event) => setAlumnoId(event.currentTarget.value)}
          >
            <option value="">Elegir alumno</option>
            {alumnos.map((alumno) => (
              <option key={alumno.id} value={alumno.id}>
                {nombreCompleto(alumno)} · {alumno.email}
              </option>
            ))}
          </Select>

          {seleccionado?.rutinaActivaNombre ? (
            <p className="text-caption text-muted-foreground">
              Este alumno ya tiene la rutina activa “{seleccionado.rutinaActivaNombre}”.
              Después vas a poder confirmar el reemplazo.
            </p>
          ) : null}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pendiente}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={!alumnoId || pendiente}
            aria-busy={pendiente}
            onClick={(evento) => {
              evento.preventDefault();
              if (alumnoId) {
                onConfirmar(alumnoId);
              }
            }}
          >
            {pendiente ? 'Duplicando…' : 'Continuar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

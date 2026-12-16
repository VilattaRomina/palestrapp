import { useEffect, useId } from 'react';
import { useBlocker } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { marcarCambiosSinGuardar } from '@/lib/cambiosSinGuardar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export interface AvisoCambiosSinGuardarProps {
  /** true cuando el formulario tiene cambios sin guardar. */
  sucio: boolean;
  /** Guarda el formulario en curso. Se usa en "Guardar cambios". */
  onGuardar: () => void | Promise<void>;
}

/**
 * Aviso al salir de un formulario con cambios sin guardar: bloquea la
 * navegación interna (useBlocker) y el cierre de la pestaña (beforeunload).
 * Ofrece guardar los cambios o salir sin guardarlos; no permite "seguir
 * editando" desde el diálogo.
 */
export function AvisoCambiosSinGuardar({ sucio, onGuardar }: AvisoCambiosSinGuardarProps) {
  const id = useId();

  useEffect(() => {
    marcarCambiosSinGuardar(id, sucio);

    return () => marcarCambiosSinGuardar(id, false);
  }, [id, sucio]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      sucio && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!sucio) {
      return;
    }

    const antesDeSalir = (evento: BeforeUnloadEvent) => {
      evento.preventDefault();
      evento.returnValue = '';
    };

    window.addEventListener('beforeunload', antesDeSalir);
    return () => window.removeEventListener('beforeunload', antesDeSalir);
  }, [sucio]);

  if (blocker.state !== 'blocked') {
    return null;
  }

  async function guardar() {
    blocker.reset?.();
    await onGuardar();
  }

  function salirSinGuardar() {
    blocker.proceed?.();
  }

  return (
    <AlertDialog open onOpenChange={() => undefined}>
      <AlertDialogContent
        onEscapeKeyDown={(evento) => {
          evento.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Hay cambios sin guardar</AlertDialogTitle>
          <AlertDialogDescription>
            Guardá los cambios o salí sin guardarlos. Si salís ahora, se pierden.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button type="button" variant="outline" onClick={salirSinGuardar}>
            Salir sin guardar
          </Button>
          <AlertDialogAction
            onClick={(evento) => {
              evento.preventDefault();
              void guardar();
            }}
          >
            Guardar cambios
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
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

export interface AvisoCambiosSinGuardarProps {
  /** true cuando el formulario tiene cambios sin guardar. */
  sucio: boolean;
}

/**
 * Aviso al salir de un formulario con cambios sin guardar: bloquea la
 * navegación interna (useBlocker) y el cierre de la pestaña (beforeunload),
 * y ofrece continuar editando o salir igual.
 */
export function AvisoCambiosSinGuardar({ sucio }: AvisoCambiosSinGuardarProps) {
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

  return (
    <AlertDialog
      open
      onOpenChange={(abierto) => {
        if (!abierto) {
          blocker.reset?.();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hay cambios sin guardar</AlertDialogTitle>
          <AlertDialogDescription>
            Si salís ahora, se pierden los cambios que hiciste en este formulario.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => blocker.reset?.()}>
            Seguir editando
          </AlertDialogCancel>
          <AlertDialogAction onClick={() => blocker.proceed?.()}>
            Salir sin guardar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

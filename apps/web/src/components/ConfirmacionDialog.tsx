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

export interface ConfirmacionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titulo: string;
  descripcion: string;
  textoConfirmar: string;
  confirmar: () => void;
  /** true mientras la mutación de confirmación está en curso. */
  pendiente?: boolean;
}

/**
 * Diálogo de confirmación obligatorio para toda acción destructiva
 * (dar de baja, eliminar registros).
 */
export function ConfirmacionDialog({
  open,
  onOpenChange,
  titulo,
  descripcion,
  textoConfirmar,
  confirmar,
  pendiente = false,
}: ConfirmacionDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{titulo}</AlertDialogTitle>
          <AlertDialogDescription>{descripcion}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pendiente}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={pendiente}
            aria-busy={pendiente}
            onClick={(evento) => {
              evento.preventDefault();
              confirmar();
            }}
          >
            {pendiente ? (
              <>
                <IconoCargando className="size-4" />
                Procesando…
              </>
            ) : (
              textoConfirmar
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

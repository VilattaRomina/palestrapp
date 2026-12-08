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
import type { DecisionCambioFoto } from '../lib/cambioFoto';

interface DialogoCambioFotoProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDecidir: (decision: DecisionCambioFoto) => void;
}

export function DialogoCambioFoto({ open, onOpenChange, onDecidir }: DialogoCambioFotoProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cambiar la foto del boulder</AlertDialogTitle>
          <AlertDialogDescription>
            El boulder ya tiene marcadores. Si es otra toma del mismo ángulo podés conservarlos y
            reubicarlos sobre la foto nueva. Si no, empezá de cero.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="border border-border bg-background text-foreground"
            onClick={() => onDecidir('empezar-de-cero')}
          >
            Empezar de cero
          </AlertDialogAction>
          <AlertDialogAction onClick={() => onDecidir('conservar')}>
            Conservar marcadores
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

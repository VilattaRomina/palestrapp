import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface DialogoAgregarRutinaProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCrearNueva: () => void;
  onCopiar: () => void;
}

const opcionClase =
  'flex min-h-touch w-full flex-col items-start gap-1 rounded-card border border-border bg-surface px-4 py-3 text-left transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background';

export function DialogoAgregarRutina({
  open,
  onOpenChange,
  onCrearNueva,
  onCopiar,
}: DialogoAgregarRutinaProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Agregar rutina</AlertDialogTitle>
          <AlertDialogDescription>Elegí cómo querés agregar la rutina.</AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col gap-2">
          <button type="button" className={opcionClase} onClick={onCrearNueva}>
            <span className="text-body font-medium">Crear nueva</span>
            <span className="text-caption text-muted-foreground">
              Armá una rutina desde cero para este alumno.
            </span>
          </button>
          <button type="button" className={opcionClase} onClick={onCopiar}>
            <span className="text-body font-medium">Copiar una existente</span>
            <span className="text-caption text-muted-foreground">
              Duplicá una rutina que ya tengas y adaptala.
            </span>
          </button>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

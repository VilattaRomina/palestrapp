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
import { Campo } from '@/components/ui/campo';
import { Textarea } from '@/components/ui/textarea';
import { anularAsistenciaSchema } from '@/services/asistenciaSchemas';
import type { Asistencia } from '@/services/types';
import { formatoFechaAsistencia } from '../lib/formato';
import { ErrorBanner } from '@/components/ErrorBanner';

interface AnularAsistenciaDialogProps {
  asistencia: Asistencia | null;
  onOpenChange: (abierto: boolean) => void;
  onConfirmar: (motivo: string | undefined) => void;
  pendiente: boolean;
  error?: string | null;
}

export function AnularAsistenciaDialog({
  asistencia,
  onOpenChange,
  onConfirmar,
  pendiente,
  error = null,
}: AnularAsistenciaDialogProps) {
  const [motivo, setMotivo] = useState('');
  const [errorMotivo, setErrorMotivo] = useState<string | null>(null);

  useEffect(() => {
    setMotivo('');
    setErrorMotivo(null);
  }, [asistencia?.id]);

  function confirmar() {
    const limpio = motivo.trim();
    const resultado = anularAsistenciaSchema.safeParse(
      limpio ? { motivo: limpio } : {},
    );

    if (!resultado.success) {
      setErrorMotivo(resultado.error.issues[0]?.message ?? 'Revisá el motivo');
      return;
    }

    setErrorMotivo(null);
    onConfirmar(resultado.data.motivo);
  }

  return (
    <AlertDialog
      open={Boolean(asistencia)}
      onOpenChange={(abierto) => {
        if (!abierto && pendiente) {
          return;
        }

        onOpenChange(abierto);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Anular asistencia</AlertDialogTitle>
          <AlertDialogDescription>
            {asistencia
              ? `Se anulará la asistencia del ${formatoFechaAsistencia(asistencia.fecha)}. La clase vuelve a estar disponible y el registro queda en el historial como anulado.`
              : ''}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? <ErrorBanner message={error} /> : null}

        <Campo id="anulacion-motivo" label="Motivo (opcional)" error={errorMotivo ?? undefined}>
          {(a11y) => (
            <Textarea
              placeholder="Ej.: se registró por error"
              value={motivo}
              onChange={(event) => setMotivo(event.currentTarget.value)}
              {...a11y}
            />
          )}
        </Campo>

        <AlertDialogFooter>
          <AlertDialogCancel type="button" disabled={pendiente}>
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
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
                Anulando…
              </>
            ) : (
              'Anular asistencia'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

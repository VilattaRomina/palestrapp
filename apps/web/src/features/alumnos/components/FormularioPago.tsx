import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { IconoCargando } from '@/components/Cargando';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { actualizarPagoSchema, type ActualizarPagoForm } from '@/services/pagosSchemas';
import type { Pago } from '@/services/types';
import { ErrorBanner } from '@/components/ErrorBanner';
import { useEliminarPago, useActualizarPago, useRegistrarPago } from '../hooks/usePagos';
import { mensajeError } from '../lib/errores';
import { hoyIso, mesActualPeriodo } from '../lib/formato';

interface FormularioPagoProps {
  alumnoId: string;
  pago?: Pago | undefined;
  onGuardado: () => void;
  onCancelar: () => void;
}

export function FormularioPago({ alumnoId, pago, onGuardado, onCancelar }: FormularioPagoProps) {
  const registrarPago = useRegistrarPago();
  const actualizarPago = useActualizarPago();
  const eliminarPago = useEliminarPago();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [confirmandoEliminar, setConfirmandoEliminar] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ActualizarPagoForm>({
    resolver: zodResolver(actualizarPagoSchema),
    defaultValues: pago
      ? { periodo: pago.periodo, monto: pago.monto, fecha: pago.fecha, estado: pago.estado }
      : { periodo: mesActualPeriodo(), monto: 0, fecha: hoyIso(), estado: 'pagado' },
  });

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      if (pago) {
        await actualizarPago.mutateAsync({ id: pago.id, input });
      } else {
        await registrarPago.mutateAsync({ ...input, alumnoId });
      }

      reset(input);
      onGuardado();
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  });

  async function confirmarEliminar() {
    if (!pago) {
      return;
    }

    setErrorAccion(null);

    try {
      await eliminarPago.mutateAsync({ id: pago.id, alumnoId });
      onGuardado();
    } catch (error) {
      setConfirmandoEliminar(false);
      setErrorAccion(mensajeError(error));
    }
  }

  const guardando = registrarPago.isPending || actualizarPago.isPending;

  return (
    <form
      noValidate
      className="flex flex-col gap-3 rounded-card border border-border p-4"
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <p className="text-subtitle">{pago ? 'Editar pago' : 'Registrar pago'}</p>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <Campo id="pago-periodo" label="Período" error={errors.periodo?.message}>
        {(a11y) => <Input type="month" {...a11y} {...register('periodo')} />}
      </Campo>

      <Campo id="pago-monto" label="Monto" error={errors.monto?.message}>
        {(a11y) => (
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            {...a11y}
            {...register('monto', { valueAsNumber: true })}
          />
        )}
      </Campo>

      <Campo id="pago-fecha" label="Fecha" error={errors.fecha?.message}>
        {(a11y) => <Input type="date" {...a11y} {...register('fecha')} />}
      </Campo>

      <Campo id="pago-estado" label="Estado" error={errors.estado?.message}>
        {(a11y) => (
          <Select {...a11y} {...register('estado')}>
            <option value="pagado">Pagado</option>
            <option value="pendiente">Pendiente</option>
          </Select>
        )}
      </Campo>

      <div className="flex gap-2">
        <Button type="submit" disabled={guardando} aria-busy={guardando}>
          {guardando ? (
            <>
              <IconoCargando className="size-4" />
              Guardando…
            </>
          ) : (
            'Guardar'
          )}
        </Button>
        <Button type="button" variant="outline" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>

      {pago ? (
        <Button type="button" variant="outline" onClick={() => setConfirmandoEliminar(true)}>
          Eliminar pago
        </Button>
      ) : null}

      <ConfirmacionDialog
        open={confirmandoEliminar}
        onOpenChange={setConfirmandoEliminar}
        titulo="Eliminar pago"
        descripcion="Se eliminará este pago. No se puede deshacer."
        textoConfirmar="Eliminar"
        pendiente={eliminarPago.isPending}
        confirmar={() => {
          void confirmarEliminar();
        }}
      />

      <AvisoCambiosSinGuardar sucio={isDirty} onGuardar={onSubmit} />
    </form>
  );
}

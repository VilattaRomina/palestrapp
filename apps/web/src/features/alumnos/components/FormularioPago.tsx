import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { actualizarPagoSchema, type ActualizarPagoForm } from '@/services/pagosSchemas';
import type { Pago } from '@/services/types';
import { ErrorBanner } from './ErrorBanner';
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
    formState: { errors },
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
      setErrorAccion(mensajeError(error));
    }
  }

  const guardando = registrarPago.isPending || actualizarPago.isPending;

  return (
    <form
      className="flex flex-col gap-3 rounded-card border border-border p-4"
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <p className="text-subtitle">{pago ? 'Editar pago' : 'Registrar pago'}</p>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="pago-periodo">Período</Label>
        <Input
          id="pago-periodo"
          type="month"
          aria-invalid={Boolean(errors.periodo)}
          {...register('periodo')}
        />
        {errors.periodo ? (
          <p className="text-caption text-muted-foreground">{errors.periodo.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="pago-monto">Monto</Label>
        <Input
          id="pago-monto"
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          aria-invalid={Boolean(errors.monto)}
          {...register('monto', { valueAsNumber: true })}
        />
        {errors.monto ? (
          <p className="text-caption text-muted-foreground">{errors.monto.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="pago-fecha">Fecha</Label>
        <Input
          id="pago-fecha"
          type="date"
          aria-invalid={Boolean(errors.fecha)}
          {...register('fecha')}
        />
        {errors.fecha ? (
          <p className="text-caption text-muted-foreground">{errors.fecha.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="pago-estado">Estado</Label>
        <Select id="pago-estado" aria-invalid={Boolean(errors.estado)} {...register('estado')}>
          <option value="pagado">Pagado</option>
          <option value="pendiente">Pendiente</option>
        </Select>
        {errors.estado ? (
          <p className="text-caption text-muted-foreground">{errors.estado.message}</p>
        ) : null}
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>

      {pago ? (
        confirmandoEliminar ? (
          <div className="flex flex-col gap-3 rounded-card border-2 border-foreground p-3">
            <p className="text-body">¿Eliminar este pago? No se puede deshacer.</p>
            <div className="flex gap-2">
              <Button
                type="button"
                disabled={eliminarPago.isPending}
                onClick={() => {
                  void confirmarEliminar();
                }}
              >
                {eliminarPago.isPending ? 'Eliminando…' : 'Eliminar'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setConfirmandoEliminar(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <Button type="button" variant="outline" onClick={() => setConfirmandoEliminar(true)}>
            Eliminar pago
          </Button>
        )
      ) : null}
    </form>
  );
}

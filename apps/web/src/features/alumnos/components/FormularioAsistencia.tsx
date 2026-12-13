import { periodoActual, rangoFechasPeriodo } from '@pale/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import {
  registrarAsistenciaFormSchema,
  type RegistrarAsistenciaForm,
} from '@/services/asistenciaSchemas';
import { ErrorBanner } from './ErrorBanner';
import { useRegistrarAsistencia } from '../hooks/useAsistencia';
import { mensajeError } from '../lib/errores';
import { hoyIso } from '../lib/formato';

interface FormularioAsistenciaProps {
  alumnoId: string;
  onGuardado: () => void;
  onCancelar: () => void;
}

export function FormularioAsistencia({
  alumnoId,
  onGuardado,
  onCancelar,
}: FormularioAsistenciaProps) {
  const registrarAsistencia = useRegistrarAsistencia();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const rangoFechas = rangoFechasPeriodo(periodoActual());
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<RegistrarAsistenciaForm>({
    resolver: zodResolver(registrarAsistenciaFormSchema),
    defaultValues: { fecha: hoyIso() },
  });

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      await registrarAsistencia.mutateAsync({ alumnoId, ...input });
      reset(input);
      onGuardado();
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-3 rounded-card border border-border p-4"
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <p className="text-subtitle">Registrar asistencia</p>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <Campo id="asistencia-fecha" label="Fecha" error={errors.fecha?.message}>
        {(a11y) => (
          <Input
            type="date"
            min={rangoFechas?.min}
            max={rangoFechas?.max}
            {...a11y}
            {...register('fecha')}
          />
        )}
      </Campo>

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={registrarAsistencia.isPending}
          aria-busy={registrarAsistencia.isPending}
        >
          {registrarAsistencia.isPending ? 'Registrando…' : 'Registrar'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>

      <AvisoCambiosSinGuardar sucio={isDirty} onGuardar={onSubmit} />
    </form>
  );
}

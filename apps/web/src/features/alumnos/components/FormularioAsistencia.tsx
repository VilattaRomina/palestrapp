import { periodoActual, rangoFechasPeriodo } from '@pale/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    formState: { errors },
  } = useForm<RegistrarAsistenciaForm>({
    resolver: zodResolver(registrarAsistenciaFormSchema),
    defaultValues: { fecha: hoyIso() },
  });

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      await registrarAsistencia.mutateAsync({ alumnoId, ...input });
      onGuardado();
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  });

  return (
    <form
      className="flex flex-col gap-3 rounded-card border border-border p-4"
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <p className="text-subtitle">Registrar asistencia</p>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="asistencia-fecha">Fecha</Label>
        <Input
          id="asistencia-fecha"
          type="date"
          min={rangoFechas?.min}
          max={rangoFechas?.max}
          aria-invalid={Boolean(errors.fecha)}
          {...register('fecha')}
        />
        {errors.fecha ? (
          <p className="text-caption text-muted-foreground">{errors.fecha.message}</p>
        ) : null}
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={registrarAsistencia.isPending}>
          {registrarAsistencia.isPending ? 'Registrando…' : 'Registrar'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

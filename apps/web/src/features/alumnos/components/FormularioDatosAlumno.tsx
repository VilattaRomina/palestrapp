import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  actualizarAlumnoSchema,
  type ActualizarAlumnoForm,
} from '@/services/alumnosSchemas';
import type { AlumnoEstado } from '@/services/types';
import { ErrorBanner } from './ErrorBanner';
import { useActualizarAlumno } from '../hooks/useAlumnos';
import { mensajeError } from '../lib/errores';

interface FormularioDatosAlumnoProps {
  alumno: AlumnoEstado;
  onGuardado: () => void;
  onCancelar: () => void;
}

export function FormularioDatosAlumno({
  alumno,
  onGuardado,
  onCancelar,
}: FormularioDatosAlumnoProps) {
  const actualizarAlumno = useActualizarAlumno();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ActualizarAlumnoForm>({
    resolver: zodResolver(actualizarAlumnoSchema),
    defaultValues: {
      plan: alumno.plan,
      clasesPorPeriodo: alumno.clasesPorPeriodo,
      fechaAlta: alumno.fechaAlta,
    },
  });

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      await actualizarAlumno.mutateAsync({ id: alumno.id, input });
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
      <p className="text-subtitle">Editar datos</p>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="editar-plan">Plan</Label>
        <Input
          id="editar-plan"
          aria-invalid={Boolean(errors.plan)}
          {...register('plan')}
        />
        {errors.plan ? (
          <p className="text-caption text-muted-foreground">{errors.plan.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="editar-clases">Clases por período</Label>
        <Input
          id="editar-clases"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          aria-invalid={Boolean(errors.clasesPorPeriodo)}
          {...register('clasesPorPeriodo', { valueAsNumber: true })}
        />
        {errors.clasesPorPeriodo ? (
          <p className="text-caption text-muted-foreground">{errors.clasesPorPeriodo.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="editar-fecha-alta">Fecha de alta</Label>
        <Input
          id="editar-fecha-alta"
          type="date"
          aria-invalid={Boolean(errors.fechaAlta)}
          {...register('fechaAlta')}
        />
        {errors.fechaAlta ? (
          <p className="text-caption text-muted-foreground">{errors.fechaAlta.message}</p>
        ) : null}
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={actualizarAlumno.isPending}>
          {actualizarAlumno.isPending ? 'Guardando…' : 'Guardar'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

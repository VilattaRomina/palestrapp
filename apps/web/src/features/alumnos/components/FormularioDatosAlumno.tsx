import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import {
  actualizarAlumnoSchema,
  type ActualizarAlumnoForm,
} from '@/services/alumnosSchemas';
import type { AlumnoEstado } from '@/services/types';
import { ErrorBanner } from '@/components/ErrorBanner';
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
    reset,
    formState: { errors, isDirty },
  } = useForm<ActualizarAlumnoForm>({
    resolver: zodResolver(actualizarAlumnoSchema),
    defaultValues: {
      nombre: alumno.nombre,
      apellido: alumno.apellido,
      plan: alumno.plan,
      clasesPorPeriodo: alumno.clasesPorPeriodo,
      fechaAlta: alumno.fechaAlta,
    },
  });

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      await actualizarAlumno.mutateAsync({ id: alumno.id, input });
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
      <p className="text-subtitle">Editar datos</p>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Campo id="editar-nombre" label="Nombre" error={errors.nombre?.message}>
          {(a11y) => <Input autoComplete="given-name" {...a11y} {...register('nombre')} />}
        </Campo>

        <Campo id="editar-apellido" label="Apellido" error={errors.apellido?.message}>
          {(a11y) => <Input autoComplete="family-name" {...a11y} {...register('apellido')} />}
        </Campo>
      </div>

      <Campo id="editar-plan" label="Plan" error={errors.plan?.message}>
        {(a11y) => <Input {...a11y} {...register('plan')} />}
      </Campo>

      <Campo
        id="editar-clases"
        label="Clases por período"
        error={errors.clasesPorPeriodo?.message}
      >
        {(a11y) => (
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            {...a11y}
            {...register('clasesPorPeriodo', { valueAsNumber: true })}
          />
        )}
      </Campo>

      <Campo id="editar-fecha-alta" label="Fecha de alta" error={errors.fechaAlta?.message}>
        {(a11y) => <Input type="date" {...a11y} {...register('fechaAlta')} />}
      </Campo>

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={actualizarAlumno.isPending}
          aria-busy={actualizarAlumno.isPending}
        >
          {actualizarAlumno.isPending ? (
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

      <AvisoCambiosSinGuardar sucio={isDirty} onGuardar={onSubmit} />
    </form>
  );
}

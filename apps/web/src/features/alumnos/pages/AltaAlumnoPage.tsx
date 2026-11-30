import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { crearAlumnoSchema, type CrearAlumnoForm } from '@/services/alumnosSchemas';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { useCrearAlumno } from '../hooks/useAlumnos';
import { mensajeError } from '../lib/errores';
import { hoyIso } from '../lib/formato';

export function AltaAlumnoPage() {
  const navigate = useNavigate();
  const crearAlumno = useCrearAlumno();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CrearAlumnoForm>({
    resolver: zodResolver(crearAlumnoSchema),
    defaultValues: {
      nombre: '',
      email: '',
      password: '',
      plan: '',
      clasesPorPeriodo: 8,
      fechaAlta: hoyIso(),
    },
  });

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      await crearAlumno.mutateAsync(input);
      await navigate('/alumnos');
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  });

  return (
    <PageContainer>
      <PageHeader title="Nuevo alumno" backTo="/alumnos" />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <form
        className="flex flex-col gap-4 rounded-card border border-border p-4"
        onSubmit={(event) => {
          void onSubmit(event);
        }}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="nombre-alumno">Nombre</Label>
          <Input
            id="nombre-alumno"
            autoComplete="name"
            aria-invalid={Boolean(errors.nombre)}
            {...register('nombre')}
          />
          {errors.nombre ? (
            <p className="text-caption text-muted-foreground">{errors.nombre.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email-alumno">Email</Label>
          <Input
            id="email-alumno"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          {errors.email ? (
            <p className="text-caption text-muted-foreground">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password-alumno">Contraseña</Label>
          <Input
            id="password-alumno"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          {errors.password ? (
            <p className="text-caption text-muted-foreground">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="plan-alumno">Plan</Label>
          <Input
            id="plan-alumno"
            placeholder="Plan de 8 clases por mes"
            aria-invalid={Boolean(errors.plan)}
            {...register('plan')}
          />
          {errors.plan ? (
            <p className="text-caption text-muted-foreground">{errors.plan.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="clases-alumno">Clases por período</Label>
          <Input
            id="clases-alumno"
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
          <Label htmlFor="fecha-alta">Fecha de alta</Label>
          <Input
            id="fecha-alta"
            type="date"
            aria-invalid={Boolean(errors.fechaAlta)}
            {...register('fechaAlta')}
          />
          {errors.fechaAlta ? (
            <p className="text-caption text-muted-foreground">{errors.fechaAlta.message}</p>
          ) : null}
        </div>

        <Button type="submit" disabled={crearAlumno.isPending}>
          {crearAlumno.isPending ? 'Creando…' : 'Crear alumno'}
        </Button>
      </form>
    </PageContainer>
  );
}

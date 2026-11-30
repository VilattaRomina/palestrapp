import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { crearProfeSchema, type CrearProfeInput } from '@/services/authSchemas';
import { AuthShell } from '../components/AuthShell';
import { PantallaCargando } from '../components/EstadoSesion';
import { useCrearProfe, useSetup } from '../hooks/useAuth';
import { useSesion } from '../useSesion';

export function RegistroProfePage() {
  const navigate = useNavigate();
  const { iniciarSesion } = useSesion();
  const setup = useSetup();
  const crearProfe = useCrearProfe();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CrearProfeInput>({
    resolver: zodResolver(crearProfeSchema),
    defaultValues: { nombre: '', email: '', password: '', confirmacion: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorAccion(null);

    try {
      await crearProfe.mutateAsync(values);
    } catch (creacionError) {
      setErrorAccion(
        creacionError instanceof Error ? creacionError.message : 'No se pudo crear la cuenta',
      );
      return;
    }

    try {
      await iniciarSesion({ email: values.email, password: values.password });
      await navigate('/', { replace: true });
    } catch {
      await navigate('/login', {
        replace: true,
        state: { mensaje: 'Cuenta creada. Iniciá sesión con tu nueva contraseña.' },
      });
    }
  });

  if (setup.isPending) {
    return <PantallaCargando />;
  }

  if (setup.data) {
    return (
      <AuthShell>
        <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
          <p className="text-body">La app ya tiene su profe.</p>
          <p className="text-caption text-muted-foreground">
            Solo se puede crear una cuenta de profe la primera vez.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link to="/login">Ir a iniciar sesión</Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void onSubmit(event)}>
        <div className="flex flex-col gap-1">
          <h1 className="text-subtitle">Crear cuenta de profe</h1>
          <p className="text-caption text-muted-foreground">
            Esta opción está disponible solo mientras no exista ningún profe.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="nombre">Nombre</Label>
          <Input
            id="nombre"
            autoComplete="name"
            placeholder="Tu nombre"
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? 'nombre-error' : undefined}
            {...register('nombre')}
          />
          {errors.nombre ? (
            <p id="nombre-error" className="text-caption text-foreground">
              {errors.nombre.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="tu@email.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
          {errors.email ? (
            <p id="email-error" className="text-caption text-foreground">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')}
          />
          {errors.password ? (
            <p id="password-error" className="text-caption text-foreground">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="confirmacion">Repetir contraseña</Label>
          <Input
            id="confirmacion"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmacion)}
            aria-describedby={errors.confirmacion ? 'confirmacion-error' : undefined}
            {...register('confirmacion')}
          />
          {errors.confirmacion ? (
            <p id="confirmacion-error" className="text-caption text-foreground">
              {errors.confirmacion.message}
            </p>
          ) : null}
        </div>

        {errorAccion ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-field border-2 border-foreground bg-surface p-3 text-body"
          >
            <AlertCircle className="mt-1 size-5 shrink-0" aria-hidden="true" />
            <p>{errorAccion}</p>
          </div>
        ) : null}

        <Button type="submit" className="h-control w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>
      </form>

      <Link
        to="/login"
        className="text-center text-caption text-muted-foreground underline"
      >
        Ya tengo cuenta
      </Link>
    </AuthShell>
  );
}

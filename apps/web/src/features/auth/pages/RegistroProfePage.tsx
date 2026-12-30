import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { flushSync } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { FuerzaPassword } from '@/components/ui/fuerza-password';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { env } from '@/lib/env';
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
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CrearProfeInput>({
    resolver: zodResolver(crearProfeSchema),
    defaultValues: { nombre: '', email: '', password: '', confirmacion: '' },
  });

  const password = watch('password');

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

    flushSync(() => reset(values));

    if (env.VITE_TURNSTILE_SITE_KEY) {
      await navigate('/login', {
        replace: true,
        state: { mensaje: 'Cuenta creada. Iniciá sesión con tu nueva contraseña.' },
      });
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

        <Campo id="nombre" label="Nombre" error={errors.nombre?.message}>
          {(a11y) => (
            <Input autoComplete="name" placeholder="Tu nombre" {...a11y} {...register('nombre')} />
          )}
        </Campo>

        <Campo id="email" label="Email" error={errors.email?.message}>
          {(a11y) => (
            <Input
              type="email"
              autoComplete="email"
              placeholder="tu@email.com"
              {...a11y}
              {...register('email')}
            />
          )}
        </Campo>

        <Campo
          id="password"
          label="Contraseña"
          error={errors.password?.message}
          descripcionExtra="password-fuerza"
        >
          {(a11y) => (
            <>
              <PasswordInput autoComplete="new-password" {...a11y} {...register('password')} />
              <FuerzaPassword id="password-fuerza" valor={password} />
            </>
          )}
        </Campo>

        <Campo id="confirmacion" label="Repetir contraseña" error={errors.confirmacion?.message}>
          {(a11y) => (
            <PasswordInput autoComplete="new-password" {...a11y} {...register('confirmacion')} />
          )}
        </Campo>

        {errorAccion ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-field border-2 border-foreground bg-surface p-3 text-body"
          >
            <AlertCircle className="mt-1 size-5 shrink-0" aria-hidden="true" />
            <p>{errorAccion}</p>
          </div>
        ) : null}

        <Button
          type="submit"
          className="h-control w-full"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <IconoCargando className="size-4" />
              Creando cuenta…
            </>
          ) : (
            'Crear cuenta'
          )}
        </Button>

        <AvisoCambiosSinGuardar sucio={isDirty} onGuardar={onSubmit} />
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

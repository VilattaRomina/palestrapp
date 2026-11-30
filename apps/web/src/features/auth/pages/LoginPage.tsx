import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginSchema, type LoginInput } from '@/services/authSchemas';
import { AuthShell } from '../components/AuthShell';
import { PantallaCargando, PantallaError } from '../components/EstadoSesion';
import { useSetup } from '../hooks/useAuth';
import { destinoPorRol } from '../lib/acceso';
import { useSesion } from '../useSesion';

export function LoginPage() {
  const { estado, usuario, error, iniciarSesion, reintentar } = useSesion();
  const navigate = useNavigate();
  const location = useLocation();
  const setup = useSetup();
  const [errorLogin, setErrorLogin] = useState<string | null>(null);

  const mensaje = (location.state as { mensaje?: string } | null)?.mensaje ?? null;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorLogin(null);

    try {
      await iniciarSesion(values);
      await navigate('/', { replace: true });
    } catch (loginError) {
      setErrorLogin(
        loginError instanceof Error ? loginError.message : 'No se pudo iniciar sesión',
      );
    }
  });

  if (estado === 'cargando') {
    return <PantallaCargando />;
  }

  if (estado === 'sin-acceso') {
    return <Navigate to="/sin-acceso" replace />;
  }

  if (estado === 'autenticado' && usuario) {
    return <Navigate to={destinoPorRol(usuario.rol)} replace />;
  }

  if (estado === 'error') {
    return <PantallaError error={error} onReintentar={reintentar} />;
  }

  return (
    <AuthShell>
      <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void onSubmit(event)}>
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
            autoComplete="current-password"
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

        {mensaje ? (
          <p role="status" className="text-body text-muted-foreground">
            {mensaje}
          </p>
        ) : null}

        {errorLogin ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-field border-2 border-foreground bg-surface p-3 text-body"
          >
            <AlertCircle className="mt-1 size-5 shrink-0" aria-hidden="true" />
            <p>{errorLogin}</p>
          </div>
        ) : null}

        <Button type="submit" className="h-control w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Ingresando…' : 'Ingresar'}
        </Button>
      </form>

      <div className="flex flex-col gap-3">
        {setup.data === false ? (
          <Link
            to="/registro-profe"
            className="text-center text-caption text-muted-foreground underline"
          >
            Crear cuenta de profe
          </Link>
        ) : null}

        <Link
          to="/recuperar"
          className="text-center text-caption text-muted-foreground underline"
        >
          ¿Olvidaste tu contraseña?
        </Link>

        <p className="text-center text-caption text-muted-foreground">
          Tu profe te da el acceso a la app.
        </p>
      </div>
    </AuthShell>
  );
}

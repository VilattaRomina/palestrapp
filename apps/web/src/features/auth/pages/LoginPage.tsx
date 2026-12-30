import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { env } from '@/lib/env';
import { loginSchema, type LoginInput } from '@/services/authSchemas';
import { AuthShell } from '../components/AuthShell';
import { TurnstileWidget } from '../components/TurnstileWidget';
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
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);
  const requiereTurnstile = Boolean(env.VITE_TURNSTILE_SITE_KEY);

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

    if (requiereTurnstile && !captchaToken) {
      setErrorLogin('Completá la verificación de seguridad para continuar');
      return;
    }

    try {
      await iniciarSesion(values, captchaToken ?? undefined);
      await navigate('/', { replace: true });
    } catch (loginError) {
      setTurnstileReset((valor) => valor + 1);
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

        <Campo id="password" label="Contraseña" error={errors.password?.message}>
          {(a11y) => (
            <PasswordInput autoComplete="current-password" {...a11y} {...register('password')} />
          )}
        </Campo>

        <TurnstileWidget onToken={setCaptchaToken} resetKey={turnstileReset} />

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

        <Button
          type="submit"
          className="h-control w-full"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <IconoCargando className="size-4" />
              Ingresando…
            </>
          ) : (
            'Ingresar'
          )}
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
          to="/olvide-contrasena"
          className="text-center text-caption text-muted-foreground underline"
        >
          ¿Olvidaste tu contraseña?
        </Link>

        <p className="text-center text-caption text-muted-foreground">
          Tu profe te invita a la app con un link para crear tu contraseña.
        </p>
      </div>
    </AuthShell>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import { env } from '@/lib/env';
import {
  olvideContrasenaSchema,
  type OlvideContrasenaInput,
} from '@/services/authSchemas';
import { AuthShell } from '../components/AuthShell';
import { TurnstileWidget } from '../components/TurnstileWidget';
import { useRecuperarPassword } from '../hooks/useAuth';

export function OlvideContrasenaPage() {
  const recuperar = useRecuperarPassword();
  const [enviado, setEnviado] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);
  const requiereTurnstile = Boolean(env.VITE_TURNSTILE_SITE_KEY);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OlvideContrasenaInput>({
    resolver: zodResolver(olvideContrasenaSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorAccion(null);

    if (requiereTurnstile && !captchaToken) {
      setErrorAccion('Completá la verificación de seguridad para continuar');
      return;
    }

    try {
      await recuperar.mutateAsync({
        email: values.email,
        ...(captchaToken ? { captchaToken } : {}),
      });
      setEnviado(true);
    } catch (envioError) {
      setTurnstileReset((valor) => valor + 1);
      setErrorAccion(
        envioError instanceof Error ? envioError.message : 'No se pudo enviar el email',
      );
    }
  });

  if (enviado) {
    return (
      <AuthShell>
        <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
          <h1 className="text-subtitle">Revisá tu email</h1>
          <p className="text-body text-muted-foreground">
            Si existe una cuenta con ese email, te enviamos un link para crear una contraseña
            nueva.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link to="/login">Volver a iniciar sesión</Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void onSubmit(event)}>
        <div className="flex flex-col gap-1">
          <h1 className="text-subtitle">Olvidé mi contraseña</h1>
          <p className="text-caption text-muted-foreground">
            Te mandamos un link para crear una contraseña nueva.
          </p>
        </div>

        <Campo id="email" label="Email" error={errors.email?.message}>
          {(a11y) => (
            <Input type="email" autoComplete="email" placeholder="tu@email.com" {...a11y} {...register('email')} />
          )}
        </Campo>

        <TurnstileWidget onToken={setCaptchaToken} resetKey={turnstileReset} />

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
              Enviando…
            </>
          ) : (
            'Enviar link'
          )}
        </Button>
      </form>

      <Link to="/login" className="text-center text-caption text-muted-foreground underline">
        Volver a iniciar sesión
      </Link>
    </AuthShell>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { recuperarSchema, type RecuperarInput } from '@/services/authSchemas';
import { AuthShell } from '../components/AuthShell';
import { useRecuperarPassword } from '../hooks/useAuth';

export function RecuperarPage() {
  const recuperar = useRecuperarPassword();
  const [enviado, setEnviado] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RecuperarInput>({
    resolver: zodResolver(recuperarSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorAccion(null);

    try {
      await recuperar.mutateAsync(values.email);
      setEnviado(true);
    } catch (envioError) {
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
          <h1 className="text-subtitle">Recuperar contraseña</h1>
          <p className="text-caption text-muted-foreground">
            Te mandamos un link para crear una contraseña nueva.
          </p>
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
          {isSubmitting ? 'Enviando…' : 'Enviar link'}
        </Button>
      </form>

      <Link to="/login" className="text-center text-caption text-muted-foreground underline">
        Volver a iniciar sesión
      </Link>
    </AuthShell>
  );
}

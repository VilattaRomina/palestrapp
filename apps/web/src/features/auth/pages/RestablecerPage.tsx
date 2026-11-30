import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as authService from '@/services/authService';
import { restablecerSchema, type RestablecerInput } from '@/services/authSchemas';
import { AuthShell } from '../components/AuthShell';
import { PantallaCargando } from '../components/EstadoSesion';
import { useLinkRecuperacion, useRestablecerPassword } from '../hooks/useAuth';

export function RestablecerPage() {
  const navigate = useNavigate();
  const estadoLink = useLinkRecuperacion();
  const restablecer = useRestablecerPassword();
  const [actualizada, setActualizada] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RestablecerInput>({
    resolver: zodResolver(restablecerSchema),
    defaultValues: { password: '', confirmacion: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorAccion(null);

    try {
      await restablecer.mutateAsync(values);
    } catch (passwordError) {
      setErrorAccion(
        passwordError instanceof Error
          ? passwordError.message
          : 'No se pudo actualizar la contraseña',
      );
      return;
    }

    await authService.signOut().catch(() => undefined);
    setActualizada(true);
  });

  if (estadoLink === 'cargando') {
    return <PantallaCargando />;
  }

  if (estadoLink === 'invalido') {
    return (
      <AuthShell>
        <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
          <h1 className="text-subtitle">Link inválido</h1>
          <p className="text-body text-muted-foreground">
            El link de recuperación no es válido o ya venció.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link to="/recuperar">Pedí uno nuevo</Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  if (actualizada) {
    return (
      <AuthShell>
        <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
          <h1 className="text-subtitle">Contraseña actualizada</h1>
          <p className="text-body text-muted-foreground">
            Ya podés ingresar con tu contraseña nueva.
          </p>
          <Button
            className="w-full"
            onClick={() => {
              void navigate('/login', { replace: true });
            }}
          >
            Iniciar sesión
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void onSubmit(event)}>
        <div className="flex flex-col gap-1">
          <h1 className="text-subtitle">Nueva contraseña</h1>
          <p className="text-caption text-muted-foreground">
            Elegí una contraseña de al menos 8 caracteres.
          </p>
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
          {isSubmitting ? 'Guardando…' : 'Guardar contraseña'}
        </Button>
      </form>

      <Link to="/recuperar" className="text-center text-caption text-muted-foreground underline">
        Pedí otro link
      </Link>
    </AuthShell>
  );
}

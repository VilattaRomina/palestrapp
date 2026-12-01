import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { FuerzaPassword } from '@/components/ui/fuerza-password';
import { PasswordInput } from '@/components/ui/password-input';
import * as authService from '@/services/authService';
import { restablecerSchema, type RestablecerInput } from '@/services/authSchemas';
import { AuthShell } from '../components/AuthShell';
import { PantallaCargando } from '../components/EstadoSesion';
import { useCrearContrasena, useLinkRecuperacion } from '../hooks/useAuth';

/**
 * Pantalla de invitación: el alumno abre el link que le compartió el profe,
 * queda con una sesión temporal y define su contraseña por primera vez.
 */
export function CrearContrasenaPage() {
  const navigate = useNavigate();
  const estadoLink = useLinkRecuperacion();
  const crearContrasena = useCrearContrasena();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<RestablecerInput>({
    resolver: zodResolver(restablecerSchema),
    defaultValues: { password: '', confirmacion: '' },
  });

  const password = watch('password');

  const onSubmit = handleSubmit(async (values) => {
    setErrorAccion(null);

    try {
      await crearContrasena.mutateAsync(values);
    } catch (passwordError) {
      setErrorAccion(
        passwordError instanceof Error
          ? passwordError.message
          : 'No se pudo crear la contraseña',
      );
      return;
    }

    await authService.signOut().catch(() => undefined);
    reset(values);
    await navigate('/login', { replace: true });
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
            El link de invitación no es válido o ya venció. Pedile uno nuevo a tu profe.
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
          <h1 className="text-subtitle">Crear contraseña</h1>
          <p className="text-caption text-muted-foreground">
            Definí tu contraseña para empezar a usar la app. Mínimo 12 caracteres.
          </p>
        </div>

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
          {isSubmitting ? 'Creando…' : 'Crear contraseña'}
        </Button>

        <AvisoCambiosSinGuardar sucio={isDirty} />
      </form>
    </AuthShell>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import { toastExito, toastError } from '@/lib/toast';
import {
  crearAlumnoSchema,
  type CrearAlumnoForm,
} from '@/services/alumnosSchemas';
import type { AlumnoInvitacion } from '@/services/types';
import { ErrorBanner } from '../components/ErrorBanner';
import { PageContainer } from '../components/PageContainer';
import { PageHeader } from '../components/PageHeader';
import { useCrearAlumno } from '../hooks/useAlumnos';
import { copiarAlPortapapeles, mensajeInvitacion, urlWhatsApp } from '../lib/invitacion';
import { mensajeError } from '../lib/errores';
import { hoyIso, nombreCompleto } from '../lib/formato';

export function AltaAlumnoPage() {
  const crearAlumno = useCrearAlumno();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [invitacion, setInvitacion] = useState<AlumnoInvitacion | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<CrearAlumnoForm>({
    resolver: zodResolver(crearAlumnoSchema),
    defaultValues: {
      nombre: '',
      apellido: '',
      email: '',
      plan: '',
      clasesPorPeriodo: 8,
      fechaAlta: hoyIso(),
    },
  });

  const nombreAlumno = nombreCompleto({
    nombre: watch('nombre'),
    apellido: watch('apellido'),
  });

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      const resultado = await crearAlumno.mutateAsync(input);
      reset(input);
      setInvitacion(resultado);
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  });

  async function copiarLink() {
    if (!invitacion) {
      return;
    }

    const copiado = await copiarAlPortapapeles(invitacion.linkInvitacion);

    if (copiado) {
      toastExito('Link copiado');
    } else {
      toastError(null, 'No se pudo copiar el link. Copialo a mano desde el campo.');
    }
  }

  function compartirPorWhatsApp() {
    if (!invitacion) {
      return;
    }

    const mensaje = mensajeInvitacion(
      nombreAlumno.trim() || '¡Hola!',
      invitacion.linkInvitacion,
    );

    window.open(urlWhatsApp(mensaje), '_blank', 'noopener,noreferrer');
  }

  if (invitacion) {
    return (
      <PageContainer>
        <PageHeader title="Alumno creado" backTo="/alumnos" />

        <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
          <div className="flex items-start gap-2">
            <Check className="mt-1 size-5 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="text-subtitle">Link de invitación listo</p>
              <p className="text-caption text-muted-foreground">
                Compartile este link a {nombreAlumno.trim() || 'tu alumno'} para que cree su
                contraseña. El link es de un solo uso.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="link-invitacion" className="text-label">
              Link de invitación
            </label>
            <input
              id="link-invitacion"
              readOnly
              value={invitacion.linkInvitacion}
              className="min-h-touch w-full rounded-field border border-border bg-background px-3 text-caption text-foreground"
              onFocus={(evento) => evento.currentTarget.select()}
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" className="flex-1" onClick={() => void copiarLink()}>
              <Copy className="size-4" aria-hidden="true" />
              Copiar link
            </Button>
            <Button type="button" variant="outline" className="flex-1" onClick={compartirPorWhatsApp}>
              <MessageCircle className="size-4" aria-hidden="true" />
              Compartir por WhatsApp
            </Button>
          </div>

          <Button asChild variant="outline" className="w-full">
            <Link to="/alumnos">Volver a alumnos</Link>
          </Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader title="Nuevo alumno" backTo="/alumnos" />

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <form
        noValidate
        className="flex flex-col gap-4 rounded-card border border-border p-4"
        onSubmit={(event) => {
          void onSubmit(event);
        }}
      >
        <p className="text-caption text-muted-foreground">
          El alumno recibe un link de invitación para crear su contraseña: vos no definís
          contraseñas.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Campo id="nombre-alumno" label="Nombre" error={errors.nombre?.message}>
            {(a11y) => <Input autoComplete="given-name" {...a11y} {...register('nombre')} />}
          </Campo>

          <Campo id="apellido-alumno" label="Apellido" error={errors.apellido?.message}>
            {(a11y) => <Input autoComplete="family-name" {...a11y} {...register('apellido')} />}
          </Campo>
        </div>

        <Campo id="email-alumno" label="Email" error={errors.email?.message}>
          {(a11y) => <Input type="email" autoComplete="email" {...a11y} {...register('email')} />}
        </Campo>

        <Campo id="plan-alumno" label="Plan" error={errors.plan?.message}>
          {(a11y) => (
            <Input placeholder="Plan de 8 clases por mes" {...a11y} {...register('plan')} />
          )}
        </Campo>

        <Campo
          id="clases-alumno"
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

        <Campo id="fecha-alta" label="Fecha de alta" error={errors.fechaAlta?.message}>
          {(a11y) => <Input type="date" {...a11y} {...register('fechaAlta')} />}
        </Campo>

        <Button
          type="submit"
          disabled={crearAlumno.isPending}
          aria-busy={crearAlumno.isPending}
        >
          {crearAlumno.isPending ? 'Creando…' : 'Crear alumno'}
        </Button>

        <AvisoCambiosSinGuardar sucio={isDirty && !invitacion} />
      </form>

      <Button asChild variant="outline" className="w-full">
        <Link to="/alumnos">Cancelar</Link>
      </Button>
    </PageContainer>
  );
}

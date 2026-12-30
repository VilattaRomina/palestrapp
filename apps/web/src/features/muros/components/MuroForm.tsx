import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toastError, toastExito } from '@/lib/toast';
import { crearMuroSchema } from '@/services/muroSchemas';
import type { CrearMuroInput, GuardarMuroInput, Muro } from '@/services/types';
import { useGuardarMuro } from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';
import { ErrorBanner } from '@/components/ErrorBanner';

interface MuroFormProps {
  muro?: Muro | undefined;
  onGuardado: (muro: Muro) => void;
  onCancelar: () => void;
}

export function MuroForm({ muro, onGuardado, onCancelar }: MuroFormProps) {
  const guardarMuro = useGuardarMuro();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CrearMuroInput>({
    resolver: zodResolver(crearMuroSchema),
    defaultValues: {
      nombre: muro?.nombre ?? '',
      descripcion: muro?.descripcion ?? '',
    },
  });

  const onSubmit = handleSubmit(async (input) => {
    setErrorAccion(null);

    try {
      const payload: GuardarMuroInput = muro ? { id: muro.id, ...input } : input;
      const guardado = await guardarMuro.mutateAsync(payload);
      toastExito(muro ? 'Muro actualizado' : 'Muro creado');
      onGuardado(guardado);
    } catch (error) {
      setErrorAccion(mensajeError(error));
      toastError(error, muro ? 'No se pudo actualizar el muro' : 'No se pudo crear el muro');
    }
  });

  return (
    <form
      className="flex flex-col gap-3 rounded-card border border-border p-4"
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <p className="text-subtitle">{muro ? 'Editar muro' : 'Nuevo muro'}</p>

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="muro-nombre">Nombre</Label>
        <Input
          id="muro-nombre"
          autoFocus
          aria-invalid={Boolean(errors.nombre)}
          {...register('nombre')}
        />
        {errors.nombre ? (
          <p className="text-caption text-muted-foreground">{errors.nombre.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="muro-descripcion">Descripción</Label>
        <Textarea
          id="muro-descripcion"
          rows={3}
          placeholder="Opcional"
          {...register('descripcion')}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={guardarMuro.isPending}>
          {guardarMuro.isPending ? (
            <>
              <IconoCargando className="size-4" />
              Guardando…
            </>
          ) : (
            'Guardar'
          )}
        </Button>
        <Button type="button" variant="outline" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import type { Medicion } from '@/services/types';
import { ErrorBanner } from '@/components/ErrorBanner';
import { useActualizarMedicion, useCrearMedicion } from '../hooks/useMediciones';
import { mensajeError } from '../lib/errores';
import { CAMPOS_MEDICION } from '../lib/ficha';
import {
  aInputMedicion,
  aValoresFormulario,
  medicionFormSchema,
  valoresVacios,
  type MedicionFormValues,
} from '../lib/formulario';

interface FormularioMedicionProps {
  alumnoId: string;
  medicion?: Medicion | undefined;
  onCerrar: () => void;
}

export function FormularioMedicion({
  alumnoId,
  medicion,
  onCerrar,
}: FormularioMedicionProps) {
  const crearMedicion = useCrearMedicion();
  const actualizarMedicion = useActualizarMedicion();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const valoresIniciales = useMemo(
    () => (medicion ? aValoresFormulario(medicion) : valoresVacios()),
    [medicion],
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<MedicionFormValues>({
    resolver: zodResolver(medicionFormSchema),
    defaultValues: valoresIniciales,
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorAccion(null);
    const input = aInputMedicion(values);

    try {
      if (medicion) {
        await actualizarMedicion.mutateAsync({ id: medicion.id, input });
        onCerrar();
      } else {
        await crearMedicion.mutateAsync({ alumnoId, ...input });
        reset(valoresVacios());
      }
    } catch (error) {
      setErrorAccion(mensajeError(error));
    }
  });

  const guardando = crearMedicion.isPending || actualizarMedicion.isPending;

  return (
    <form
      noValidate
      className="flex flex-col gap-3 rounded-card border border-border p-4"
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <p className="text-subtitle">
        {medicion ? 'Editar registro' : 'Nuevo registro'}
      </p>

      {!medicion ? (
        <p className="text-caption text-muted-foreground">
          Todos los campos salvo la fecha son opcionales. Podés usar coma o punto
          para los decimales.
        </p>
      ) : null}

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <Campo id="medicion-fecha" label="Fecha" error={errors.fecha?.message}>
        {(a11y) => <Input type="date" {...a11y} {...register('fecha')} />}
      </Campo>

      {CAMPOS_MEDICION.map((def) => (
        <Campo
          key={def.campo}
          id={`medicion-${def.campo}`}
          label={def.etiquetaFormulario}
          error={errors[def.campo]?.message}
        >
          {(a11y) => (
            <Input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder={def.placeholder}
              {...a11y}
              {...register(def.campo)}
            />
          )}
        </Campo>
      ))}

      <div className="flex gap-2">
        <Button type="submit" disabled={guardando} aria-busy={guardando}>
          {guardando ? (
            <>
              <IconoCargando className="size-4" />
              Guardando…
            </>
          ) : (
            'Guardar'
          )}
        </Button>
        <Button type="button" variant="outline" onClick={onCerrar}>
          Cancelar
        </Button>
      </div>

      <AvisoCambiosSinGuardar sucio={isDirty} onGuardar={onSubmit} />
    </form>
  );
}

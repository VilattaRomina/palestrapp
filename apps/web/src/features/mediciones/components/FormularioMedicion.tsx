import { zodResolver } from '@hookform/resolvers/zod';
import { GRADOS, MANOS_MEDICION } from '@pale/shared';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AvisoCambiosSinGuardar } from '@/components/AvisoCambiosSinGuardar';
import { Button } from '@/components/ui/button';
import { Campo } from '@/components/ui/campo';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Medicion, TipoMedicion } from '@/services/types';
import { ErrorBanner } from './ErrorBanner';
import { useActualizarMedicion, useCrearMedicion } from '../hooks/useMediciones';
import { mensajeError } from '../lib/errores';
import { etiquetaMano, formatearNumero } from '../lib/ficha';
import {
  aInputMedicion,
  aValoresFormulario,
  crearMedicionFormSchema,
  valoresIniciales,
  valoresVacios,
  type MedicionFormValues,
} from '../lib/formulario';

interface FormularioMedicionProps {
  alumnoId: string;
  tipos: TipoMedicion[];
  medicion?: Medicion | undefined;
  onCerrar: () => void;
}

export function FormularioMedicion({
  alumnoId,
  tipos,
  medicion,
  onCerrar,
}: FormularioMedicionProps) {
  const crearMedicion = useCrearMedicion();
  const actualizarMedicion = useActualizarMedicion();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const tiposActivos = useMemo(
    () => tipos.filter((tipo) => tipo.activo),
    [tipos],
  );
  const schema = useMemo(() => crearMedicionFormSchema(tipos), [tipos]);
  const valoresInicialesFormulario = useMemo(
    () =>
      medicion
        ? aValoresFormulario(medicion)
        : valoresIniciales(tiposActivos[0]),
    [medicion, tiposActivos],
  );
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<MedicionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: valoresInicialesFormulario,
  });

  const tipoSeleccionado = watch('tipo');
  const tipoActual = tipos.find((tipo) => tipo.codigo === tipoSeleccionado);
  const opcionesTipo = tipos.filter(
    (tipo) =>
      tipo.activo ||
      tipo.codigo === medicion?.tipo ||
      tipo.codigo === tipoSeleccionado,
  );

  const onSubmit = handleSubmit(async (values) => {
    setErrorAccion(null);
    const tipo = tipos.find((item) => item.codigo === values.tipo);

    if (!tipo) {
      return;
    }

    const input = aInputMedicion(values, tipo);

    try {
      if (medicion) {
        await actualizarMedicion.mutateAsync({ id: medicion.id, input });
        onCerrar();
      } else {
        await crearMedicion.mutateAsync({ alumnoId, ...input });
        reset(valoresVacios(values.fecha, values.tipo));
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
        {medicion ? 'Editar medición' : 'Nueva medición'}
      </p>

      {!medicion ? (
        <p className="text-caption text-muted-foreground">
          Después de guardar se mantienen la fecha y el tipo para cargar varias
          mediciones seguidas.
        </p>
      ) : null}

      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}

      <Campo id="medicion-fecha" label="Fecha" error={errors.fecha?.message}>
        {(a11y) => <Input type="date" {...a11y} {...register('fecha')} />}
      </Campo>

      <Campo id="medicion-tipo" label="Tipo de medición" error={errors.tipo?.message}>
        {(a11y) => (
          <Select {...a11y} {...register('tipo')}>
            {opcionesTipo.length === 0 ? (
              <option value="">Sin tipos disponibles</option>
            ) : null}
            {opcionesTipo.map((tipo) => (
              <option key={tipo.codigo} value={tipo.codigo}>
                {tipo.nombre}
                {tipo.activo ? '' : ' (desactivado)'}
              </option>
            ))}
          </Select>
        )}
      </Campo>

      {tipoActual?.formato === 'numero' ? (
        <Campo
          id="medicion-valor-numerico"
          label={tipoActual.unidad ? `Valor (${tipoActual.unidad})` : 'Valor'}
          error={errors.valorNumerico?.message}
        >
          {(a11y) => (
            <Input
              type="number"
              inputMode="decimal"
              step="any"
              min={tipoActual.minValor}
              max={tipoActual.maxValor}
              placeholder={
                tipoActual.minValor !== undefined && tipoActual.maxValor !== undefined
                  ? `Entre ${formatearNumero(tipoActual.minValor)} y ${formatearNumero(tipoActual.maxValor)}`
                  : undefined
              }
              {...a11y}
              {...register('valorNumerico')}
            />
          )}
        </Campo>
      ) : null}

      {tipoActual?.formato === 'grado' ? (
        <Campo id="medicion-valor-grado" label="Grado" error={errors.valorGrado?.message}>
          {(a11y) => (
            <Select {...a11y} {...register('valorGrado')}>
              <option value="">Elegí un grado</option>
              {GRADOS.map((grado) => (
                <option key={grado} value={grado}>
                  {grado}
                </option>
              ))}
            </Select>
          )}
        </Campo>
      ) : null}

      {tipoActual?.formato === 'texto' ? (
        <Campo id="medicion-valor-texto" label="Texto" error={errors.valorTexto?.message}>
          {(a11y) => (
            <Textarea
              rows={3}
              placeholder="Escribí la observación"
              {...a11y}
              {...register('valorTexto')}
            />
          )}
        </Campo>
      ) : null}

      {tipoActual?.permiteMano ? (
        <Campo id="medicion-mano" label="Mano (opcional)" error={errors.mano?.message}>
          {(a11y) => (
            <Select {...a11y} {...register('mano')}>
              <option value="">Sin especificar</option>
              {MANOS_MEDICION.map((mano) => (
                <option key={mano} value={mano}>
                  {etiquetaMano(mano)}
                </option>
              ))}
            </Select>
          )}
        </Campo>
      ) : null}

      {tipoActual?.permiteBorde ? (
        <Campo id="medicion-borde" label="Borde (mm, opcional)" error={errors.bordeMm?.message}>
          {(a11y) => (
            <Input
              type="number"
              inputMode="numeric"
              step={1}
              min={1}
              max={100}
              placeholder="Entre 1 y 100"
              {...a11y}
              {...register('bordeMm')}
            />
          )}
        </Campo>
      ) : null}

      {tipoActual?.permitePesoCorporal ? (
        <Campo
          id="medicion-peso-corporal"
          label="Peso corporal (kg, opcional)"
          error={errors.pesoCorporalKg?.message}
        >
          {(a11y) => (
            <Input
              type="number"
              inputMode="decimal"
              step="any"
              min={20}
              max={300}
              placeholder="Entre 20 y 300"
              {...a11y}
              {...register('pesoCorporalKg')}
            />
          )}
        </Campo>
      ) : null}

      <Campo id="medicion-nota" label="Nota (opcional)" error={errors.nota?.message}>
        {(a11y) => (
          <Textarea
            rows={2}
            placeholder="Comentario de la medición"
            {...a11y}
            {...register('nota')}
          />
        )}
      </Campo>

      <div className="flex gap-2">
        <Button type="submit" disabled={guardando} aria-busy={guardando}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </Button>
        <Button type="button" variant="outline" onClick={onCerrar}>
          Cancelar
        </Button>
      </div>

      <AvisoCambiosSinGuardar sucio={isDirty} onGuardar={onSubmit} />
    </form>
  );
}

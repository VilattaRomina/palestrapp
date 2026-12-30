import { ImagePlus } from 'lucide-react';
import { IconoCargando } from '@/components/Cargando';
import { useState, type ChangeEvent } from 'react';
import { toastError, toastExito } from '@/lib/toast';
import { useSubirFoto } from '../hooks/useMuros';
import { mensajeError } from '../lib/errores';
import { ErrorBanner } from '@/components/ErrorBanner';

interface FotoUploaderProps {
  muroId: string;
}

export function FotoUploader({ muroId }: FotoUploaderProps) {
  const subirFoto = useSubirFoto();
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  async function alElegirArchivos(event: ChangeEvent<HTMLInputElement>) {
    const archivos = Array.from(event.target.files ?? []);
    event.target.value = '';

    if (archivos.length === 0) {
      return;
    }

    setErrorAccion(null);

    for (const archivo of archivos) {
      try {
        await subirFoto.mutateAsync({ muroId, archivo });
        toastExito('Foto agregada');
      } catch (error) {
        setErrorAccion(mensajeError(error));
        toastError(error, 'No se pudo agregar la foto');
        break;
      }
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="inline-flex min-h-touch cursor-pointer items-center justify-center gap-2 rounded-field border border-border bg-background px-4 text-label text-foreground hover:bg-surface has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50">
        {subirFoto.isPending ? (
          <IconoCargando className="size-4" />
        ) : (
          <ImagePlus className="size-4" aria-hidden="true" />
        )}
        {subirFoto.isPending ? 'Subiendo…' : 'Agregar fotos'}
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={subirFoto.isPending}
          onChange={(event) => {
            void alElegirArchivos(event);
          }}
        />
      </label>
      {errorAccion ? <ErrorBanner message={errorAccion} /> : null}
    </div>
  );
}

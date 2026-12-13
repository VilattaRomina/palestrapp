import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import type { RutinaResumen } from '@/services/types';
import { etiquetaRutina } from '@/features/rutinas/lib/etiquetas';

interface TarjetaRutinaResumenProps {
  rutina: RutinaResumen;
}

export function TarjetaRutinaResumen({ rutina }: TarjetaRutinaResumenProps) {
  const ejercicios =
    rutina.ejerciciosCount === 1 ? '1 ejercicio' : `${rutina.ejerciciosCount} ejercicios`;
  const detalle = [rutina.etiqueta ? etiquetaRutina(rutina.etiqueta) : null, ejercicios]
    .filter((parte) => parte !== null)
    .join(' · ');

  return (
    <Card>
      <Link
        to={`/rutina/${rutina.id}`}
        className="flex min-h-touch items-center justify-between gap-3 p-4 transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-body font-medium break-words">{rutina.nombre}</span>
          <span className="text-caption text-muted-foreground">{detalle}</span>
        </span>
        <ArrowRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    </Card>
  );
}

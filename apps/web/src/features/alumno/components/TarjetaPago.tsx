import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { EstadoPago } from '@/services/types';
import { finDePeriodo } from '../lib/formato';

interface TarjetaPagoProps {
  alDia: boolean;
  estado: EstadoPago | null;
  periodo: string;
}

export function TarjetaPago({ alDia, estado, periodo }: TarjetaPagoProps) {
  const texto = alDia ? 'Al día' : estado === 'pendiente' ? 'Pendiente' : 'Sin pago';
  const detalle = alDia
    ? `Vigente hasta el ${finDePeriodo(periodo)}`
    : estado === 'pendiente'
      ? 'Pago pendiente de confirmación'
      : 'No hay pago registrado este mes';

  return (
    <Card>
      <div className="flex flex-col gap-2 p-4">
        <p className="text-label text-muted-foreground">Pago</p>
        <Badge variant={alDia ? 'filled' : 'outline'} className="w-fit">
          {texto}
        </Badge>
        <p className="text-caption text-muted-foreground">{detalle}</p>
      </div>
    </Card>
  );
}

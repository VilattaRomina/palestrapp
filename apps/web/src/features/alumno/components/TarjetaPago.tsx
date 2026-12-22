import { Card } from '@/components/ui/card';
import { IndicadorPago } from '@/components/IndicadorPago';
import type { EstadoPago } from '@/services/types';
import { finDePeriodo } from '../lib/formato';

interface TarjetaPagoProps {
  alDia: boolean;
  estado: EstadoPago | null;
  periodo: string;
}

export function TarjetaPago({ alDia, estado, periodo }: TarjetaPagoProps) {
  const detalle = alDia
    ? `Vigente hasta el ${finDePeriodo(periodo)}`
    : estado === 'pendiente'
      ? 'Pago pendiente de confirmación'
      : 'No hay pago registrado este mes';

  return (
    <Card>
      <div className="flex flex-col gap-2 p-4">
        <p className="text-label text-muted-foreground">Pago</p>
        <IndicadorPago
          estado={alDia ? 'al-dia' : estado === 'pendiente' ? 'pendiente' : 'sin-pago'}
        />
        <p className="text-caption text-muted-foreground">{detalle}</p>
      </div>
    </Card>
  );
}

import { Card } from '@/components/ui/card';
import { proporcionClases } from '../lib/formato';

interface TarjetaClasesProps {
  restantes: number;
  total: number;
}

export function TarjetaClases({ restantes, total }: TarjetaClasesProps) {
  const proporcion = proporcionClases(restantes, total);

  return (
    <Card>
      <div className="flex flex-col gap-2 p-4">
        <p className="text-label text-muted-foreground">Clases restantes</p>
        <p className="flex items-baseline gap-1">
          <span className="text-metric">{restantes}</span>
          <span className="text-body text-muted-foreground">de {total}</span>
        </p>
        <div
          role="progressbar"
          aria-label="Clases restantes"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={restantes}
          className="h-1.5 overflow-hidden rounded-chip bg-border"
        >
          <div
            className="h-full rounded-chip bg-foreground"
            style={{ width: `${proporcion * 100}%` }}
          />
        </div>
      </div>
    </Card>
  );
}

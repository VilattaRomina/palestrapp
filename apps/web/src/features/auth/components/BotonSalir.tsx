import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSesion } from '../useSesion';

interface BotonSalirProps {
  className?: string;
}

export function BotonSalir({ className }: BotonSalirProps) {
  const { cerrarSesion } = useSesion();

  return (
    <Button
      type="button"
      variant="outline"
      className={cn('h-control', className)}
      onClick={() => {
        void cerrarSesion();
      }}
    >
      <LogOut className="size-4" aria-hidden="true" />
      Salir
    </Button>
  );
}

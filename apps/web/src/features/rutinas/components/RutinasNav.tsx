import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

function claseNav({ isActive }: { isActive: boolean }) {
  return cn(
    'inline-flex min-h-touch items-center rounded-chip border px-4 text-label',
    isActive
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-border bg-background text-foreground',
  );
}

export function RutinasNav() {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Rutinas">
      <NavLink to="/rutinas" className={claseNav}>
        Rutinas
      </NavLink>
      <NavLink to="/ejercicios" className={claseNav}>
        Ejercicios
      </NavLink>
    </nav>
  );
}

import { ClipboardList, Home, Mountain, User } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { BottomNav } from './BottomNav';

const items = [
  { to: '/inicio', label: 'Inicio', icon: Home, end: true },
  { to: '/rutina', label: 'Rutina', icon: ClipboardList, end: true },
  { to: '/alumno/boulders', label: 'Boulders', icon: Mountain },
  { to: '/perfil', label: 'Perfil', icon: User, end: true },
];

interface AlumnoLayoutProps {
  conNavegacion?: boolean;
}

export function AlumnoLayout({ conNavegacion = true }: AlumnoLayoutProps) {
  return (
    <div
      className={cn(
        'min-h-dvh bg-background',
        conNavegacion && '[&>main]:pb-[calc(6rem+env(safe-area-inset-bottom))]',
      )}
    >
      <Outlet />
      {conNavegacion ? <BottomNav items={items} /> : null}
    </div>
  );
}

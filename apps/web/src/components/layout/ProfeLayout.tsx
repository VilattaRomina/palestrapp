import { ClipboardList, MoreHorizontal, Mountain, Users } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { BottomNav } from './BottomNav';

const items = [
  { to: '/alumnos', label: 'Alumnos', icon: Users, end: true },
  { to: '/rutinas', label: 'Rutinas', icon: ClipboardList, activeWhen: ['/ejercicios'] },
  { to: '/muros', label: 'Muros', icon: Mountain, end: true },
  { to: '/mas', label: 'Más', icon: MoreHorizontal, end: true },
];

interface ProfeLayoutProps {
  conNavegacion?: boolean;
}

export function ProfeLayout({ conNavegacion = true }: ProfeLayoutProps) {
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

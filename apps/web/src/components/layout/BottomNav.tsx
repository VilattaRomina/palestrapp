import type { LucideIcon } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  activeWhen?: string[];
}

interface BottomNavProps {
  items: NavItem[];
}

export function BottomNav({ items }: BottomNavProps) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex w-full max-w-md">
        {items.map(({ to, label, icon: Icon, end, activeWhen }) => {
          const coincideExtra =
            activeWhen?.some(
              (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`),
            ) ?? false;

          return (
            <NavLink
              key={to}
              to={to}
              end={end ?? false}
              className={({ isActive }) =>
                cn(
                  'flex min-h-touch flex-1 flex-col items-center justify-center gap-1 px-1 py-2 text-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  isActive || coincideExtra
                    ? 'font-bold text-foreground'
                    : 'text-muted-foreground',
                )
              }
            >
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

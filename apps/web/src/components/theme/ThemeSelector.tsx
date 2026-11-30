import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import type { Theme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { useTheme } from './useTheme';

interface OpcionTema {
  value: Theme;
  label: string;
  Icon: LucideIcon;
}

const opciones: OpcionTema[] = [
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Oscuro', Icon: Moon },
  { value: 'system', label: 'Sistema', Icon: Monitor },
];

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  return (
    <div role="group" aria-label="Tema" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {opciones.map(({ value, label, Icon }) => {
        const activo = theme === value;

        return (
          <button
            key={value}
            type="button"
            aria-pressed={activo}
            onClick={() => {
              setTheme(value);
            }}
            className={cn(
              'flex min-h-control flex-row items-center justify-center gap-2 rounded-field border px-4 text-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              activo
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-surface',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

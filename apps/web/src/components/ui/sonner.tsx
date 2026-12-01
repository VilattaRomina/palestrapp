import { Toaster as SonnerToaster } from 'sonner';
import { useTheme } from '@/components/theme/useTheme';

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

/**
 * Toaster de sonner alineado a los tokens del tema (sin richColors,
 * para no introducir color fuera de la excepción funcional de DESIGN.md).
 */
export function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();

  return (
    <SonnerToaster
      theme={resolvedTheme}
      position="top-center"
      offset={12}
      gap={8}
      toastOptions={{
        classNames: {
          toast:
            'group rounded-card border border-border bg-background px-4 py-3 text-body text-foreground shadow-none',
          title: 'text-label font-medium',
          description: 'text-caption text-muted-foreground',
          actionButton: 'bg-primary text-primary-foreground',
          cancelButton: 'border border-border bg-background text-foreground',
          success:
            '[&_[data-icon]]:text-foreground border-l-2 border-l-foreground',
          error: '[&_[data-icon]]:text-destructive border-l-2 border-l-destructive',
        },
      }}
      {...props}
    />
  );
}

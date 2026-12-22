import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

interface SwitchProps
  extends Omit<ComponentProps<'button'>, 'onClick' | 'role' | 'aria-checked'> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function Switch({
  checked,
  onCheckedChange,
  className,
  disabled,
  ...props
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      className={cn(
        'inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50',
        checked ? 'border-primary bg-primary' : 'border-border bg-surface',
        className,
      )}
      onClick={() => onCheckedChange(!checked)}
      {...props}
    >
      <span
        className={cn(
          'size-5 rounded-full bg-background transition-transform',
          checked ? 'translate-x-6 bg-primary-foreground' : 'translate-x-1',
        )}
        aria-hidden="true"
      />
    </button>
  );
}

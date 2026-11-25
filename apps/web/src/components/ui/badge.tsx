import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'filled' | 'outline' | 'muted';

const variants: Record<BadgeVariant, string> = {
  filled: 'bg-primary text-primary-foreground',
  outline: 'border border-border text-foreground',
  muted: 'bg-surface text-muted-foreground',
};

interface BadgeProps extends ComponentProps<'span'> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'outline', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex min-h-7 items-center rounded-chip px-2.5 text-caption font-medium',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

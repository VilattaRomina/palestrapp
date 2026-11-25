import { cn } from '@/lib/utils';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <img src="/icons/icon.svg" alt="" className="size-20 dark:invert" />
      <p className="text-caption font-medium tracking-brand text-muted-foreground">
        BÍCEPS MENTAL
      </p>
      <p className="text-subtitle tracking-brand-wide">ESCALADA</p>
    </div>
  );
}

import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string | undefined;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-border p-5">
      <div>
        <p className="text-subtitle">{title}</p>
        {description ? (
          <p className="mt-1 text-body text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

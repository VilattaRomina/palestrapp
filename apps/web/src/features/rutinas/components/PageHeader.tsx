import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { RutinasNav } from './RutinasNav';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backTo?: string;
  actions?: ReactNode;
  showNav?: boolean;
}

export function PageHeader({ title, subtitle, backTo, actions, showNav = true }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start gap-3">
        {backTo ? (
          <Button asChild variant="outline" size="icon" aria-label="Volver">
            <Link to={backTo}>
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
          </Button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="text-display text-balance">{title}</h1>
          {subtitle ? (
            <p className="mt-1 text-body text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="ml-auto shrink-0">{actions}</div> : null}
      </div>
      {showNav ? <RutinasNav /> : null}
    </header>
  );
}

import type { ReactNode } from 'react';
import { BrandMark } from './BrandMark';

interface AuthShellProps {
  children: ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-8 bg-background p-6 text-foreground">
      <BrandMark />
      {children}
    </main>
  );
}

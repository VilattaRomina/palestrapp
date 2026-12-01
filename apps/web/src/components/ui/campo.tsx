import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

export interface CampoA11yProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

export interface CampoProps {
  id: string;
  label: string;
  error?: string | undefined;
  /** Ids extra para aria-describedby (por ejemplo, el medidor de fortaleza). */
  descripcionExtra?: string | undefined;
  children: (props: CampoA11yProps) => ReactNode;
}

/**
 * Campo de formulario con validación visible: label, borde rojo en el control
 * (via aria-invalid), mensaje de error debajo en texto con ícono, y
 * aria-invalid/aria-describedby cableados al control hijo.
 */
export function Campo({ id, label, error, descripcionExtra, children }: CampoProps) {
  const errorId = `${id}-error`;
  const errorIdDescripcion = error ? errorId : undefined;
  const describedBy =
    [errorIdDescripcion, descripcionExtra].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy,
      })}
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-caption text-destructive">
          <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

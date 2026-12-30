import { Copy, MessageCircle } from 'lucide-react';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import { toastError, toastExito } from '@/lib/toast';
import { copiarAlPortapapeles, mensajeInvitacion, urlWhatsApp } from '../lib/invitacion';

interface LinkInvitacionProps {
  link: string;
  nombre: string;
  /** Si se pasa, muestra el botón para generar un link nuevo. */
  onRegenerar?: (() => void) | undefined;
  regenerando?: boolean | undefined;
}

/**
 * Campo con el link de invitación y las acciones de copiar/compartir. Lo usan
 * el alta de alumno y el detalle para regenerar el link.
 */
export function LinkInvitacion({
  link,
  nombre,
  onRegenerar,
  regenerando = false,
}: LinkInvitacionProps) {
  async function copiarLink() {
    const copiado = await copiarAlPortapapeles(link);

    if (copiado) {
      toastExito('Link copiado');
    } else {
      toastError(null, 'No se pudo copiar el link. Copialo a mano desde el campo.');
    }
  }

  function compartirPorWhatsApp() {
    const mensaje = mensajeInvitacion(nombre, link);
    window.open(urlWhatsApp(mensaje), '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2">
        <label htmlFor="link-invitacion" className="text-label">
          Link de invitación
        </label>
        <input
          id="link-invitacion"
          readOnly
          value={link}
          className="min-h-touch w-full rounded-field border border-border bg-background px-3 text-caption text-foreground"
          onFocus={(evento) => evento.currentTarget.select()}
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" className="flex-1" onClick={() => void copiarLink()}>
          <Copy className="size-4" aria-hidden="true" />
          Copiar link
        </Button>
        <Button type="button" variant="outline" className="flex-1" onClick={compartirPorWhatsApp}>
          <MessageCircle className="size-4" aria-hidden="true" />
          Compartir por WhatsApp
        </Button>
      </div>

      {onRegenerar ? (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onRegenerar}
          disabled={regenerando}
          aria-busy={regenerando}
        >
          {regenerando ? (
            <>
              <IconoCargando className="size-4" />
              Generando…
            </>
          ) : (
            'Generar link nuevo'
          )}
        </Button>
      ) : null}
    </div>
  );
}

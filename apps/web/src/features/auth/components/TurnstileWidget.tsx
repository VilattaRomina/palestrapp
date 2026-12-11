import { useEffect, useRef, useState } from 'react';
import { env } from '@/lib/env';

const TURNSTILE_SCRIPT =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileOptions {
  sitekey: string;
  theme?: 'light' | 'dark' | 'auto';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
  'timeout-callback'?: () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

function cargarTurnstile(): Promise<void> {
  if (window.turnstile) {
    return Promise.resolve();
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existente = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SCRIPT}"]`,
    );

    const fallar = (script: HTMLScriptElement) => {
      script.remove();
      reject(new Error('Turnstile no cargó'));
    };

    if (existente) {
      existente.addEventListener('load', () => resolve(), { once: true });
      existente.addEventListener('error', () => fallar(existente), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => fallar(script), { once: true });
    document.head.appendChild(script);
  });

  scriptPromise.catch(() => {
    scriptPromise = null;
  });

  return scriptPromise;
}

interface TurnstileWidgetProps {
  onToken: (token: string | null) => void;
  resetKey: number;
}

export function TurnstileWidget({ onToken, resetKey }: TurnstileWidgetProps) {
  const contenedor = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  const [errorCarga, setErrorCarga] = useState(false);
  const siteKey = env.VITE_TURNSTILE_SITE_KEY;

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!siteKey) {
      return;
    }

    let activo = true;

    void cargarTurnstile()
      .then(() => {
        if (!activo || !contenedor.current || !window.turnstile) {
          return;
        }

        widgetId.current = window.turnstile.render(contenedor.current, {
          sitekey: siteKey,
          theme: 'auto',
          callback: (token) => onTokenRef.current(token),
          'expired-callback': () => {
            onTokenRef.current(null);

            if (widgetId.current && window.turnstile) {
              window.turnstile.reset(widgetId.current);
            }
          },
          'error-callback': () => onTokenRef.current(null),
          'timeout-callback': () => onTokenRef.current(null),
        });
        setErrorCarga(false);
      })
      .catch(() => {
        if (activo) {
          onTokenRef.current(null);
          setErrorCarga(true);
        }
      });

    return () => {
      activo = false;

      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetKey === 0 || !widgetId.current || !window.turnstile) {
      return;
    }

    window.turnstile.reset(widgetId.current);
    onTokenRef.current(null);
  }, [resetKey]);

  if (!siteKey) {
    return null;
  }

  if (errorCarga) {
    return (
      <p role="alert" className="text-caption text-muted-foreground">
        No se pudo cargar la verificación de seguridad. Recargá la página e intentá de nuevo.
      </p>
    );
  }

  return <div ref={contenedor} className="min-h-turnstile" />;
}

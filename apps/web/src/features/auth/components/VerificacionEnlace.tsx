import { AlertCircle, Link2Off } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { IconoCargando } from '@/components/Cargando';
import { Button } from '@/components/ui/button';
import type { ErrorEnlaceInfo, ParametrosEnlace, TipoEnlace } from '@/lib/enlace';
import type { EstadoVerificacionEnlace } from '../hooks/useAuth';

interface VerificacionEnlaceProps {
  parametros: ParametrosEnlace | null;
  tipoEsperado: TipoEnlace;
  estado: EstadoVerificacionEnlace;
  error: ErrorEnlaceInfo | null;
  onContinuar: () => void;
  children: ReactNode;
}

function esEnlaceValido(
  parametros: ParametrosEnlace | null,
  tipoEsperado: TipoEnlace,
): parametros is ParametrosEnlace {
  return Boolean(parametros && parametros.type === tipoEsperado);
}

function PedirEnlaceNuevo({ tipo }: { tipo: TipoEnlace }) {
  if (tipo === 'recovery') {
    return (
      <Button asChild variant="outline" className="w-full">
        <Link to="/olvide-contrasena">Pedir un enlace nuevo</Link>
      </Button>
    );
  }

  return (
    <Button asChild variant="outline" className="w-full">
      <Link to="/login">Ir a iniciar sesión</Link>
    </Button>
  );
}

/**
 * Paso previo a definir la contraseña. El token se verifica recién con el
 * botón "Continuar", nunca al cargar la página.
 */
export function VerificacionEnlace({
  parametros,
  tipoEsperado,
  estado,
  error,
  onContinuar,
  children,
}: VerificacionEnlaceProps) {
  if (!esEnlaceValido(parametros, tipoEsperado)) {
    return (
      <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
        <div className="flex items-start gap-2">
          <Link2Off className="mt-1 size-5 shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h1 className="text-subtitle">Enlace inválido</h1>
            <p className="text-body text-muted-foreground">
              {tipoEsperado === 'invite'
                ? 'El enlace de invitación no es válido. Pedile uno nuevo a tu profe.'
                : 'El enlace de recuperación no es válido o ya venció.'}
            </p>
          </div>
        </div>
        <PedirEnlaceNuevo tipo={tipoEsperado} />
      </div>
    );
  }

  if (estado === 'error') {
    return (
      <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
        <div className="flex items-start gap-2">
          <AlertCircle className="mt-1 size-5 shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h1 className="text-subtitle">No pudimos abrir el enlace</h1>
            <p className="text-body text-muted-foreground">
              {error?.mensaje ?? 'El enlace no es válido. Pedí uno nuevo.'}
            </p>
            {tipoEsperado === 'invite' ? (
              <p className="text-caption text-muted-foreground">
                Pedile a tu profe que genere un enlace nuevo.
              </p>
            ) : null}
          </div>
        </div>
        <PedirEnlaceNuevo tipo={tipoEsperado} />
      </div>
    );
  }

  if (estado === 'verificado') {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-subtitle">
          {tipoEsperado === 'invite' ? 'Invitación' : 'Restablecer contraseña'}
        </h1>
        <p className="text-body text-muted-foreground">
          {tipoEsperado === 'invite'
            ? 'Este enlace te permite crear tu contraseña por primera vez.'
            : 'Este enlace te permite elegir una contraseña nueva.'}
        </p>
      </div>

      <Button
        type="button"
        className="h-control w-full"
        onClick={onContinuar}
        disabled={estado === 'verificando'}
        aria-busy={estado === 'verificando'}
      >
        {estado === 'verificando' ? (
          <>
            <IconoCargando className="size-4" />
            Verificando…
          </>
        ) : (
          'Continuar'
        )}
      </Button>
    </div>
  );
}

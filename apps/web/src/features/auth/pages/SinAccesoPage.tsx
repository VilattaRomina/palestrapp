import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BotonSalir } from '../components/BotonSalir';
import { BrandMark } from '../components/BrandMark';
import { PantallaCargando, PantallaError } from '../components/EstadoSesion';
import { destinoPorRol } from '../lib/acceso';
import { useSesion } from '../useSesion';

export function SinAccesoPage() {
  const { estado, usuario, error, reintentar } = useSesion();

  if (estado === 'cargando') {
    return <PantallaCargando />;
  }

  if (estado === 'sin-sesion') {
    return <Navigate to="/login" replace />;
  }

  if (estado === 'autenticado' && usuario) {
    return <Navigate to={destinoPorRol(usuario.rol)} replace />;
  }

  if (estado === 'error') {
    return <PantallaError error={error} onReintentar={reintentar} />;
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 bg-background pl-[calc(1.5rem+env(safe-area-inset-left))] pr-[calc(1.5rem+env(safe-area-inset-right))] pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-foreground">
      <BrandMark />

      <Card>
        <CardHeader>
          <CardTitle>Sin acceso</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {usuario ? <p className="text-body">Hola, {usuario.nombre}.</p> : null}
          <p className="text-body text-muted-foreground">
            Tu cuenta no está habilitada o está inactiva. Hablá con tu profe para recuperar el
            acceso.
          </p>
        </CardContent>
      </Card>

      <BotonSalir className="w-full" />
    </main>
  );
}

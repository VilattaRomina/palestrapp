import { Page } from '@/components/Page';
import { ThemeSelector } from '@/components/theme/ThemeSelector';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BotonSalir } from '@/features/auth/components/BotonSalir';
import { useSesion } from '@/features/auth/useSesion';

export function MasPage() {
  const { usuario } = useSesion();

  if (!usuario) {
    return null;
  }

  return (
    <Page>
      <h1 className="text-display">Más</h1>

      <Card>
        <CardHeader>
          <CardTitle>Tu cuenta</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <p className="text-body font-medium">{usuario.nombre}</p>
          <p className="text-body text-muted-foreground">{usuario.email}</p>
          <p className="text-caption text-muted-foreground">
            {usuario.rol === 'profe' ? 'Profe' : 'Alumno'}
          </p>
          <p className="text-caption text-muted-foreground">Versión {__APP_VERSION__}</p>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3" aria-labelledby="tema-titulo">
        <h2 id="tema-titulo" className="text-label text-foreground">
          Tema
        </h2>
        <ThemeSelector />
      </section>

      <BotonSalir className="w-full" />
    </Page>
  );
}

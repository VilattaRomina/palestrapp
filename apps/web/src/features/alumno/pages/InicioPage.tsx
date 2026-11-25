import { Page } from '@/components/Page';
import { Card, CardContent } from '@/components/ui/card';
import { ThemeSelector } from '@/components/theme/ThemeSelector';
import { BotonSalir } from '@/features/auth/components/BotonSalir';
import { useSesion } from '@/features/auth/useSesion';

export function InicioPage() {
  const { usuario } = useSesion();

  if (!usuario) {
    return null;
  }

  return (
    <Page>
      <header className="flex flex-col gap-1">
        <p className="text-caption text-muted-foreground">Bienvenida</p>
        <h1 className="text-display">Hola, {usuario.nombre}</h1>
      </header>

      <Card>
        <CardContent className="pt-4">
          <p className="text-body text-muted-foreground">Tu profe te da el acceso a la app.</p>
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

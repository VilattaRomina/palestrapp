import { Page } from '@/components/Page';
import { EsqueletoFicha } from '@/components/Skeleton';
import { ThemeSelector } from '@/components/theme/ThemeSelector';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorBanner } from '@/components/ErrorBanner';
import { BotonSalir } from '@/features/auth/components/BotonSalir';
import { useSesion } from '@/features/auth/useSesion';
import { FichaTecnica } from '@/features/mediciones/components/FichaTecnica';
import { useMiEstado } from '../hooks/useMiEstado';
import { mensajeError } from '../lib/errores';

export function PerfilPage() {
  const { usuario } = useSesion();
  const estadoQuery = useMiEstado(usuario?.id);
  const alumnoId = estadoQuery.data?.id;

  if (!usuario) {
    return null;
  }

  return (
    <Page>
      <h1 className="text-display">Perfil</h1>

      <Card>
        <CardHeader>
          <CardTitle>Tu cuenta</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <p className="text-body font-medium">{usuario.nombre}</p>
          <p className="text-body text-muted-foreground">{usuario.email}</p>
          <p className="text-caption text-muted-foreground">Alumno</p>
        </CardContent>
      </Card>

      {estadoQuery.isPending ? (
        <EsqueletoFicha etiqueta="Cargando tu ficha técnica…" />
      ) : null}

      {estadoQuery.isError ? (
        <ErrorBanner message={mensajeError(estadoQuery.error)} />
      ) : null}

      {alumnoId ? <FichaTecnica alumnoId={alumnoId} /> : null}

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

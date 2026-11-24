import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function App() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4 text-foreground">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <p className="text-center text-caption font-medium tracking-brand-wide text-muted-foreground">
            BÍCEPS MENTAL
          </p>
          <CardTitle className="text-center tracking-brand">ESCALADA</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-body text-muted-foreground">
          Fase 0
        </CardContent>
      </Card>
    </main>
  );
}

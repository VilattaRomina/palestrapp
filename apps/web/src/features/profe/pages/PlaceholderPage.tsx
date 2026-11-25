import { Page } from '@/components/Page';
import { Card, CardContent } from '@/components/ui/card';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <Page>
      <h1 className="text-display">{title}</h1>

      <Card>
        <CardContent className="pt-4">
          <p className="text-body text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    </Page>
  );
}

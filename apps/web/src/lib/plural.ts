export function pluralizar(cantidad: number, singular: string, plural?: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : (plural ?? `${singular}s`)}`;
}

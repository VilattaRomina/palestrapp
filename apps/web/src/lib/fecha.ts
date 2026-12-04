function aDosDigitos(valor: number): string {
  return String(valor).padStart(2, '0');
}

export function hoyIso(): string {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${aDosDigitos(hoy.getMonth() + 1)}-${aDosDigitos(hoy.getDate())}`;
}

export function formatoFecha(iso: string): string {
  const partes = iso.split('-');

  if (partes.length !== 3) {
    return iso;
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

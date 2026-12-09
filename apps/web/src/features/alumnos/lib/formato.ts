const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'] as const;

function parseFecha(iso: string): { anio: number; mes: number; dia: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);

  if (!match) {
    return null;
  }

  return {
    anio: Number(match[1]),
    mes: Number(match[2]),
    dia: Number(match[3]),
  };
}

export function nombreCompleto(persona: { nombre: string; apellido?: string }): string {
  return [persona.nombre, persona.apellido]
    .map((parte) => parte?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
}

export function nombreConEmail(persona: {
  nombre: string;
  apellido?: string;
  email: string;
}): string {
  return `${nombreCompleto(persona)} · ${persona.email}`;
}

export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);

  if (partes.length === 0) {
    return '';
  }

  const primera = partes[0]?.[0] ?? '';
  const segunda = partes[1]?.[0] ?? '';

  return (primera + segunda).toUpperCase();
}

export function formatoFechaCorta(iso: string): string {
  const fecha = parseFecha(iso);

  if (!fecha) {
    return iso;
  }

  return `${String(fecha.dia).padStart(2, '0')}/${String(fecha.mes).padStart(2, '0')}`;
}

export function formatoFechaAsistencia(iso: string): string {
  const fecha = parseFecha(iso);

  if (!fecha) {
    return iso;
  }

  const date = new Date(Date.UTC(fecha.anio, fecha.mes - 1, fecha.dia));
  const dia = DIAS[date.getUTCDay()];

  return `${dia} ${formatoFechaCorta(iso)}`;
}

export function nombrePeriodo(periodo: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(periodo);

  if (!match) {
    return periodo;
  }

  const mes = Number(match[2]);
  const nombre = MESES[mes - 1];

  return nombre ?? periodo;
}

export function textoClasesRestantes(cantidad: number): string {
  return cantidad === 1 ? '1 clase restante' : `${cantidad} clases restantes`;
}

function aDosDigitos(valor: number): string {
  return String(valor).padStart(2, '0');
}

export function hoyIso(): string {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${aDosDigitos(hoy.getMonth() + 1)}-${aDosDigitos(hoy.getDate())}`;
}

export function mesActualPeriodo(): string {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${aDosDigitos(hoy.getMonth() + 1)}`;
}

export function textoEstadoPeriodo(estado: 'pagado' | 'pendiente' | null): string {
  if (estado === 'pagado') {
    return 'Pagado';
  }

  if (estado === 'pendiente') {
    return 'Pendiente';
  }

  return 'Sin pago';
}

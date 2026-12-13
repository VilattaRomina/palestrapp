import type {
  CategoriaEjercicio,
  EtiquetaRutina,
  MedidaEjercicio,
} from '@pale/shared';
import type {
  Ejercicio,
  RutinaDetalle,
  RutinaEjercicio,
  RutinaEjercicioInput,
  RutinaGrupoInput,
} from '@/services/types';

export type Metrica = 'repeticiones' | 'duracion';

export interface BorradorEjercicio {
  id: string;
  ejercicioId: string | null;
  nombreLibre?: string;
  ejercicioNombre: string;
  guardarEnBiblioteca?: boolean;
  categoria?: CategoriaEjercicio;
  medida?: MedidaEjercicio;
  series: number;
  metrica: Metrica;
  repeticiones?: number;
  duracionSegundos?: number;
  descansoSegundos?: number;
  notas?: string;
}

export interface BorradorGrupo {
  id: string;
  titulo: string;
  nota?: string;
  ejercicios: BorradorEjercicio[];
}

export function crearBorradorGrupo(titulo = 'Ejercicios'): BorradorGrupo {
  return {
    id: crypto.randomUUID(),
    titulo,
    ejercicios: [],
  };
}

export function crearBorradorEjercicio(ejercicio: Ejercicio): BorradorEjercicio {
  return {
    id: crypto.randomUUID(),
    ejercicioId: ejercicio.id,
    ejercicioNombre: ejercicio.nombre,
    series: 3,
    metrica: 'repeticiones',
    repeticiones: 10,
  };
}

export function crearBorradorLibre(
  nombre: string,
  categoria: CategoriaEjercicio = 'escalada',
  medida: MedidaEjercicio = 'repeticiones',
): BorradorEjercicio {
  return {
    id: crypto.randomUUID(),
    ejercicioId: null,
    nombreLibre: nombre,
    ejercicioNombre: nombre,
    guardarEnBiblioteca: true,
    categoria,
    medida,
    series: 3,
    metrica: 'repeticiones',
    repeticiones: 10,
  };
}

export function desdeRutinaEjercicio(item: RutinaEjercicio): BorradorEjercicio {
  return {
    id: item.id,
    ejercicioId: item.ejercicioId,
    ...(item.nombreLibre === undefined ? {} : { nombreLibre: item.nombreLibre }),
    ejercicioNombre: item.ejercicioNombre,
    ...(item.ejercicioId === null
      ? {
          guardarEnBiblioteca: false,
          categoria: 'escalada' as const,
          medida: 'repeticiones' as const,
        }
      : {}),
    series: item.series,
    metrica: item.duracionSegundos !== undefined ? 'duracion' : 'repeticiones',
    ...(item.repeticiones === undefined ? {} : { repeticiones: item.repeticiones }),
    ...(item.duracionSegundos === undefined
      ? {}
      : { duracionSegundos: item.duracionSegundos }),
    ...(item.descansoSegundos === undefined
      ? {}
      : { descansoSegundos: item.descansoSegundos }),
    ...(item.notas === undefined ? {} : { notas: item.notas }),
  };
}

export function desdeRutinaDetalle(detalle: RutinaDetalle): {
  nombre: string;
  alumnoId: string;
  etiqueta: EtiquetaRutina | null;
  grupos: BorradorGrupo[];
} {
  return {
    nombre: detalle.rutina.nombre,
    alumnoId: detalle.rutina.alumnoId,
    etiqueta: detalle.rutina.etiqueta,
    grupos: detalle.grupos.map((grupo) => ({
      id: grupo.id,
      titulo: grupo.titulo,
      ...(grupo.nota === undefined ? {} : { nota: grupo.nota }),
      ejercicios: detalle.ejercicios
        .filter((item) => item.grupoId === grupo.id)
        .map(desdeRutinaEjercicio),
    })),
  };
}

export function firmaRutina(
  nombre: string,
  alumnoId: string,
  etiqueta: EtiquetaRutina | null,
  grupos: BorradorGrupo[],
): string {
  return JSON.stringify([
    nombre,
    alumnoId,
    etiqueta ?? '',
    grupos.map((grupo) => [
      grupo.titulo,
      grupo.nota ?? '',
      grupo.ejercicios.map((item) => [
        item.ejercicioId ?? item.nombreLibre ?? item.ejercicioNombre,
        item.series,
        item.metrica,
        item.repeticiones ?? null,
        item.duracionSegundos ?? null,
        item.descansoSegundos ?? null,
        item.notas ?? '',
        item.guardarEnBiblioteca ?? false,
        item.categoria ?? '',
        item.medida ?? '',
      ]),
    ]),
  ]);
}

function aInput(item: BorradorEjercicio): RutinaEjercicioInput {
  const base = {
    series: item.series,
    ...(item.descansoSegundos === undefined
      ? {}
      : { descansoSegundos: item.descansoSegundos }),
    ...(item.notas && item.notas.trim().length > 0 ? { notas: item.notas.trim() } : {}),
  };

  const origen =
    item.ejercicioId === null
      ? {
          nombreLibre: (item.nombreLibre ?? item.ejercicioNombre).trim(),
          ...(item.guardarEnBiblioteca
            ? {
                guardarEnBiblioteca: true,
                categoria: item.categoria ?? 'escalada',
                medida: item.medida ?? 'repeticiones',
              }
            : {}),
        }
      : { ejercicioId: item.ejercicioId };

  return item.metrica === 'repeticiones'
    ? { ...base, ...origen, repeticiones: item.repeticiones ?? 0 }
    : { ...base, ...origen, duracionSegundos: item.duracionSegundos ?? 0 };
}

export function aInputGrupo(grupo: BorradorGrupo): RutinaGrupoInput {
  const nota = grupo.nota?.trim();

  return {
    titulo: grupo.titulo.trim(),
    ...(nota && nota.length > 0 ? { nota } : {}),
    ejercicios: grupo.ejercicios.map(aInput),
  };
}

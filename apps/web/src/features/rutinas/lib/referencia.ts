import type { CategoriaEjercicio, MedidaEjercicio } from '@pale/shared';
import type { ReferenciaEjercicio } from '@/services/referenciaEjerciciosService';

export const TODAS_LAS_CATEGORIAS = 'todas';

const ETIQUETAS_CATEGORIA: Record<string, string> = {
  strength: 'Fuerza',
  stretching: 'Estiramiento',
  plyometrics: 'Pliometría',
  strongman: 'Strongman',
  powerlifting: 'Powerlifting',
  cardio: 'Cardio',
  'olympic weightlifting': 'Halterofilia',
};

const ETIQUETAS_NIVEL: Record<string, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  expert: 'Avanzado',
};

export function etiquetaCategoriaReferencia(categoria: string): string {
  return ETIQUETAS_CATEGORIA[categoria] ?? categoria;
}

export function etiquetaNivelReferencia(nivel: string): string {
  return ETIQUETAS_NIVEL[nivel] ?? nivel;
}

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function inferirCategoriaEjercicio(
  referencia: ReferenciaEjercicio,
): CategoriaEjercicio {
  if (referencia.category === 'stretching') {
    return 'movilidad';
  }

  if (referencia.category === 'cardio') {
    return 'calentamiento';
  }

  if (referencia.primaryMuscles.includes('abdominals')) {
    return 'core';
  }

  return 'fuerza';
}

export function inferirMedidaEjercicio(referencia: ReferenciaEjercicio): MedidaEjercicio {
  return referencia.category === 'stretching' ? 'tiempo' : 'repeticiones';
}

export function existeEnBiblioteca(
  ejercicios: readonly { nombre: string; activo: boolean }[],
  nombre: string,
): boolean {
  const objetivo = normalizar(nombre);

  return ejercicios.some(
    (ejercicio) => ejercicio.activo && normalizar(ejercicio.nombre) === objetivo,
  );
}

export function categoriasReferencia(referencias: readonly ReferenciaEjercicio[]): string[] {
  return [...new Set(referencias.map((referencia) => referencia.category))].sort();
}

export function filtrarReferencias(
  referencias: readonly ReferenciaEjercicio[],
  busqueda: string,
  categoria: string,
): ReferenciaEjercicio[] {
  const consulta = normalizar(busqueda);

  return referencias.filter((referencia) => {
    if (categoria !== TODAS_LAS_CATEGORIAS && referencia.category !== categoria) {
      return false;
    }

    if (consulta.length === 0) {
      return true;
    }

    const campos = [
      referencia.name,
      referencia.category,
      referencia.equipment ?? '',
      ...referencia.primaryMuscles,
      ...referencia.secondaryMuscles,
    ];

    return campos.some((campo) => normalizar(campo).includes(consulta));
  });
}

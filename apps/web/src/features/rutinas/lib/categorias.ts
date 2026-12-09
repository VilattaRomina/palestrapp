import { CATEGORIAS_EJERCICIO, type CategoriaEjercicio, type MedidaEjercicio } from '@pale/shared';
import type { Ejercicio } from '@/services/types';

const ETIQUETAS_CATEGORIA: Record<CategoriaEjercicio, string> = {
  calentamiento: 'Calentamiento',
  escalada: 'Escalada en muro',
  hangboard: 'Hangboard',
  fuerza: 'Fuerza',
  core: 'Core',
  antagonistas: 'Antagonistas',
  movilidad: 'Movilidad',
  enfriamiento: 'Enfriamiento',
};

const ETIQUETAS_MEDIDA: Record<MedidaEjercicio, string> = {
  repeticiones: 'Repeticiones',
  tiempo: 'Tiempo',
};

export function etiquetaCategoria(categoria: CategoriaEjercicio): string {
  return ETIQUETAS_CATEGORIA[categoria];
}

export function etiquetaMedida(medida: MedidaEjercicio): string {
  return ETIQUETAS_MEDIDA[medida];
}

export interface GrupoCategoria {
  categoria: CategoriaEjercicio;
  etiqueta: string;
  ejercicios: Ejercicio[];
}

export function agruparPorCategoria(ejercicios: Ejercicio[]): GrupoCategoria[] {
  return CATEGORIAS_EJERCICIO.flatMap((categoria) => {
    const delGrupo = ejercicios.filter((ejercicio) => ejercicio.categoria === categoria);

    if (delGrupo.length === 0) {
      return [];
    }

    return [{ categoria, etiqueta: etiquetaCategoria(categoria), ejercicios: delGrupo }];
  });
}

export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function coincideBusqueda(nombre: string, busqueda: string): boolean {
  const termino = normalizarTexto(busqueda.trim());

  return termino.length === 0 || normalizarTexto(nombre).includes(termino);
}

import type { BorradorEjercicio, BorradorGrupo } from './borrador';

export function mover<T>(items: readonly T[], desde: number, hasta: number): T[] {
  if (
    desde === hasta ||
    desde < 0 ||
    hasta < 0 ||
    desde >= items.length ||
    hasta >= items.length
  ) {
    return [...items];
  }

  const copia = [...items];
  const [item] = copia.splice(desde, 1);

  if (item !== undefined) {
    copia.splice(hasta, 0, item);
  }

  return copia;
}

export function moverEjercicio(
  grupos: BorradorGrupo[],
  grupoId: string,
  desde: number,
  hasta: number,
): BorradorGrupo[] {
  return grupos.map((grupo) =>
    grupo.id === grupoId
      ? { ...grupo, ejercicios: mover(grupo.ejercicios, desde, hasta) }
      : grupo,
  );
}

export function moverEjercicioAGrupo(
  grupos: BorradorGrupo[],
  itemId: string,
  grupoDestinoId: string,
): BorradorGrupo[] {
  const item = grupos
    .flatMap((grupo) => grupo.ejercicios)
    .find((ejercicio) => ejercicio.id === itemId);

  if (!item) {
    return grupos;
  }

  const grupoOrigen = grupos.find((grupo) =>
    grupo.ejercicios.some((ejercicio) => ejercicio.id === itemId),
  );

  if (!grupoOrigen || grupoOrigen.id === grupoDestinoId) {
    return grupos;
  }

  return grupos.map((grupo) => {
    if (grupo.id === grupoOrigen.id) {
      return {
        ...grupo,
        ejercicios: grupo.ejercicios.filter((ejercicio) => ejercicio.id !== itemId),
      };
    }

    if (grupo.id === grupoDestinoId) {
      return { ...grupo, ejercicios: [...grupo.ejercicios, item] };
    }

    return grupo;
  });
}

export function quitarEjercicio(
  grupos: BorradorGrupo[],
  grupoId: string,
  itemId: string,
): BorradorGrupo[] {
  return grupos.map((grupo) =>
    grupo.id === grupoId
      ? {
          ...grupo,
          ejercicios: grupo.ejercicios.filter((ejercicio) => ejercicio.id !== itemId),
        }
      : grupo,
  );
}

export function eliminarGrupo(
  grupos: BorradorGrupo[],
  grupoId: string,
): BorradorGrupo[] {
  return grupos.filter((grupo) => grupo.id !== grupoId);
}

export function duplicarGrupo(grupo: BorradorGrupo): BorradorGrupo {
  const copiarEjercicio = (item: BorradorEjercicio): BorradorEjercicio => ({
    ...item,
    id: crypto.randomUUID(),
  });

  return {
    ...grupo,
    id: crypto.randomUUID(),
    titulo: `${grupo.titulo} (copia)`,
    ejercicios: grupo.ejercicios.map(copiarEjercicio),
  };
}

export function duplicarEjercicio(
  grupos: BorradorGrupo[],
  itemId: string,
): { grupos: BorradorGrupo[]; copiaId: string | null } {
  let copiaId: string | null = null;

  const resultado = grupos.map((grupo) => {
    const index = grupo.ejercicios.findIndex((item) => item.id === itemId);

    if (index < 0) {
      return grupo;
    }

    const original = grupo.ejercicios[index];

    if (!original) {
      return grupo;
    }

    const copia = { ...original, id: crypto.randomUUID() };
    copiaId = copia.id;
    const ejercicios = [...grupo.ejercicios];
    ejercicios.splice(index + 1, 0, copia);

    return { ...grupo, ejercicios };
  });

  return { grupos: resultado, copiaId };
}

export function contarEjercicios(grupos: BorradorGrupo[]): number {
  return grupos.reduce((total, grupo) => total + grupo.ejercicios.length, 0);
}

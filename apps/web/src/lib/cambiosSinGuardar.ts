import { useSyncExternalStore } from 'react';

const formulariosSucios = new Set<string>();
const suscriptores = new Set<() => void>();

function notificar(): void {
  for (const suscriptor of suscriptores) {
    suscriptor();
  }
}

function suscribir(suscriptor: () => void): () => void {
  suscriptores.add(suscriptor);

  return () => {
    suscriptores.delete(suscriptor);
  };
}

function leerSnapshot(): boolean {
  return formulariosSucios.size > 0;
}

function leerSnapshotServidor(): boolean {
  return false;
}

export function marcarCambiosSinGuardar(id: string, sucio: boolean): void {
  const estabaSucio = formulariosSucios.has(id);

  if (sucio === estabaSucio) {
    return;
  }

  if (sucio) {
    formulariosSucios.add(id);
  } else {
    formulariosSucios.delete(id);
  }

  notificar();
}

export function useHayCambiosSinGuardar(): boolean {
  return useSyncExternalStore(suscribir, leerSnapshot, leerSnapshotServidor);
}

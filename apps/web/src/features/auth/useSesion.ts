import { useContext } from 'react';
import { SesionContext, type SesionContextValue } from './sesion-context';

export function useSesion(): SesionContextValue {
  const contexto = useContext(SesionContext);

  if (!contexto) {
    throw new Error('useSesion debe usarse dentro de AuthProvider');
  }

  return contexto;
}

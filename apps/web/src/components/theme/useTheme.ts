import { useContext } from 'react';
import { ThemeContext, type ThemeContextValue } from './theme-context';

export function useTheme(): ThemeContextValue {
  const contexto = useContext(ThemeContext);

  if (!contexto) {
    throw new Error('useTheme debe usarse dentro de ThemeProvider');
  }

  return contexto;
}

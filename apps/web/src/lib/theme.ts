export type Theme = 'light' | 'dark' | 'system';

export type ResolvedTheme = Exclude<Theme, 'system'>;

const THEME_STORAGE_KEY = 'pale-theme';

export function getStoredTheme(): Theme {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);

    if (value === 'light' || value === 'dark' || value === 'system') {
      return value;
    }
  } catch {
    return 'system';
  }

  return 'system';
}

export function setStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    return;
  }
}

export function resolveTheme(theme: Theme, prefersDark: boolean): ResolvedTheme {
  if (theme !== 'system') {
    return theme;
  }

  return prefersDark ? 'dark' : 'light';
}

export function applyTheme(
  theme: Theme,
  prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches,
): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', resolveTheme(theme, prefersDark) === 'dark');
}

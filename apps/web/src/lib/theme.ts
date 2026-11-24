export type Theme = 'light' | 'dark' | 'system';

type ResolvedTheme = Exclude<Theme, 'system'>;

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme !== 'system') {
    return theme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', resolveTheme(theme) === 'dark');
}

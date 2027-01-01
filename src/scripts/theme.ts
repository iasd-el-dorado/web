export type ThemeMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'iasd-theme';

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

function getStoredMode(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isThemeMode(raw) ? raw : 'system';
  } catch {
    return 'system';
  }
}

function applyTheme(mode: ThemeMode): void {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'dark' || (mode === 'system' && prefersDark);
  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';
}

function syncButtons(mode: ThemeMode): void {
  document
    .querySelectorAll<HTMLButtonElement>('[data-theme-option]')
    .forEach((button) => {
      const active = button.dataset.themeOption === mode;
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
}

export function initThemeToggle(): void {
  const current = getStoredMode();
  applyTheme(current);
  syncButtons(current);

  document
    .querySelectorAll<HTMLButtonElement>('[data-theme-option]')
    .forEach((button) => {
      if (button.dataset.themeBound === 'true') return;
      button.dataset.themeBound = 'true';
      button.addEventListener('click', () => {
        const next = button.dataset.themeOption;
        if (!isThemeMode(next)) return;
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Ignorar errores de almacenamiento restringido.
        }
        applyTheme(next);
        syncButtons(next);
      });
    });

  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', () => {
    const stored = getStoredMode();
    if (stored === 'system') {
      applyTheme('system');
      syncButtons('system');
    }
  });
}

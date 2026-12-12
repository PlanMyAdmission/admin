export const THEMES = ['dark', 'light', 'warm'] as const;

export type Theme = (typeof THEMES)[number];

export type ThemeChoice = Theme | 'system';

const STORAGE_KEY = 'pma-admin-theme';

const SWITCHING_ATTRIBUTE = 'data-theme-switching';

type ThemeSettings = {
  storageKey: string;
  themes: readonly string[];
};

const SETTINGS: ThemeSettings = {
  storageKey: STORAGE_KEY,
  themes: THEMES,
};

function applyTheme({ storageKey, themes }: ThemeSettings, choice?: string) {
  let wanted: string | null = choice ?? null;
  if (choice === undefined) {
    try {
      wanted = window.localStorage.getItem(storageKey);
    } catch {
      wanted = null;
    }
  }
  const theme =
    wanted !== null && themes.includes(wanted)
      ? wanted
      : window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  const ground = window
    .getComputedStyle(root)
    .getPropertyValue('--color-bg-deep')
    .trim();
  if (!ground) return;
  let meta = document.head.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
  }
  meta.content = ground;
}

export const THEME_BOOT_SCRIPT = `(${applyTheme.toString()})(${JSON.stringify(SETTINGS)})`;

function isTheme(value: string | null): value is Theme {
  return value !== null && (THEMES as readonly string[]).includes(value);
}

let unsavedChoice: ThemeChoice = 'system';

export function storedThemeChoice(): ThemeChoice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isTheme(value) ? value : 'system';
  } catch {
    return unsavedChoice;
  }
}

const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function applyWithoutTransitions(choice: ThemeChoice) {
  const root = document.documentElement;
  root.setAttribute(SWITCHING_ATTRIBUTE, '');
  applyTheme(SETTINGS, choice);
  window.getComputedStyle(root).getPropertyValue('color');
  window.requestAnimationFrame(() => root.removeAttribute(SWITCHING_ATTRIBUTE));
}

export function applyThemeChoice() {
  applyTheme(SETTINGS, storedThemeChoice());
}

function persist(choice: ThemeChoice) {
  try {
    if (choice === 'system') window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    return;
  }
}

export function chooseTheme(choice: ThemeChoice) {
  unsavedChoice = choice;
  persist(choice);
  applyWithoutTransitions(choice);
  notify();
}

export function subscribeThemeChoice(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function watchThemeSources() {
  const scheme = window.matchMedia('(prefers-color-scheme: light)');
  const onScheme = () => {
    const choice = storedThemeChoice();
    if (choice === 'system') applyWithoutTransitions(choice);
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    applyWithoutTransitions(storedThemeChoice());
    notify();
  };
  scheme.addEventListener('change', onScheme);
  window.addEventListener('storage', onStorage);
  return () => {
    scheme.removeEventListener('change', onScheme);
    window.removeEventListener('storage', onStorage);
  };
}

export function watchAppliedTheme(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => observer.disconnect();
}

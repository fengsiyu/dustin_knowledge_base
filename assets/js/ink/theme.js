const root = document.documentElement;
const STORAGE_KEY = 'aerial-notes-theme';
const PAGE_COLORS = {
  dark: '#0d100f',
  light: '#f3efe6',
};

export function getStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch (error) {
    return null;
  }
}

export function getTheme() {
  return root.dataset.theme === 'light' ? 'light' : 'dark';
}

export function otherTheme(theme) {
  return theme === 'dark' ? 'light' : 'dark';
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch (error) {
    // The page still works when storage is blocked.
  }
}

export function applyTheme(theme) {
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.setAttribute('content', PAGE_COLORS[theme]);
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.setAttribute('aria-label', theme === 'dark' ? '切换到亮色主题' : '切换到暗色主题');
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  });
}

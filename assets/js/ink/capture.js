import html2canvas from 'html2canvas';

const BACKGROUND = {
  light: '#f3efe6',
  dark: '#0d100f',
};

const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches;

export function renderScale() {
  const cap = isCoarsePointer() ? 1.5 : 2;
  return Math.min(window.devicePixelRatio || 1, cap);
}

export function documentSize() {
  const element = document.documentElement;
  return {
    width: element.clientWidth,
    height: Math.max(element.scrollHeight, element.clientHeight),
  };
}

export function layoutKey(scale) {
  const { width, height } = documentSize();
  return `${width}x${height}@${scale}`;
}

export async function capturePage(theme, scale, maxTextureSize) {
  const startedAt = performance.now();
  const key = layoutKey(scale);
  const { width, height } = documentSize();
  if (width < 1 || height < 1) throw new Error('The page has no capturable dimensions');

  const safeScale = Math.min(scale, maxTextureSize / width, maxTextureSize / height);
  const canvas = await html2canvas(document.body, {
    scale: safeScale,
    backgroundColor: BACKGROUND[theme],
    x: 0,
    y: 0,
    width,
    height,
    scrollX: 0,
    scrollY: 0,
    windowWidth: width,
    windowHeight: document.documentElement.clientHeight,
    logging: false,
    useCORS: true,
    onclone(doc) {
      const clonedRoot = doc.documentElement;
      clonedRoot.classList.remove('theme-fade');
      clonedRoot.classList.add('ink-snapshot');
      clonedRoot.style.removeProperty('--theme-fade');
      clonedRoot.dataset.theme = theme;
      clonedRoot.style.colorScheme = theme;

      doc.querySelectorAll('[data-ink-live]').forEach((element) => {
        element.style.visibility = 'hidden';
      });

      // html2canvas cannot safely snapshot live color transitions. Freeze the cloned
      // document at its final theme values before rasterization starts.
      const freeze = doc.createElement('style');
      freeze.textContent = `
        html.ink-snapshot,
        html.ink-snapshot *,
        html.ink-snapshot *::before,
        html.ink-snapshot *::after {
          animation: none !important;
          transition: none !important;
          caret-color: transparent !important;
          scroll-behavior: auto !important;
        }
        html.ink-snapshot .ink-canvas { display: none !important; }
      `;
      doc.head.appendChild(freeze);
    },
  });

  return { theme, canvas, scale: safeScale, key, ms: performance.now() - startedAt };
}

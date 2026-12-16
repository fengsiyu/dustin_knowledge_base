import { InkTransition } from './ink-transition.js';

const toggle = document.querySelector('[data-theme-toggle]');

if (toggle) {
  toggle.setAttribute('data-ink-live', '');

  const canvas = document.createElement('canvas');
  canvas.className = 'ink-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('data-html2canvas-ignore', '');
  document.body.appendChild(canvas);

  const forceCss = new URLSearchParams(window.location.search).get('gl') === '0';
  const ink = new InkTransition(canvas, toggle, { webgl: !forceCss });
  window.AerialInkTransition = ink;
}

import gsap from 'gsap';
import { capturePage, layoutKey, renderScale } from './capture.js';
import { inkParams, SPREAD } from './params.js';
import { InkRenderer } from './renderer.js';
import { applyTheme, getTheme, otherTheme, saveTheme } from './theme.js';

const EASE = 'power3.out';
const FADE_OUT = 0.15;
const RESIZE_DEBOUNCE_MS = 250;
const CSS_FADE_S = 0.45;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export class InkTransition {
  constructor(canvas, toggleButton, options = {}) {
    this.canvas = canvas;
    this.toggleButton = toggleButton;
    this.state = { progress: 0, time: 0 };
    this.tween = null;
    this.fade = null;
    this.frame = null;
    this.cssFadeTimer = 0;
    this.captureGen = 0;
    this.capturing = false;
    this.captureQueued = false;
    this.resizeTimer = 0;
    this.pendingToggle = null;
    this.events = new AbortController();
    this.resizeObserver = null;
    this.mutationObserver = null;
    this.disposed = false;
    this.fontsReady = false;

    this.renderer = options.webgl === false ? null : InkRenderer.create(canvas);
    document.documentElement.dataset.ink = this.renderer ? 'webgl' : 'css';

    reducedMotion.addEventListener(
      'change',
      () => {
        if (reducedMotion.matches) {
          this.cancel();
          window.clearTimeout(this.cssFadeTimer);
          document.documentElement.classList.remove('theme-fade');
          applyTheme(getTheme());
        }
        this.invalidate();
      },
      { signal: this.events.signal },
    );

    if (!this.renderer) return;

    this.renderer.resize(renderScale());
    this.renderer.watchContext(
      () => {
        this.captureGen += 1;
        this.captureQueued = true;
        this.cancel();
        applyTheme(getTheme());
      },
      () => this.invalidate(),
      this.events.signal,
    );

    window.addEventListener(
      'resize',
      () => {
        this.renderer?.resize(renderScale());
        if (this.frame) this.draw();
        this.invalidate();
      },
      { signal: this.events.signal },
    );

    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => this.invalidate());
      this.resizeObserver.observe(document.body);
    }

    if (options.observeChanges !== false) {
      this.mutationObserver = new MutationObserver((records) => {
        if (this.capturePaused) {
          this.captureQueued = true;
          return;
        }
        if (records.some(affectsCapture)) this.invalidate();
      });
      this.mutationObserver.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: [
          'class',
          'style',
          'hidden',
          'src',
          'srcset',
          'sizes',
          'width',
          'height',
          'open',
          'value',
          'checked',
          'disabled',
        ],
      });

      const onContentChange = (event) => {
        if (!isCaptureIgnored(event.target)) this.invalidate();
      };
      document.body.addEventListener('input', onContentChange, {
        capture: true,
        signal: this.events.signal,
      });
      document.body.addEventListener('change', onContentChange, {
        capture: true,
        signal: this.events.signal,
      });
      document.body.addEventListener(
        'load',
        (event) => {
          if (event.target instanceof HTMLImageElement && !isCaptureIgnored(event.target)) {
            this.invalidate();
          }
        },
        { capture: true, signal: this.events.signal },
      );
    }

    document.fonts.addEventListener('loadingdone', () => this.invalidate(), {
      signal: this.events.signal,
    });
    document.fonts.ready.then(() => {
      if (this.disposed) return;
      this.fontsReady = true;
      this.invalidate();
    });
  }

  get isWebGL() {
    return this.renderer !== null && !this.renderer.isLost;
  }

  get isAnimating() {
    return this.frame !== null;
  }

  get capturePaused() {
    return document.body.classList.contains('lathe-flight-open');
  }

  invalidate() {
    if (this.disposed || !this.renderer) return;
    this.captureGen += 1;
    this.captureQueued = true;
    // html2canvas blocks the main thread while it rasterizes the full document.
    // Keep the existing snapshots during the fullscreen drone flight and refresh
    // them once the aircraft has returned, so takeoff and landing stay smooth.
    if (this.capturePaused) return;
    this.renderer.invalidate();
    this.scheduleCapture(RESIZE_DEBOUNCE_MS);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.captureGen += 1;
    this.captureQueued = false;
    this.events.abort();
    this.resizeObserver?.disconnect();
    this.mutationObserver?.disconnect();
    window.clearTimeout(this.resizeTimer);
    window.clearTimeout(this.cssFadeTimer);
    this.cancel();
    this.renderer?.dispose();
    document.documentElement.classList.remove('theme-fade');
    document.documentElement.style.removeProperty('--theme-fade');
    document.documentElement.classList.remove('ink-animating');
  }

  toggle(point) {
    if (this.disposed) return;
    const target = point || this.toggleCenter();
    const renderer = this.renderer;

    if (!renderer || reducedMotion.matches) {
      this.crossFade(otherTheme(getTheme()));
      return;
    }

    if (this.pendingToggle) {
      this.pendingToggle.point = target;
      return;
    }

    const request = { point: target };
    this.pendingToggle = request;
    this.toggleButton?.setAttribute('aria-busy', 'true');
    void this.prepareToggle(request);
  }

  async prepareToggle(request) {
    const ready = await this.ensureSnapshots();
    if (this.disposed || this.pendingToggle !== request) return;

    this.pendingToggle = null;
    this.toggleButton?.removeAttribute('aria-busy');
    if (ready) this.startToggle(request.point);
    else this.crossFade(otherTheme(getTheme()));
  }

  async ensureSnapshots() {
    const renderer = this.renderer;
    if (!renderer || renderer.isLost || reducedMotion.matches) return false;

    if (!this.fontsReady) {
      try {
        await document.fonts.ready;
      } catch (error) {
        // Capture can still proceed with fallback fonts.
      }
      if (this.disposed) return false;
      this.fontsReady = true;
      this.invalidate();
    }

    const startedAt = performance.now();
    while (
      !this.disposed &&
      this.renderer === renderer &&
      !renderer.isLost &&
      !reducedMotion.matches
    ) {
      const current = getTheme();
      const to = otherTheme(current);
      const ready = this.capturePaused
        ? renderer.hasSnapshot(current) && renderer.hasSnapshot(to)
        : renderer.hasValid(current, layoutKey(renderScale())) &&
          renderer.hasValid(to, layoutKey(renderScale()));

      if (ready && !this.capturing) return true;
      if (performance.now() - startedAt > 15000) return false;

      if (
        !this.capturing &&
        !this.capturePaused &&
        !this.frame &&
        !document.documentElement.classList.contains('theme-fade')
      ) {
        void this.captureAll();
      }
      await new Promise((resolve) => window.setTimeout(resolve, 60));
    }
    return false;
  }

  startToggle(point) {
    if (this.disposed) return;
    const current = getTheme();
    const to = otherTheme(current);
    const center = point || this.toggleCenter();
    const frameSeed = randomSeed();
    saveTheme(to);

    const renderer = this.renderer;
    const scale = renderScale();
    const key = layoutKey(scale);
    const interrupting = this.frame !== null;
    // Entering the immersive flight mode hides the scrollbar and reflows the page.
    // Its snapshots were valid a moment ago, so reuse them instead of paying for a
    // full-document capture while the drone is in the air.
    const snapshotsReady = renderer && this.capturePaused
      ? renderer.hasSnapshot(to) && (interrupting || renderer.hasSnapshot(current))
      : renderer?.hasValid(to, key) && (interrupting || renderer.hasValid(current, key));
    const canAnimate =
      renderer !== null &&
      !reducedMotion.matches &&
      !this.capturing &&
      !document.documentElement.classList.contains('theme-fade') &&
      snapshotsReady;

    if (!canAnimate || !renderer) {
      this.cancel();
      this.crossFade(to);
      if (this.capturing) this.invalidate();
      else if (renderer && !reducedMotion.matches) this.scheduleCapture(0);
      return;
    }

    let from = current;
    if (interrupting) {
      this.tween?.kill();
      this.fade?.kill();
      this.tween = null;
      this.fade = null;
      renderer.resize(scale);
      const frozen = this.currentFrame();
      try {
        if (frozen && renderer.freeze(frozen)) from = 'composite';
      } catch (error) {
        console.warn('[ink] could not freeze the previous frame', error);
      }
      if (from !== 'composite' && !renderer.hasValid(current, key)) {
        this.cancel();
        this.crossFade(to);
        return;
      }
    }

    const maxDist = farthestCorner(center);
    const duration = inkParams.duration;
    this.frame = {
      from,
      to,
      center,
      maxDist,
      seed: frameSeed,
      duration,
    };
    this.state.progress = 0;
    this.state.time = 0;

    renderer.resize(scale);
    if (!this.draw()) {
      this.cancel();
      this.crossFade(to);
      return;
    }

    gsap.set(renderer.canvas, { opacity: 1 });
    renderer.canvas.classList.add('is-active');
    document.documentElement.classList.add('ink-animating');
    applyTheme(to);

    this.tween = gsap.to(this.state, {
      progress: 1,
      duration,
      ease: EASE,
      onUpdate: () => {
        this.state.time = this.tween?.time() || 0;
        if (!this.draw()) {
          this.cancel();
          applyTheme(getTheme());
        }
      },
      onComplete: () => this.finish(),
    });
    this.tween.timeScale(inkParams.timeScale);
  }

  currentFrame() {
    if (!this.frame) return null;
    const { progress, time } = this.state;
    const { maxDist, duration } = this.frame;
    const linear = Math.min(1, time / duration);
    const ramp = Math.max(0, (linear - SPREAD.cleanupFrom) / (1 - SPREAD.cleanupFrom));
    const cleanup =
      ramp ** SPREAD.cleanupPow * maxDist * SPREAD.cleanupReach +
      Math.max(0, (linear - 0.97) / 0.03) * maxDist;
    return {
      ...this.frame,
      progress,
      linear,
      time,
      radius: progress * maxDist * SPREAD.growth,
      cleanup,
    };
  }

  draw() {
    const frame = this.currentFrame();
    return Boolean(this.renderer && frame && this.renderer.draw(frame));
  }

  finish() {
    const canvas = this.renderer?.canvas;
    this.tween = null;
    if (!canvas) return;
    this.fade = gsap
      .to(canvas, {
        opacity: 0,
        duration: FADE_OUT,
        ease: 'none',
        onComplete: () => this.hide(),
      })
      .timeScale(inkParams.timeScale);
  }

  hide() {
    this.fade = null;
    this.frame = null;
    this.canvas.classList.remove('is-active');
    document.documentElement.classList.remove('ink-animating');
    if (this.captureQueued) this.scheduleCapture(0);
  }

  cancel() {
    if (!this.frame) return;
    this.tween?.kill();
    this.fade?.kill();
    this.tween = null;
    this.hide();
  }

  crossFade(to) {
    const root = document.documentElement;
    window.clearTimeout(this.cssFadeTimer);
    if (reducedMotion.matches) {
      root.classList.remove('theme-fade');
      root.style.removeProperty('--theme-fade');
      applyTheme(to);
      return;
    }

    root.classList.add('theme-fade');
    root.style.setProperty('--theme-fade', `${CSS_FADE_S}s`);
    applyTheme(to);
    this.cssFadeTimer = window.setTimeout(() => {
      root.classList.remove('theme-fade');
      root.style.removeProperty('--theme-fade');
      if (this.captureQueued) this.scheduleCapture(0);
    }, CSS_FADE_S * 1000 + 50);
  }

  toggleCenter() {
    const rect = this.toggleButton?.getBoundingClientRect();
    if (!rect) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  scheduleCapture(delay) {
    if (this.disposed) return;
    window.clearTimeout(this.resizeTimer);
    if (this.capturePaused) {
      this.captureQueued = true;
      return;
    }
    this.resizeTimer = window.setTimeout(() => void this.captureAll(), delay);
  }

  async captureAll() {
    const renderer = this.renderer;
    if (this.disposed || !this.fontsReady || !renderer || renderer.isLost || reducedMotion.matches) {
      return;
    }
    if (this.capturePaused) {
      this.captureQueued = true;
      return;
    }
    if (
      this.capturing ||
      this.frame ||
      document.documentElement.classList.contains('theme-fade')
    ) {
      this.captureQueued = true;
      return;
    }

    const scale = renderScale();
    const key = layoutKey(scale);
    const current = getTheme();
    const themes = [current, otherTheme(current)].filter(
      (theme) => !renderer.hasValid(theme, key),
    );
    this.captureQueued = false;
    if (themes.length === 0) return;

    const generation = ++this.captureGen;
    this.capturing = true;
    try {
      for (const theme of themes) {
        const snapshot = await capturePage(theme, scale, renderer.maxTextureSize);
        if (
          this.disposed ||
          renderer.isLost ||
          reducedMotion.matches ||
          generation !== this.captureGen
        ) {
          if (!this.disposed) this.captureQueued = true;
          break;
        }
        if (snapshot.key !== layoutKey(renderScale())) {
          this.captureQueued = true;
          renderer.invalidate();
          break;
        }
        renderer.upload(snapshot);
      }
    } catch (error) {
      console.error('[ink] snapshot capture failed', error);
    } finally {
      this.capturing = false;
    }

    if (this.captureQueued && !this.disposed && !renderer.isLost && !reducedMotion.matches) {
      this.scheduleCapture(RESIZE_DEBOUNCE_MS);
    }
  }
}

function isCaptureIgnored(node) {
  const element = node instanceof Element ? node : node.parentElement;
  if (!element) return false;
  if (element.closest('[data-html2canvas-ignore], [data-ink-live], .html2canvas-container, boundtest')) {
    return true;
  }
  return element instanceof HTMLElement && !element.isConnected && element.style.visibility === 'hidden';
}

function affectsCapture(record) {
  if (!record.target.isConnected || isCaptureIgnored(record.target)) return false;
  if (record.type !== 'childList') return true;
  return [...record.addedNodes, ...record.removedNodes].some(
    (node) => !isCaptureIgnored(node),
  );
}

function farthestCorner(point) {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  return (
    Math.max(
      Math.hypot(point.x, point.y),
      Math.hypot(width - point.x, point.y),
      Math.hypot(point.x, height - point.y),
      Math.hypot(width - point.x, height - point.y),
    ) + 4
  );
}

function randomSeed() {
  return {
    x: Math.random() * 64 - 32,
    y: Math.random() * 64 - 32,
    angle: Math.random() * Math.PI * 2,
  };
}

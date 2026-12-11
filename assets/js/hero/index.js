import { createDroneStage } from "./drone.js";
import { BlueprintStage } from "./blueprint.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smooth = (value) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (value) => {
  const t = clamp(value, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

const LIFT_DELAY = 160;
const LIFT_TIME = 2100;
const LAND_TIME = 1990;
const RETRACT_TIME = 2270;
const ROTOR_STOP_LEVEL = 0.006;

function canUseWebGL2() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch (_) {
    return false;
  }
}

function splitWindText(root) {
  const targets = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!node.textContent) return;
    const fragment = document.createDocumentFragment();
    Array.from(node.textContent).forEach((character) => {
      if (/\s/.test(character)) {
        fragment.appendChild(document.createTextNode(character));
        return;
      }
      const span = document.createElement("span");
      span.className = "wind-ch";
      span.textContent = character;
      fragment.appendChild(span);
      targets.push({ element: span, seed: Math.random() * 6.28 });
    });
    node.replaceWith(fragment);
  });
  return targets;
}

async function boot() {
  const hero = document.querySelector("[data-lathe-hero]");
  if (!hero) return;
  const visual = hero.querySelector("[data-lathe-visual]");
  const copy = hero.querySelector(".hero-copy");
  const fallback = visual?.querySelector("[data-lathe-fallback]");
  const loader = visual?.querySelector("[data-lathe-loading]");
  const hint = visual?.querySelector("[data-lathe-hint]");
  const exitButton = visual?.querySelector("[data-lathe-exit]");
  const flightHelp = visual?.querySelector("[data-lathe-flight-help]");
  if (!visual || !copy) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canUseWebGL2()) {
    visual.classList.add("lathe-unavailable");
    if (loader) loader.textContent = "STATIC BLUEPRINT / WEBGL2 UNAVAILABLE";
    return;
  }

  const assets = new URL(visual.dataset.assets || "assets/hero/lathe/", document.baseURI);
  let meta;
  try {
    meta = await fetch(new URL("drone.json", assets)).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    });
  } catch (error) {
    visual.classList.add("lathe-unavailable");
    if (loader) loader.textContent = "STATIC BLUEPRINT / ASSET ERROR";
    return;
  }

  let droneCanvas = visual.querySelector(".lathe-drone-canvas");
  let blueprintCanvas = visual.querySelector(".lathe-blueprint-canvas");
  if (!droneCanvas) {
    droneCanvas = document.createElement("canvas");
    droneCanvas.className = "lathe-drone-canvas";
    droneCanvas.setAttribute("aria-hidden", "true");
    droneCanvas.setAttribute("data-html2canvas-ignore", "");
    visual.prepend(droneCanvas);
  }
  if (!blueprintCanvas) {
    blueprintCanvas = document.createElement("canvas");
    blueprintCanvas.className = "lathe-blueprint-canvas";
    blueprintCanvas.setAttribute("aria-hidden", "true");
    blueprintCanvas.setAttribute("data-html2canvas-ignore", "");
    visual.insertBefore(blueprintCanvas, droneCanvas.nextSibling);
  }

  const blueprint = new BlueprintStage(blueprintCanvas, meta);
  const bladePts = meta.meta?.bladePts || [];
  const bladeR = Math.max(...bladePts.map(([x, y]) => Math.hypot(x, y))) * (7.6 / 1935);
  let stage;
  try {
    stage = await createDroneStage({
      canvas: droneCanvas,
      modelUrl: new URL("drone_built.glb", assets).href,
      seamUrl: new URL("seam_sdf.png", assets).href,
      bladeR,
      reducedMotion,
    });
  } catch (error) {
    console.error("Lathe drone failed to load", error);
    visual.classList.add("lathe-unavailable");
    if (loader) loader.textContent = "STATIC BLUEPRINT / 3D LOAD FAILED";
    return;
  }

  visual.classList.add("lathe-ready");
  loader?.classList.add("is-hidden");
  fallback?.setAttribute("aria-hidden", "true");
  visual.setAttribute("tabindex", reducedMotion ? "-1" : "0");
  visual.setAttribute("role", "button");
  visual.setAttribute("aria-label", reducedMotion ? "无人机蓝图静态图" : "打开无人机三维蓝图交互");

  const windTargets = reducedMotion ? [] : splitWindText(copy.querySelector("h1"));
  if (hint && window.matchMedia("(pointer: coarse)").matches) {
    hint.textContent = "TOUCH · REVEAL / TAP · FLY";
  }
  if (flightHelp && window.matchMedia("(pointer: coarse)").matches) {
    flightHelp.textContent = "DRAG TO YAW · TAP TO LAND";
  }
  const state = {
    width: 1,
    height: 1,
    fixed: false,
    phase: "idle",
    progress: 0,
    reveal: 0,
    revealStart: performance.now() + 180,
    pointer: { x: -9999, y: -9999, nx: 0, ny: 0, inside: false, screenX: 0, screenY: 0 },
    press: null,
    dragging: false,
    lastX: 0,
    lastFrame: performance.now(),
    openAt: 0,
    liftAt: 0,
    liftStart: 0,
    landAt: 0,
    stopAt: 0,
    retractAt: 0,
    progressAtClose: 0,
    homeRect: null,
    viewportPointer: { inside: false },
  };

  function rectSize() {
    if (state.fixed) {
      return { width: window.innerWidth, height: window.innerHeight };
    }
    const rect = visual.getBoundingClientRect();
    return { width: Math.max(1, rect.width), height: Math.max(1, rect.height) };
  }

  function resize() {
    const size = rectSize();
    state.width = size.width;
    state.height = size.height;
    blueprint.resize(size.width, size.height);
    stage.setSize(size.width, size.height, state.fixed);
    if (state.fixed) measureWindTargets();
  }

  function measureWindTargets() {
    if (!state.fixed) return;
    windTargets.forEach((target) => {
      const rect = target.element.getBoundingClientRect();
      target.cx = rect.left + rect.width * 0.5;
      target.cy = rect.top + rect.height * 0.5;
    });
  }

  function setPointerFromEvent(event) {
    const rect = visual.getBoundingClientRect();
    const localX = event.clientX - rect.left;
    const localY = event.clientY - rect.top;
    state.pointer.screenX = event.clientX;
    state.pointer.screenY = event.clientY;
    state.pointer.x = localX;
    state.pointer.y = localY;
    state.pointer.nx = (localX / rect.width) * 2 - 1;
    state.pointer.ny = (localY / rect.height) * 2 - 1;
    state.pointer.inside = localX >= 0 && localY >= 0 && localX <= rect.width && localY <= rect.height;
    blueprint.setPointer(localX, localY, state.pointer.inside);
  }

  function openFlight(x, y) {
    if (reducedMotion || state.fixed) return;
    const homeRect = visual.getBoundingClientRect();
    const now = performance.now();
    state.fixed = true;
    state.phase = "spinup";
    state.progress = 0;
    state.openAt = now;
    state.liftAt = now + LIFT_DELAY;
    state.liftStart = 0;
    state.landAt = 0;
    state.stopAt = 0;
    state.retractAt = 0;
    state.homeRect = {
      left: homeRect.left,
      top: homeRect.top,
      right: homeRect.right,
      bottom: homeRect.bottom,
      width: homeRect.width,
      height: homeRect.height,
    };
    hero.classList.add("is-flying");
    hero.classList.remove("is-returning");
    visual.classList.add("is-flying");
    visual.classList.remove("is-landing", "is-retracting");
    visual.style.removeProperty("--lathe-retract-x");
    visual.style.removeProperty("--lathe-retract-y");
    visual.style.removeProperty("--lathe-retract-scale");
    document.body.classList.add("lathe-flight-open");
    stage.setSpin(true);
    exitButton?.setAttribute("aria-hidden", "false");
    exitButton?.setAttribute("tabindex", "0");
    requestAnimationFrame(() => {
      state.pointer.screenX = x;
      state.pointer.screenY = y;
      state.pointer.x = x;
      state.pointer.y = y;
      state.pointer.nx = (x / window.innerWidth) * 2 - 1;
      state.pointer.ny = (y / window.innerHeight) * 2 - 1;
      state.pointer.inside = true;
      resize();
      blueprint.setPointer(x, y, true);
      blueprint.setFull(true);
    });
  }

  function closeFlight() {
    if (!state.fixed || !["spinup", "lifting", "flying"].includes(state.phase)) return;
    state.phase = "landing";
    state.progressAtClose = state.progress;
    state.landAt = performance.now();
    state.dragging = false;
    visual.classList.add("is-landing");
    visual.classList.remove("is-dragging");
  }

  function beginRetract(now) {
    const rect = state.homeRect || visual.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const scale = clamp(Math.min(rect.width / viewportWidth, rect.height / viewportHeight), 0.05, 1);
    const centerX = rect.left + rect.width * 0.5;
    const centerY = rect.top + rect.height * 0.5;
    const translateX = centerX - viewportWidth * 0.5;
    const translateY = centerY - viewportHeight * 0.5;
    visual.style.setProperty("--lathe-retract-x", `${translateX.toFixed(1)}px`);
    visual.style.setProperty("--lathe-retract-y", `${translateY.toFixed(1)}px`);
    visual.style.setProperty("--lathe-retract-scale", scale.toFixed(4));
    visual.classList.add("is-retracting");
    visual.classList.remove("is-landing");
    hero.classList.remove("is-flying");
    hero.classList.add("is-returning");
    state.phase = "retracting";
    state.retractAt = now;
  }

  function finishRetract() {
    state.fixed = false;
    state.phase = "idle";
    state.progress = 0;
    hero.classList.remove("is-flying", "is-returning");
    visual.classList.remove("is-flying", "is-landing", "is-retracting", "is-dragging");
    visual.style.removeProperty("--lathe-retract-x");
    visual.style.removeProperty("--lathe-retract-y");
    visual.style.removeProperty("--lathe-retract-scale");
    document.body.classList.remove("lathe-flight-open");
    exitButton?.setAttribute("aria-hidden", "true");
    exitButton?.setAttribute("tabindex", "-1");
    blueprint.setFull(false);
    resize();
  }

  function updateWind(now) {
    if (!windTargets.length) return;
    const active = state.fixed && state.progress > 0.18;
    const power = smooth(clamp((state.progress - 0.12) / 0.6, 0, 1));
    windTargets.forEach((target) => {
      const { element, seed } = target;
      if (!active || power <= 0.01) {
        if (target.windApplied) {
          element.style.transform = "";
          target.windApplied = false;
        }
        return;
      }
      if (target.cx === undefined) return;
      const cx = target.cx;
      const cy = target.cy;
      const dx = cx - state.pointer.screenX;
      const dy = cy - state.pointer.screenY;
      const distance = Math.hypot(dx, dy);
      const influence = clamp(1 - distance / 280, 0, 1) * power;
      const wave = Math.sin(now * 0.013 + seed) * 0.55 + Math.sin(now * 0.027 + seed * 2.1) * 0.22;
      const angle = Math.atan2(dy, dx);
      const lift = influence * (5 + 9 * Math.abs(wave));
      element.style.transform = `translate(${Math.cos(angle) * lift + wave * 2.2}px, ${Math.sin(angle) * lift - influence * 6}px) rotate(${wave * influence * 7}deg)`;
      target.windApplied = true;
    });
  }

  function frame(now) {
    const dt = Math.min(0.1, Math.max(0.001, (now - state.lastFrame) / 1000));
    state.lastFrame = now;
    const revealTarget = reducedMotion ? 1 : 1;
    if (!reducedMotion) {
      state.reveal = clamp((now - state.revealStart) / 1500, 0, revealTarget);
    } else {
      state.reveal = 1;
    }
    if (state.phase === "spinup" && now >= state.liftAt) {
      state.phase = "lifting";
      state.liftStart = now;
    }
    if (state.phase === "lifting") {
      const lift = clamp((now - state.liftStart) / LIFT_TIME, 0, 1);
      state.progress = easeInOutCubic(lift);
      if (lift >= 1) {
        state.progress = 1;
        state.phase = "flying";
      }
    } else if (state.phase === "landing") {
      const land = clamp((now - state.landAt) / LAND_TIME, 0, 1);
      state.progress = state.progressAtClose * (1 - easeInOutCubic(land));
      if (land >= 0.96 || state.progress <= 0.04) {
        state.progress = 0;
        state.stopAt = now;
        state.phase = "stopping";
        stage.setSpin(false, now);
      }
    } else if (state.phase === "stopping") {
      state.progress = 0;
      if (now - state.stopAt >= 300 && stage.rotorLevel < ROTOR_STOP_LEVEL) {
        beginRetract(now);
      }
    } else if (state.phase === "retracting") {
      state.progress = 0;
      if (now - state.retractAt >= RETRACT_TIME) finishRetract();
    } else if (!state.fixed) {
      state.progress = 0;
    }

    blueprint.update(dt, state.reveal, { reducedMotion });
    stage.update(dt, now, {
      progress: state.progress,
      pointer: state.fixed ? state.pointer : { nx: 0, ny: 0 },
      yawOffset: state.dragging ? 0 : 0,
      dragging: state.dragging,
      reduced: reducedMotion,
    });
    updateWind(now);
    requestAnimationFrame(frame);
  }

  visual.addEventListener("pointermove", (event) => {
    setPointerFromEvent(event);
    if (["lifting", "flying"].includes(state.phase) && state.dragging) {
      const delta = event.clientX - state.lastX;
      state.lastX = event.clientX;
      stage.addYawVelocity(delta * 0.0028);
    }
  }, { passive: true });

  visual.addEventListener("pointerleave", () => {
    if (state.fixed) return;
    state.pointer.inside = false;
    blueprint.setPointer(state.pointer.x, state.pointer.y, false);
  });

  visual.addEventListener("pointerdown", (event) => {
    if (event.target.closest("a, button")) return;
    state.press = { x: event.clientX, y: event.clientY };
    if (["lifting", "flying"].includes(state.phase)) {
      state.dragging = true;
      state.lastX = event.clientX;
      visual.classList.add("is-dragging");
    }
    try {
      visual.setPointerCapture(event.pointerId);
    } catch (_) {}
  });

  window.addEventListener("pointerup", (event) => {
    const press = state.press;
    state.press = null;
    state.dragging = false;
    visual.classList.remove("is-dragging");
    if (!press || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 7) return;
    if (event.target.closest("a, button") && event.target !== exitButton) return;
    if (!state.fixed) openFlight(event.clientX, event.clientY);
    else closeFlight();
  });

  visual.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (event.target.closest("a, button")) return;
    event.preventDefault();
    if (state.fixed) closeFlight();
    else openFlight(visual.getBoundingClientRect().x + state.width * 0.5, visual.getBoundingClientRect().y + state.height * 0.5);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.fixed) closeFlight();
  });

  exitButton?.addEventListener("click", (event) => {
    event.stopPropagation();
    closeFlight();
  });

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    state.lastFrame = performance.now();
  });

  resize();
  stage.setSpin(false, performance.now() - 1000);
  window.LatheDrone = {
    open: (x = window.innerWidth / 2, y = window.innerHeight / 2) => openFlight(x, y),
    close: closeFlight,
    stage,
    blueprint,
    meta,
  };

  if (reducedMotion) {
    const renderStatic = () => {
      blueprint.update(1 / 60, 1, { reducedMotion: true });
      stage.update(1 / 60, performance.now(), { progress: 0, spin: 0, reduced: true });
    };
    renderStatic();
    window.addEventListener("resize", renderStatic);
    if ("MutationObserver" in window) {
      new MutationObserver(renderStatic).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }
    return;
  }

  requestAnimationFrame(frame);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}

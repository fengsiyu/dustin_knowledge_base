const WORLD_TO_GRID = 7.6 / 1935;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smooth = (value) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

const PALETTES = {
  dark: {
    top: "#0a1110",
    bottom: "#07100e",
    glow: "rgba(232,179,94,0.12)",
    minor: "rgba(119,204,215,0.055)",
    major: "rgba(232,179,94,0.14)",
    stroke: "rgba(232,179,94,0.82)",
    strokeSoft: "rgba(232,179,94,0.32)",
    cool: "rgba(119,204,215,0.68)",
    ink: "#efe8d9",
    muted: "rgba(196,204,196,0.68)",
    faint: "rgba(154,163,155,0.45)",
    maskEdge: "rgba(232,179,94,0.5)",
  },
  light: {
    top: "#f4ecdd",
    bottom: "#e7ddcb",
    glow: "rgba(152,100,20,0.12)",
    minor: "rgba(29,113,128,0.08)",
    major: "rgba(152,100,20,0.19)",
    stroke: "rgba(125,82,16,0.9)",
    strokeSoft: "rgba(125,82,16,0.34)",
    cool: "rgba(29,113,128,0.72)",
    ink: "#171a17",
    muted: "rgba(76,85,78,0.74)",
    faint: "rgba(112,121,113,0.54)",
    maskEdge: "rgba(152,100,20,0.58)",
  },
};

function hash(x, y, seed = 0) {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

export class BlueprintStage {
  constructor(canvas, meta) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.meta = meta;
    this.width = 1;
    this.height = 1;
    this.dpr = 1;
    this.time = 0;
    this.reveal = 0;
    this.full = 0;
    this.fullProgress = 0;
    this.floodProgress = 0;
    this.airborne = false;
    this.reducedMotion = false;
    this.theme = document.documentElement.dataset.theme || "dark";
    this.pointer = { x: -9999, y: -9999, inside: false };
    this.cells = new Map();
    this.lastFloodPoint = { x: 0, y: 0 };
    this.baseCache = null;
    this.baseCacheKey = "";
    this.strokes = [];
    this.hubs = [];
    this.prepareStrokes();
  }

  prepareStrokes() {
    const strokes = this.meta.strokes || [];
    const hubs = this.meta.hubs || {};
    const totalWeight = strokes.reduce((sum, stroke) => {
      let length = 0;
      for (let i = 1; i < stroke.p.length; i += 1) {
        length += Math.hypot(stroke.p[i][0] - stroke.p[i - 1][0], stroke.p[i][1] - stroke.p[i - 1][1]);
      }
      return sum + 1 + Math.sqrt(length) * 0.6;
    }, 0);
    let cursor = 0;
    const center = (this.meta.size || 2048) / 2;
    const sorted = strokes
      .map((stroke) => {
        let length = 0;
        let cx = 0;
        let cy = 0;
        for (let i = 0; i < stroke.p.length; i += 1) {
          cx += stroke.p[i][0];
          cy += stroke.p[i][1];
          if (i) length += Math.hypot(stroke.p[i][0] - stroke.p[i - 1][0], stroke.p[i][1] - stroke.p[i - 1][1]);
        }
        cx /= stroke.p.length || 1;
        cy /= stroke.p.length || 1;
        return { ...stroke, length, cx, cy, radius: Math.hypot(cx - center, cy - center) };
      })
      .sort((a, b) => a.radius - b.radius);

    this.strokes = sorted.map((stroke) => {
      const weight = 1 + Math.sqrt(stroke.length) * 0.6;
      const start = 0.04 + (cursor / totalWeight) * 0.58;
      cursor += weight;
      return {
        ...stroke,
        start,
        duration: clamp(0.05 + stroke.length * 0.00045, 0.07, 0.2),
        points: [],
      };
    });

    this.hubs = Object.entries(hubs).map(([name, point]) => ({ name, x: point[0], y: point[1] }));
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.baseCache = null;
    this.baseCacheKey = "";
    this.cells.clear();
    this.mapGeometry();
  }

  mapGeometry() {
    const bounds = this.meta.bounds || [55.58, 56.02, 1990.42, 1994.23];
    const worldWidth = (bounds[2] - bounds[0]) * WORLD_TO_GRID;
    const worldHeight = (bounds[3] - bounds[1]) * WORLD_TO_GRID;
    const paddingX = this.full > 0.15 ? 0.86 : 0.78;
    const paddingY = this.full > 0.15 ? 0.78 : 0.72;
    this.unit = Math.min((this.width * paddingX) / worldWidth, (this.height * paddingY) / worldHeight);
    this.centerX = this.width * 0.5;
    this.centerY = this.height * (this.full > 0.15 ? 0.5 : 0.49);
    this.mapScale = this.unit * WORLD_TO_GRID;
    this.strokes.forEach((stroke) => {
      stroke.points = stroke.p.map(([x, y]) => [
        this.centerX + (x - 1023) * this.mapScale,
        this.centerY + (y - 1025) * this.mapScale,
      ]);
    });
    this.hubs.forEach((hub) => {
      hub.px = this.centerX + (hub.x - 1023) * this.mapScale;
      hub.py = this.centerY + (hub.y - 1025) * this.mapScale;
    });
  }

  setFull(active) {
    const now = performance.now();
    if (active && this.full < 0.01) {
      this.lastFloodPoint = { x: this.pointer.x, y: this.pointer.y };
      this.floodProgress = 0;
      this.floodStarted = now;
      this.airborne = false;
    }
    this.full = active ? 1 : 0;
    if (!active) this.airborne = false;
  }

  setPointer(x, y, inside) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.inside = inside;
  }

  update(dt, reveal, options = {}) {
    this.time += dt;
    this.reveal = reveal;
    this.reducedMotion = Boolean(options.reducedMotion);
    if (this.theme !== document.documentElement.dataset.theme) {
      this.theme = document.documentElement.dataset.theme || "dark";
    }
    if (this.full > 0 && this.floodStarted) {
      this.floodProgress = clamp((performance.now() - this.floodStarted) / 1050, 0, 1);
      if (this.floodProgress >= 0.999) this.airborne = true;
    } else if (!this.full) {
      this.floodProgress = 0;
    }

    if (this.airborne) {
      if (!this.clearedForFlight) {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.cells.clear();
        this.clearedForFlight = true;
      }
      return;
    }
    this.clearedForFlight = false;

    this.drawCachedBase();
    this.updateCells(dt);
    this.clearReveal();
    this.drawMaskEdges();
  }

  drawCachedBase() {
    if (!this.reducedMotion && this.full <= 0 && this.reveal < 0.999) {
      this.baseCache = null;
      this.baseCacheKey = "";
      this.drawBase();
      return;
    }
    const key = `${this.width}|${this.height}|${this.dpr}|${this.theme}|${this.full}`;
    if (this.baseCache && this.baseCacheKey === key) {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.drawImage(this.baseCache, 0, 0);
      ctx.restore();
      return;
    }

    this.drawBase();
    if (!this.baseCache) this.baseCache = document.createElement("canvas");
    if (this.baseCache.width !== this.canvas.width || this.baseCache.height !== this.canvas.height) {
      this.baseCache.width = this.canvas.width;
      this.baseCache.height = this.canvas.height;
    }
    const cacheCtx = this.baseCache.getContext("2d");
    cacheCtx.setTransform(1, 0, 0, 1, 0, 0);
    cacheCtx.clearRect(0, 0, this.baseCache.width, this.baseCache.height);
    cacheCtx.drawImage(this.canvas, 0, 0);
    this.baseCacheKey = key;
  }

  drawBase() {
    const ctx = this.ctx;
    const palette = PALETTES[this.theme] || PALETTES.dark;
    const width = this.width;
    const height = this.height;
    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, palette.top);
    gradient.addColorStop(0.55, palette.bottom);
    gradient.addColorStop(1, palette.top);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width * 0.54, height * 0.46, 0, width * 0.54, height * 0.46, Math.max(width, height) * 0.55);
    glow.addColorStop(0, palette.glow);
    glow.addColorStop(0.48, "rgba(0,0,0,0)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const grid = this.full > 0.15 ? 34 : 28;
    const offsetX = ((width / 2) % grid + grid) % grid;
    const offsetY = ((height / 2) % grid + grid) % grid;
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = palette.minor;
    ctx.beginPath();
    for (let x = offsetX; x <= width; x += grid) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, height);
    }
    for (let y = offsetY; y <= height; y += grid) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(width, Math.round(y) + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = palette.major;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let x = offsetX; x <= width; x += grid * 5) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, height);
    }
    for (let y = offsetY; y <= height; y += grid * 5) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(width, Math.round(y) + 0.5);
    }
    ctx.stroke();

    this.drawRegistration(palette);
    this.drawStrokes(palette);
    this.drawCallouts(palette);
  }

  drawRegistration(palette) {
    const ctx = this.ctx;
    const margin = this.full > 0.15 ? 34 : 20;
    const corner = this.full > 0.15 ? 24 : 16;
    ctx.strokeStyle = palette.strokeSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    [
      [margin, margin, 1, 1],
      [this.width - margin, margin, -1, 1],
      [margin, this.height - margin, 1, -1],
      [this.width - margin, this.height - margin, -1, -1],
    ].forEach(([x, y, dx, dy]) => {
      ctx.moveTo(x, y);
      ctx.lineTo(x + corner * dx, y);
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + corner * dy);
    });
    ctx.stroke();

    ctx.strokeStyle = palette.cool;
    ctx.globalAlpha = 0.52;
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.moveTo(this.centerX, this.centerY - this.unit * 4.4);
    ctx.lineTo(this.centerX, this.centerY + this.unit * 4.4);
    ctx.moveTo(this.centerX - this.unit * 4.6, this.centerY);
    ctx.lineTo(this.centerX + this.unit * 4.6, this.centerY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  drawStrokes(palette) {
    const ctx = this.ctx;
    const reveal = this.reducedMotion || this.full > 0 ? 1 : this.reveal;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    this.strokes.forEach((stroke) => {
      const local = clamp((reveal - stroke.start) / stroke.duration, 0, 1);
      if (local <= 0 || stroke.points.length < 2) return;
      const totalLength = stroke.points.reduce((sum, point, index) => {
        if (!index) return 0;
        const previous = stroke.points[index - 1];
        return sum + Math.hypot(point[0] - previous[0], point[1] - previous[1]);
      }, 0);
      const target = totalLength * local;
      let walked = 0;
      ctx.beginPath();
      ctx.moveTo(stroke.points[0][0], stroke.points[0][1]);
      for (let i = 1; i < stroke.points.length; i += 1) {
        const previous = stroke.points[i - 1];
        const point = stroke.points[i];
        const segment = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
        if (walked + segment <= target) {
          ctx.lineTo(point[0], point[1]);
          walked += segment;
          continue;
        }
        const ratio = segment ? (target - walked) / segment : 1;
        ctx.lineTo(previous[0] + (point[0] - previous[0]) * ratio, previous[1] + (point[1] - previous[1]) * ratio);
        break;
      }
      ctx.strokeStyle = palette.stroke;
      ctx.globalAlpha = stroke.g === "body" ? 0.88 : 0.66;
      ctx.lineWidth = stroke.h ? 1.35 : 0.72;
      ctx.stroke();
      if (local < 1) {
        const end = this.pointAt(stroke.points, target);
        ctx.fillStyle = palette.cool;
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(end[0], end[1], stroke.h ? 1.7 : 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    const hubReveal = this.reducedMotion ? 1 : clamp((reveal - 0.03) / 0.2, 0, 1);
    if (hubReveal > 0) {
      ctx.strokeStyle = palette.cool;
      ctx.globalAlpha = 0.78 * hubReveal;
      ctx.lineWidth = 0.9;
      this.hubs.forEach((hub) => {
        ctx.beginPath();
        ctx.arc(hub.px, hub.py, this.unit * 0.44 * hubReveal, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(hub.px - this.unit * 0.14, hub.py);
        ctx.lineTo(hub.px + this.unit * 0.14, hub.py);
        ctx.moveTo(hub.px, hub.py - this.unit * 0.14);
        ctx.lineTo(hub.px, hub.py + this.unit * 0.14);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }
  }

  pointAt(points, distance) {
    let walked = 0;
    for (let i = 1; i < points.length; i += 1) {
      const previous = points[i - 1];
      const point = points[i];
      const segment = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
      if (walked + segment >= distance) {
        const ratio = segment ? (distance - walked) / segment : 1;
        return [previous[0] + (point[0] - previous[0]) * ratio, previous[1] + (point[1] - previous[1]) * ratio];
      }
      walked += segment;
    }
    return points[points.length - 1];
  }

  drawCallouts(palette) {
    if (this.reveal < 0.62 && !this.reducedMotion) return;
    const ctx = this.ctx;
    const margin = this.full > 0.15 ? 44 : 24;
    const fontSize = this.full > 0.15 ? 10.5 : 9;
    const mono = '"DM Mono", "JetBrains Mono", monospace';
    ctx.save();
    ctx.globalAlpha = clamp((this.reveal - 0.58) / 0.28, 0, 1);
    ctx.font = `500 ${fontSize}px ${mono}`;
    ctx.fillStyle = palette.muted;
    ctx.textBaseline = "top";
    ctx.fillText("AIRFRAME / UAV-01", margin, margin + 9);
    ctx.fillText("BLUEPRINT · LIVE WEBGL", margin, margin + 9 + fontSize * 2);

    ctx.textAlign = "right";
    ctx.fillStyle = palette.cool;
    ctx.fillText("MK.02 / 2026", this.width - margin, margin + 9);
    ctx.fillText("DET · TRACK · DEPLOY", this.width - margin, margin + 9 + fontSize * 2);
    ctx.textAlign = "left";
    ctx.fillStyle = palette.faint;
    const narrow = this.width < 560;
    if (!narrow) {
      ctx.fillText("RK3588 / ASCEND 310P / 310B / JETSON", margin, this.height - margin - fontSize * 2.7);
      ctx.fillText("ROS2 · MAVROS2 · PX4 · μXRCE-DDS", margin, this.height - margin - fontSize * 1.25);
    }

    ctx.textAlign = "right";
    ctx.fillStyle = palette.muted;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (!narrow) {
      if (this.full <= 0.15) {
        ctx.fillText(coarse ? "TOUCH TO EXPOSE / TAP TO LAUNCH" : "HOVER TO EXPOSE / CLICK TO LAUNCH", this.width - margin, this.height - margin - fontSize * 1.25);
      } else {
        ctx.fillText(coarse ? "DRAG TO YAW · TAP TO LAND" : "MOVE TO FLY · DRAG TO YAW · ESC TO LAND", this.width - margin, this.height - margin - fontSize * 1.25);
      }
    }
    ctx.restore();
  }

  updateCells(dt) {
    const cellSize = this.full > 0.15 ? 34 : 28;
    const radius = this.full > 0.15 ? Math.hypot(this.width, this.height) * this.floodProgress : this.width < 520 ? 95 : 135;
    const targetX = this.full > 0.15 ? clamp(this.lastFloodPoint.x, 0, this.width) : this.pointer.x;
    const targetY = this.full > 0.15 ? clamp(this.lastFloodPoint.y, 0, this.height) : this.pointer.y;
    const active = this.full > 0.15 || this.pointer.inside;
    if (!active) {
      this.cells.forEach((cell) => {
        cell.target = 0;
        cell.value += (0 - cell.value) * (1 - Math.exp(-dt * 8));
      });
      return;
    }

    const minX = Math.floor((targetX - radius) / cellSize) * cellSize;
    const maxX = Math.ceil((targetX + radius) / cellSize) * cellSize;
    const minY = Math.floor((targetY - radius) / cellSize) * cellSize;
    const maxY = Math.ceil((targetY + radius) / cellSize) * cellSize;
    for (let x = minX; x <= maxX; x += cellSize) {
      for (let y = minY; y <= maxY; y += cellSize) {
        if (x < -cellSize || y < -cellSize || x > this.width + cellSize || y > this.height + cellSize) continue;
        const cx = x + cellSize * 0.5;
        const cy = y + cellSize * 0.5;
        const distance = Math.hypot(cx - targetX, cy - targetY);
        if (distance > radius) continue;
        const key = `${x}:${y}`;
        let cell = this.cells.get(key);
        if (!cell) {
          cell = {
            x,
            y,
            size: cellSize,
            value: 0,
            target: 0,
            seed: hash(Math.round(x / cellSize), Math.round(y / cellSize), 7.3),
          };
          this.cells.set(key, cell);
        }
        const edge = 1 - distance / Math.max(1, radius);
        cell.target = clamp(0.55 + edge * 0.65 + cell.seed * 0.2, 0, 1);
        if (this.full > 0.15) {
          const floodEdge = clamp((radius - distance) / (cellSize * 1.8), 0, 1);
          cell.value = Math.max(cell.value, floodEdge);
        } else {
          cell.value += (cell.target - cell.value) * (1 - Math.exp(-dt * 14));
        }
      }
    }
    this.cells.forEach((cell, key) => {
      if (cell.target === 0 && cell.value < 0.002) {
        this.cells.delete(key);
        return;
      }
      if (Math.hypot(cell.x + cell.size * 0.5 - targetX, cell.y + cell.size * 0.5 - targetY) > radius * 1.08) {
        cell.target = 0;
        cell.value += (0 - cell.value) * (1 - Math.exp(-dt * 7));
      }
    });
  }

  clearReveal() {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    this.cells.forEach((cell) => {
      if (cell.value <= 0.003) return;
      const eased = smooth(cell.value);
      const inset = cell.size * (0.17 - eased * 0.12) * (0.7 + cell.seed * 0.6);
      ctx.globalAlpha = Math.min(1, eased * 1.15);
      ctx.fillRect(cell.x + inset, cell.y + inset, cell.size - inset * 2, cell.size - inset * 2);
    });
    ctx.restore();
  }

  drawMaskEdges() {
    const ctx = this.ctx;
    const palette = PALETTES[this.theme] || PALETTES.dark;
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = palette.maskEdge;
    ctx.lineWidth = 0.6;
    ctx.globalAlpha = 0.12;
    this.cells.forEach((cell) => {
      if (cell.value < 0.7) return;
      const inset = cell.size * 0.13;
      ctx.strokeRect(cell.x + inset, cell.y + inset, cell.size - inset * 2, cell.size - inset * 2);
    });
    ctx.restore();
  }
}

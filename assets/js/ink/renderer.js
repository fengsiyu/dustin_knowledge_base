import { createNoiseTexture } from './noise-texture.js';
import { inkParams } from './params.js';
import { createProgram } from './program.js';
import { buildGlitchFragmentShader, FULLSCREEN_VERT } from './shaders.js';

const RIM_COLOR = {
  dark: [0.0, 0.0, 0.01],
  light: [1.0, 0.996, 0.985],
};

export class InkRenderer {
  static create(canvas) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return null;
    try {
      return new InkRenderer(canvas, gl);
    } catch (error) {
      console.error('[ink] WebGL2 initialization failed', error);
      return null;
    }
  }

  constructor(canvas, gl) {
    this.canvas = canvas;
    this.gl = gl;
    this.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    this.program = null;
    this.textures = new Map();
    this.composites = [];
    this.activeComposite = -1;
    this.canvasScale = 1;
    this.lost = false;
    this.init();
  }

  init() {
    const gl = this.gl;
    if (this.program) gl.deleteProgram(this.program.program);
    this.program = createProgram(gl, FULLSCREEN_VERT, buildGlitchFragmentShader());
    const vao = gl.createVertexArray();
    if (!vao) throw new Error('createVertexArray failed');
    this.vao = vao;
    this.noise = createNoiseTexture(gl);
    this.textures = new Map();
    this.composites = [];
    this.activeComposite = -1;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  }

  watchContext(onLost, onRestored, signal) {
    this.canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault();
        this.lost = true;
        this.textures.clear();
        this.composites = [];
        this.activeComposite = -1;
        onLost();
      },
      { signal },
    );
    this.canvas.addEventListener(
      'webglcontextrestored',
      () => {
        try {
          this.lost = false;
          this.init();
          onRestored();
        } catch (error) {
          console.error('[ink] failed to restore WebGL2', error);
          this.lost = true;
          onLost();
        }
      },
      { signal },
    );
  }

  get isLost() {
    return this.lost;
  }

  invalidate() {
    for (const entry of this.textures.values()) entry.key = '';
  }

  dispose() {
    if (!this.lost) {
      const gl = this.gl;
      if (this.program) gl.deleteProgram(this.program.program);
      for (const entry of this.textures.values()) gl.deleteTexture(entry.texture);
      for (const composite of this.composites) {
        gl.deleteTexture(composite.texture);
        gl.deleteFramebuffer(composite.framebuffer);
      }
      if (this.noise) gl.deleteTexture(this.noise);
      if (this.vao) gl.deleteVertexArray(this.vao);
    }
    this.textures.clear();
    this.composites = [];
    this.activeComposite = -1;
    this.lost = true;
  }

  resize(scale) {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width * scale));
    const height = Math.max(1, Math.round(rect.height * scale));
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    this.canvasScale = rect.width > 0 ? width / rect.width : scale;
  }

  upload(snapshot) {
    if (this.lost) return;
    const gl = this.gl;
    let entry = this.textures.get(snapshot.theme);
    if (!entry) {
      entry = { texture: this.createTexture(), width: 0, height: 0, scale: 0, key: '' };
      this.textures.set(snapshot.theme, entry);
    }
    gl.bindTexture(gl.TEXTURE_2D, entry.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, snapshot.canvas);
    entry.width = snapshot.canvas.width;
    entry.height = snapshot.canvas.height;
    entry.scale = snapshot.scale;
    entry.key = snapshot.key;
  }

  hasValid(theme, key) {
    return !this.lost && this.textures.get(theme)?.key === key;
  }

  hasSnapshot(theme) {
    const entry = this.textures.get(theme);
    return !this.lost && Boolean(entry?.key && entry.width > 0 && entry.height > 0);
  }

  freeze(frame) {
    if (this.lost) return false;
    const gl = this.gl;
    const index = this.activeComposite === 0 ? 1 : 0;
    const target = this.ensureComposite(index);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    const ok = this.render(frame);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) return false;
    target.scrollX = window.scrollX;
    target.scrollY = window.scrollY;
    this.activeComposite = index;
    return true;
  }

  draw(frame) {
    return !this.lost && this.render(frame);
  }

  createTexture() {
    const gl = this.gl;
    const texture = gl.createTexture();
    if (!texture) throw new Error('createTexture failed');
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  ensureComposite(index) {
    const gl = this.gl;
    const { width, height } = this.canvas;
    let composite = this.composites[index];
    if (!composite) {
      const framebuffer = gl.createFramebuffer();
      if (!framebuffer) throw new Error('createFramebuffer failed');
      composite = {
        texture: this.createTexture(),
        framebuffer,
        width: 0,
        height: 0,
        scrollX: 0,
        scrollY: 0,
      };
      this.composites[index] = composite;
    }
    if (composite.width !== width || composite.height !== height) {
      gl.bindTexture(gl.TEXTURE_2D, composite.texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        width,
        height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, composite.framebuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        composite.texture,
        0,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      composite.width = width;
      composite.height = height;
    }
    return composite;
  }

  sampler(source) {
    if (source === 'composite') {
      const composite = this.composites[this.activeComposite];
      if (!composite) return null;
      return {
        texture: composite.texture,
        width: composite.width,
        height: composite.height,
        ratio: 1,
        offsetX: Math.round((window.scrollX - composite.scrollX) * this.canvasScale),
        offsetY: Math.round((window.scrollY - composite.scrollY) * this.canvasScale),
        flipY: true,
      };
    }
    const entry = this.textures.get(source);
    if (!entry) return null;
    return {
      texture: entry.texture,
      width: entry.width,
      height: entry.height,
      ratio: entry.scale / this.canvasScale,
      offsetX: Math.floor(window.scrollX * entry.scale + 0.5),
      offsetY: Math.floor(window.scrollY * entry.scale + 0.5),
      flipY: false,
    };
  }

  render(frame) {
    const from = this.sampler(frame.from);
    const to = this.sampler(frame.to);
    if (!from || !to || !this.program) return false;

    const gl = this.gl;
    const { program, uniform } = this.program;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(program);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, from.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, to.texture);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.noise);

    gl.uniform1i(uniform('uFrom'), 0);
    gl.uniform1i(uniform('uTo'), 1);
    gl.uniform1i(uniform('uNoise'), 2);
    gl.uniform2f(uniform('uFromSize'), from.width, from.height);
    gl.uniform2f(uniform('uToSize'), to.width, to.height);
    gl.uniform4f(uniform('uFromMap'), from.ratio, from.offsetX, from.offsetY, from.flipY ? 1 : 0);
    gl.uniform4f(uniform('uToMap'), to.ratio, to.offsetX, to.offsetY, to.flipY ? 1 : 0);
    gl.uniform1f(uniform('uCanvasScale'), this.canvasScale);
    gl.uniform2f(uniform('uRes'), this.canvas.width, this.canvas.height);
    gl.uniform2f(uniform('uCenter'), frame.center.x, frame.center.y);
    gl.uniform1f(uniform('uRadius'), frame.radius);
    gl.uniform1f(uniform('uCleanup'), frame.cleanup);
    gl.uniform1f(uniform('uMaxDist'), frame.maxDist);
    gl.uniform1f(uniform('uLinear'), frame.linear);
    gl.uniform1f(uniform('uTime'), frame.time);
    gl.uniform1f(uniform('uRef'), Math.max(this.canvas.width, this.canvas.height) / this.canvasScale);
    gl.uniform2f(uniform('uSeed'), frame.seed.x, frame.seed.y);
    const cos = Math.cos(frame.seed.angle);
    const sin = Math.sin(frame.seed.angle);
    gl.uniformMatrix2fv(uniform('uSeedRot'), false, [cos, sin, -sin, cos]);

    gl.uniform1f(uniform('uTendril'), inkParams.tendril);
    gl.uniform1f(uniform('uNoiseScale'), inkParams.noiseScale);
    gl.uniform1f(uniform('uSoftness'), inkParams.softness);
    gl.uniform1f(uniform('uDrift'), inkParams.drift);
    gl.uniform3fv(uniform('uRimColor'), RIM_COLOR[frame.to]);
    gl.uniform1f(uniform('uToDark'), frame.to === 'dark' ? 1 : 0);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }
}

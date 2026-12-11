import { NOISE_CELLS } from './noise-texture.js';

/** Fullscreen triangle generated from gl_VertexID, with no vertex buffers. */
export const FULLSCREEN_VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

const FRAG_PREAMBLE = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uFromSize;
uniform vec2 uToSize;
uniform vec4 uFromMap;
uniform vec4 uToMap;
uniform float uCanvasScale;
uniform vec2 uRes;

uniform vec2 uCenter;
uniform float uRadius;
uniform float uCleanup;
uniform float uMaxDist;
uniform float uLinear;
uniform float uTime;
uniform float uRef;
uniform vec2 uSeed;
uniform mat2 uSeedRot;

uniform float uTendril;
uniform float uNoiseScale;
uniform float uSoftness;
uniform float uDrift;
uniform vec3 uRimColor;
uniform float uToDark;

out vec4 outColor;

uniform sampler2D uNoise;
const float INV_CELLS = 1.0 / ${NOISE_CELLS.toFixed(1)};
const mat2 OCT = mat2(0.8, 0.6, -0.6, 0.8) * 2.03;

float gnoise(vec2 p) {
  return textureLod(uNoise, p * INV_CELLS, 0.0).r * 2.0 - 1.0;
}

float fbm3(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    s += a * gnoise(p);
    p = OCT * p + 17.13;
    a *= 0.5;
  }
  return s / 0.875;
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 sampleDoc(sampler2D tex, vec2 size, vec4 map, vec2 devPx) {
  vec2 texPx = devPx * map.x + map.yz;
  if (map.w > 0.5) texPx.y = size.y - texPx.y;
  vec2 uv = clamp(texPx, vec2(0.5), size - 0.5) / size;
  return texture(tex, uv).rgb;
}
`;

/** Digital Glitch: RGB split, scanlines and block tearing. */
const GLITCH_MAIN = `
void main() {
  vec2 devPx = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 css = devPx / uCanvasScale;
  vec2 rel = css - uCenter;
  float d = length(rel);
  float ang = atan(rel.y, rel.x);
  float R = uRadius;
  float cleanup = uCleanup;
  float t = uTime * uDrift;
  float ns = uNoiseScale;
  float soft = max(uSoftness * 1.6, 1.0);

  float inner = R * 0.60 + cleanup - soft * 1.8 - 10.0;
  float outer = R * 1.52 + cleanup + soft * 2.2 + 32.0;
  if (d < inner) {
    outColor = vec4(sampleDoc(uTo, uToSize, uToMap, devPx), 1.0);
    return;
  }
  if (d > outer) {
    outColor = vec4(sampleDoc(uFrom, uFromSize, uFromMap, devPx), 1.0);
    return;
  }

  vec2 blockUV = floor(css * 0.03 * ns + vec2(t * 1.2, t * 0.7) + uSeed * 4.0);
  float blockRand = hash21(blockUV);
  float blockThr = 0.68 - clamp(uTendril * 0.08, 0.0, 0.18);
  float isBlock = step(blockThr, blockRand);

  float band = fract(
    css.y * 0.008 * ns + t * 0.9 +
    hash21(vec2(floor(css.y * 0.04), 0.0)) * 2.0
  );
  float tear = step(
    0.92,
    band + hash21(vec2(floor(css.y * 0.12 + t * 8.0), 0.0)) * 0.18
  ) * isBlock * 0.65;

  float turb = fbm3(rel / uRef * (1.8 * ns) + uSeed + vec2(t * 0.2)) * 0.5 + 0.5;
  float reach = 1.0 + 0.10 * turb + tear * 0.08;
  float f = d - R * reach - cleanup;

  float scan = sin(css.y * 0.35) * 0.5 + 0.5;
  scan = pow(scan, 1.2) * 0.08;

  float cov = 1.0 - smoothstep(-soft, soft, f);
  if (uLinear >= 0.995) cov = 1.0;

  float splitAmt =
    (6.0 + uTendril * 6.0) *
    exp(-pow(f / max(soft * 1.1, 1.0), 2.0)) * cov + tear * 14.0;
  float flicker = step(0.82, fract(t * 7.5 + blockRand * 3.0)) * 0.5;
  splitAmt += flicker * 5.0;

  vec2 splitX = vec2(splitAmt, 0.0);
  vec3 from;
  vec3 to;
  {
    vec2 base = devPx;
    float rF = sampleDoc(uFrom, uFromSize, uFromMap, base + splitX * uCanvasScale).r;
    float gF = sampleDoc(uFrom, uFromSize, uFromMap, base).g;
    float bF = sampleDoc(uFrom, uFromSize, uFromMap, base - splitX * uCanvasScale).b;
    from = vec3(rF, gF, bF);
    float rT = sampleDoc(uTo, uToSize, uToMap, base + splitX * uCanvasScale).r;
    float gT = sampleDoc(uTo, uToSize, uToMap, base).g;
    float bT = sampleDoc(uTo, uToSize, uToMap, base - splitX * uCanvasScale).b;
    to = vec3(rT, gT, bT);
  }

  float slip =
    (hash21(blockUV + 7.3) * 2.0 - 1.0) * isBlock *
    step(f, soft * 0.6) * 18.0 * cov;
  vec2 slipOff = vec2(slip, 0.0) * uCanvasScale;
  {
    vec3 fromSlip = vec3(
      sampleDoc(uFrom, uFromSize, uFromMap, devPx + slipOff + splitX * uCanvasScale).r,
      sampleDoc(uFrom, uFromSize, uFromMap, devPx + slipOff).g,
      sampleDoc(uFrom, uFromSize, uFromMap, devPx + slipOff - splitX * uCanvasScale).b
    );
    vec3 toSlip = vec3(
      sampleDoc(uTo, uToSize, uToMap, devPx + slipOff + splitX * uCanvasScale).r,
      sampleDoc(uTo, uToSize, uToMap, devPx + slipOff).g,
      sampleDoc(uTo, uToSize, uToMap, devPx + slipOff - splitX * uCanvasScale).b
    );
    from = mix(from, fromSlip, isBlock * cov * 0.55);
    to = mix(to, toSlip, isBlock * cov * 0.55);
  }

  vec3 col = mix(from, to, cov);
  col -= scan * cov * 0.9;
  float fringe = exp(-pow((f + soft * 0.4) / max(soft, 1.0), 2.0)) * cov;
  col += vec3(0.95, 0.15, 0.12) * fringe * 0.18 * step(0.5, fract(ang * 0.3 + t));
  col += vec3(0.12, 0.85, 1.0) * fringe * 0.16 * step(0.5, 1.0 - fract(ang * 0.3 + t));
  col = mix(col, col * vec3(1.08, 1.0, 0.92), isBlock * cov * 0.12);

  outColor = vec4(col, 1.0);
}
`;

export function buildGlitchFragmentShader() {
  return FRAG_PREAMBLE + GLITCH_MAIN;
}

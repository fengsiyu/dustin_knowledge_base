import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const BLADE_EXTENT = 1.5;
const ROTORS = ["TL", "TR", "BL", "BR"];
const ROTOR_DIRECTION = { TL: 1, TR: -1, BL: -1, BR: 1 };
const ROTOR_ORDER = { TL: 0, BR: 1, TR: 2, BL: 3 };
const ROTOR_STAGGER = 100;
const SPIN_UP = 0.33;
const PROP_SPEED = 9.3;
const GRID_SCALE = 7.6 / 1935;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
const ease = (value) => {
  const t = clamp(value, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

function createEnvironment(renderer, colors, panels, blur) {
  const scene = new THREE.Scene();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(40, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vPosition;
        void main(){ vPosition = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec3 vPosition;
        void main(){
          float y = normalize(vPosition).y;
          vec3 low = vec3(${colors[0]});
          vec3 mid = vec3(${colors[1]});
          vec3 top = vec3(${colors[2]});
          vec3 color = y < 0.0 ? mix(mid, low, smoothstep(0.0, -0.6, y)) : mix(mid, top, smoothstep(0.0, 0.8, y));
          gl_FragColor = vec4(color, 1.0);
        }`,
    })
  );
  scene.add(sky);

  panels.forEach(([width, height, x, y, z, intensity, color = 0xffffff]) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  });

  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(scene, blur).texture;
  generator.dispose();
  sky.geometry.dispose();
  sky.material.dispose();
  scene.traverse((child) => {
    if (child.isMesh && child !== sky) {
      child.geometry.dispose();
      child.material.dispose();
    }
  });
  return texture;
}

function createRotorMaterial(direction) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPhase: { value: 0 },
      uA: { value: 0 },
      uDir: { value: direction },
      uStreak: { value: 0 },
      uLen: { value: 1 },
      uSpd: { value: 0.3 },
      uReach: { value: 1.3 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `varying vec2 vP;
      void main(){
        vP = (uv - 0.5) * 2.0 * ${BLADE_EXTENT.toFixed(2)};
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      precision highp float;
      varying vec2 vP;
      uniform float uPhase, uA, uDir, uStreak, uLen, uSpd, uReach;
      float h1(float x){ return fract(sin(x * 91.17 + 3.3) * 43758.5453); }
      const float PI = 3.14159265;
      float sweep(float th, float ph, float tail){
        float x = fract((uDir * th - ph) / PI);
        return max(exp(-x * tail), exp(-(1.0 - x) * tail * 3.0));
      }
      void main(){
        float r = length(vP);
        float th = atan(vP.y, vP.x);
        vec3 col = vec3(0.0);
        float alpha = 0.0;
        if (r < 1.0 && uA > 0.001) {
          float aa = fwidth(r) * 1.2;
          float disc = 1.0 - smoothstep(1.0 - aa, 1.0, r);
          float inner = smoothstep(0.14, 0.21, r);
          float span = smoothstep(0.12, 0.34, r) * (1.0 - smoothstep(0.72, 1.0, r) * 0.72);
          float blade = sweep(th, uPhase, 3.4);
          float fast = sweep(th, uPhase + 1.1, 7.0);
          float dark = (0.62 * blade + 0.1) * span;
          float lit = 0.5 + 0.5 * dot(normalize(vP + vec2(0.0001)), normalize(vec2(-0.55, 0.8)));
          float film = (0.035 + 0.06 * lit * lit + 0.15 * fast * smoothstep(0.4, 1.0, r)) * smoothstep(0.2, 0.55, r);
          float rim = smoothstep(0.95, 0.995, r) * 0.075;
          float aL = film + rim;
          float aD = dark * (1.0 - 0.35 * lit);
          alpha = clamp(aL + aD, 0.0, 0.92) * disc * inner * uA;
          col = mix(vec3(0.9, 0.93, 1.0), vec3(0.05, 0.055, 0.07), aD / (aL + aD + 0.0001)) * alpha;
        }
        if (uStreak > 0.001 && r < uReach) {
          const float RINGS = 15.0;
          float id = floor(r * RINGS);
          float f = fract(r * RINGS);
          float a1 = h1(id);
          float a2 = h1(id + 40.0);
          float a3 = h1(id + 80.0);
          float env = smoothstep(0.24, 0.42, r) * (1.0 - smoothstep(mix(0.95, uReach, 0.35), uReach, r));
          float thin = exp(-pow((f - 0.5) / 0.2, 2.0)) * smoothstep(0.18, 0.55, 1.0 - fwidth(r) * RINGS * 1.2);
          float copies = 1.0 + floor(a2 * 2.0);
          float x = fract((uDir * th / 6.2831853 - uPhase / 6.2831853 * uSpd * (0.6 + a1 * 0.8)) * copies + a3 * 7.0);
          float arc = pow(x, mix(3.0, 11.0, a2) / uLen) * (1.0 - smoothstep(0.86, 1.0, x));
          float light = arc * thin * env * step(0.18, a3) * (0.45 + 0.55 * a1) * uStreak;
          col += vec3(0.82, 0.9, 1.0) * light;
          alpha = max(alpha, min(1.0, alpha + light * 0.22));
        }
        if (alpha <= 0.0 && col.x <= 0.0) discard;
        gl_FragColor = vec4(col, alpha);
      }`,
  });
}

export async function createDroneStage({ canvas, modelUrl, seamUrl, bladeR, reducedMotion = false }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.environment = createEnvironment(
    renderer,
    [".07,.09,.24", ".26,.27,.3", ".5,.5,.52"],
    [
      [20, 7, -10, 22, 6, 10],
      [2.6, 28, -22, 10, -2, 6],
      [2, 22, 24, 8, 8, 3, 0xdfe1ff],
      [1.1, 26, -9, 20, 14, 11],
    ],
    0.008
  );
  scene.environmentIntensity = 0.62;

  const reflection = createEnvironment(
    renderer,
    [".03,.03,.035", ".07,.07,.08", ".2,.2,.21"],
    [
      [26, 26, 0, 34, 0, 2.6],
      [30, 5, -6, 24, 2, 26],
      [1.4, 40, -20, 6, -10, 18],
      [1.4, 40, 20, 6, 10, 18],
      [1, 40, 8, 6, 24, 12],
      [1, 40, -8, 6, -24, 12],
      [36, 0.9, 0, 4, 28, 9],
      [36, 0.9, 0, 4, -28, 9],
      [12, 12, 8, 26, -8, 7],
    ],
    0.002
  );

  const sun = new THREE.DirectionalLight(0xfff7ed, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const shadowCamera = sun.shadow.camera;
  shadowCamera.left = shadowCamera.bottom = -13;
  shadowCamera.right = shadowCamera.top = 13;
  shadowCamera.near = 1;
  shadowCamera.far = 80;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.018;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);

  const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x16110c, 0.6);
  scene.add(hemi);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 800);
  camera.position.set(0, 0, 18.66);

  const droneRoot = new THREE.Group();
  const attitude = new THREE.Group();
  const yawGroup = new THREE.Group();
  droneRoot.add(attitude);
  attitude.add(yawGroup);
  scene.add(droneRoot);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.28, transparent: true, depthWrite: false })
  );
  shadowPlane.position.set(0, -3.6, 0);
  shadowPlane.receiveShadow = true;
  shadowPlane.renderOrder = -1;
  scene.add(shadowPlane);

  const gltf = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(modelUrl);
  const modelPivot = new THREE.Group();
  modelPivot.rotation.x = Math.PI / 2;
  modelPivot.add(gltf.scene);
  yawGroup.add(modelPivot);
  gltf.scene.updateMatrixWorld(true);

  const seam = await new THREE.TextureLoader().loadAsync(seamUrl).catch(() => null);
  if (seam) {
    seam.flipY = false;
    seam.colorSpace = THREE.NoColorSpace;
    seam.minFilter = THREE.LinearFilter;
    seam.magFilter = THREE.LinearFilter;
    seam.generateMipmaps = false;
  }
  const seamUniforms = { uSeam: { value: seam }, uSeamW: { value: 1.45 } };
  const seamPatch = (material) => {
    if (!seam) return material;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, seamUniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec2 seamUV; varying vec2 vSeamUV; varying float vUp;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSeamUV = seamUV; vUp = normal.y;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform sampler2D uSeam; uniform float uSeamW; varying vec2 vSeamUV; varying float vUp;\nfloat gapLine, gapLip; vec2 gapDir;"
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>\n{
            float cs = clamp(abs(vUp), 0.14, 1.0);
            float ds = texture2D(uSeam, vSeamUV).r * 16.0 / cs;
            float aa = max(fwidth(ds), 0.001);
            gapLine = 1.0 - smoothstep(uSeamW - aa, uSeamW + aa, ds);
            gapLip = (1.0 - smoothstep(uSeamW, uSeamW * 2.8, ds)) * (1.0 - gapLine);
            vec2 g = vec2(dFdx(ds), dFdy(ds));
            gapDir = g / max(length(g), 0.00001);
          }`
        )
        .replace(
          "#include <normal_fragment_maps>",
          "#include <normal_fragment_maps>\nnormal = normalize(normal + vec3(gapDir, 0.0) * gapLip * 0.55);"
        )
        .replace(
          "#include <clearcoat_normal_fragment_maps>",
          "#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal = normalize(clearcoatNormal + vec3(gapDir, 0.0) * gapLip * 0.55);\n#endif"
        )
        .replace("#include <opaque_fragment>", "outgoingLight *= mix(1.0, 0.16, gapLine);\n#include <opaque_fragment>");
    };
    material.customProgramCacheKey = () => "lathe-seam";
    return material;
  };

  const skin = (options) => new THREE.MeshPhysicalMaterial({ metalness: 0, side: THREE.DoubleSide, shadowSide: THREE.FrontSide, ...options });
  const metal = (options) => new THREE.MeshPhysicalMaterial({ metalness: 1, envMap: reflection, envMapIntensity: 1.25, ...options });
  const materials = {
    Skin_Hatch: seamPatch(skin({ color: 0xe6e4e1, roughness: 0.62 })),
    Skin_Belly: skin({ color: 0xe6e4e1, roughness: 0.34, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
    Skin_: seamPatch(skin({ color: 0xecebe9, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.035 })),
    VentWalls_: new THREE.MeshStandardMaterial({ color: 0x080807, roughness: 0.85 }),
    Latch: new THREE.MeshStandardMaterial({ color: 0x100310, roughness: 0.5 }),
    Gasket: new THREE.MeshStandardMaterial({ color: 0x171817, roughness: 0.55 }),
    Stator_: metal({ color: 0x55555e, roughness: 0.26, anisotropy: 0.7 }),
    Fins_: metal({ color: 0x62626c, roughness: 0.32 }),
    Windings_: metal({ color: 0x5e3a64, roughness: 0.55, envMapIntensity: 0.7 }),
    Bell_: metal({ color: 0xe6e4e5, roughness: 0.22, anisotropy: 0.9 }),
    Hub_: metal({ color: 0xf6f4f8, roughness: 0.1, anisotropy: 0.5 }),
    Puck_Rim: new THREE.MeshStandardMaterial({ color: 0x0d0e0f, roughness: 0.3, metalness: 0.4 }),
    Puck_Glass: new THREE.MeshPhysicalMaterial({ color: 0x030304, roughness: 0.09, clearcoat: 1, clearcoatRoughness: 0.07 }),
    Core_: new THREE.MeshStandardMaterial({ color: 0x1b1b20, roughness: 0.6, metalness: 0.3 }),
    Battery_Pack: new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.42, metalness: 0.2 }),
    Battery_Label: new THREE.MeshStandardMaterial({ color: 0xd8d8dc, roughness: 0.55 }),
    FC_Board: new THREE.MeshStandardMaterial({ color: 0x0c2a0c, roughness: 0.42 }),
    FC_Chips: new THREE.MeshStandardMaterial({ color: 0x0a0b0c, roughness: 0.35 }),
    FC_Pads: metal({ color: 0xd9b865, roughness: 0.25 }),
    Power_: metal({ color: 0x8d8a8e, roughness: 0.32 }),
  };
  const propMaterials = {};
  ROTORS.forEach((name) => {
    propMaterials[name] = new THREE.MeshPhysicalMaterial({
      color: 0x0e0e10,
      roughness: 0.46,
      metalness: 0,
      transparent: true,
    });
  });

  const materialNames = Object.keys(materials).sort((a, b) => b.length - a.length);
  const rotorNodes = {};
  const rotorMeshes = {};
  const internalPieces = [];
  const anisotropyPattern = /^(Stator_|Fins_|Windings_|Bell_|Hub_)/;
  gltf.scene.traverse((object) => {
    if (object.isMesh) {
      const name = /^[A-Za-z]/.test(object.name) ? object.name : object.parent?.name || "";
      const matched = materialNames.find((key) => name.startsWith(key));
      if (/^Prop_/.test(name) && propMaterials[name.slice(5, 7)]) {
        object.material = propMaterials[name.slice(5, 7)];
        const rotor = name.slice(5, 7);
        (rotorMeshes[rotor] ||= []).push(object);
      } else if (matched) {
        object.material = materials[matched];
      }
      object.frustumCulled = false;
      object.castShadow = /^Skin_|^Stator_|^Prop_|^Puck_Rim|^Bell_/.test(name) && name !== "Skin_Belly";
      object.receiveShadow = /^Skin_|^Stator_/.test(name);

      if (/^Skin_/.test(name) && name !== "Skin_Belly") {
        const position = object.geometry.attributes.position;
        const seamUV = new Float32Array(position.count * 2);
        const vertex = new THREE.Vector3();
        object.updateMatrix();
        for (let i = 0; i < position.count; i += 1) {
          vertex.fromBufferAttribute(position, i).applyMatrix4(object.matrix);
          seamUV[i * 2] = (vertex.x / GRID_SCALE + 1022.5) / 2048;
          seamUV[i * 2 + 1] = (vertex.z / GRID_SCALE + 1025) / 2048;
        }
        object.geometry.setAttribute("seamUV", new THREE.BufferAttribute(seamUV, 2));
      }

      if (anisotropyPattern.test(name)) {
        const position = object.geometry.attributes.position;
        const tangent = new Float32Array(position.count * 4);
        const vertex = new THREE.Vector3();
        object.updateMatrix();
        for (let i = 0; i < position.count; i += 1) {
          vertex.fromBufferAttribute(position, i).applyMatrix4(object.matrix);
          const radius = Math.hypot(vertex.x, vertex.z) || 1;
          tangent[i * 4] = vertex.z / radius;
          tangent[i * 4 + 1] = 0;
          tangent[i * 4 + 2] = -vertex.x / radius;
          tangent[i * 4 + 3] = 1;
        }
        object.geometry.setAttribute("tangent", new THREE.BufferAttribute(tangent, 4));
      }
    }
    if (/^Rotor_/.test(object.name)) rotorNodes[object.name.slice(6)] = object;
    if (object.name === "Core") internalPieces.push(object);
  });
  internalPieces.forEach((object) => {
    object.visible = false;
  });

  const rotorDiscs = ROTORS.map((name, index) => {
    const rotor = rotorNodes[name];
    const direction = ROTOR_DIRECTION[name];
    const material = createRotorMaterial(direction);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(bladeR * 2 * BLADE_EXTENT, bladeR * 2 * BLADE_EXTENT), material);
    disc.position.set(rotor.position.x, -rotor.position.z, 0.77);
    disc.renderOrder = 10;
    disc.frustumCulled = false;
    yawGroup.add(disc);
    return {
      name,
      node: rotor,
      disc,
      material,
      direction,
      phase: index * 1.3,
      rate: 1 + index * 0.017,
      angle: 0,
      speed: 0,
      target: 0,
      spinAt: 0,
      on: false,
      order: ROTOR_ORDER[name],
      basePosition: rotor.position.clone(),
    };
  });

  const state = {
    time: 0,
    progress: 0,
    flightTarget: { x: 0, y: 0 },
    flightPosition: { x: 0, y: 0, vx: 0, vy: 0 },
    yaw: 0,
    yawVelocity: 0,
    tiltX: 0,
    tiltY: 0,
    dragging: false,
    shadowFrame: 0,
  };

  function setSpin(on, now = performance.now()) {
    rotorDiscs.forEach((rotor) => {
      rotor.on = on;
      rotor.spinAt = now + (on ? rotor.order : 3 - rotor.order) * ROTOR_STAGGER;
    });
  }

  function setSize(width, height, fullscreen = false) {
    const safeWidth = Math.max(1, Math.round(width));
    const safeHeight = Math.max(1, Math.round(height));
    const dpr = Math.min(window.devicePixelRatio || 1, reducedMotion || fullscreen ? 1 : 1.25);
    renderer.setPixelRatio(dpr);
    renderer.setSize(safeWidth, safeHeight, false);
    camera.aspect = safeWidth / safeHeight;
    camera.position.z = camera.aspect < 0.72 ? 26 : 18.66;
    camera.updateProjectionMatrix();
  }

  function update(dt, now, options = {}) {
    const { progress = 0, pointer = null, yawOffset = 0, reduced = false } = options;
    state.time += dt;
    state.progress = progress;
    state.dragging = Boolean(options.dragging);

    const flight = smooth(0, 1, state.progress);
    const bob = Math.sin(state.time * 1.7) * 0.045 * flight;
    if (flight > 0.001) {
      const maxX = camera.aspect < 0.72 ? 1.35 : 3.1;
      const maxY = camera.aspect < 0.72 ? 2.35 : 2.05;
      const targetX = clamp(pointer ? pointer.nx * maxX : 0, -maxX, maxX);
      const targetY = clamp(pointer ? -pointer.ny * maxY : 0, -maxY, maxY);
      const spring = 8.5;
      const damping = 4.1;
      state.flightPosition.vx += ((targetX - state.flightPosition.x) * spring - state.flightPosition.vx * damping) * dt;
      state.flightPosition.vy += ((targetY - state.flightPosition.y) * spring - state.flightPosition.vy * damping) * dt;
      state.flightPosition.x += state.flightPosition.vx * dt;
      state.flightPosition.y += state.flightPosition.vy * dt;
    } else {
      state.flightPosition.x *= Math.exp(-dt * 7);
      state.flightPosition.y *= Math.exp(-dt * 7);
      state.flightPosition.vx = 0;
      state.flightPosition.vy = 0;
    }

    const targetYaw = 0.12 + yawOffset + (state.dragging ? -state.yawVelocity * 0.6 : -state.yawVelocity * 0.22);
    state.yaw += (targetYaw - state.yaw) * (1 - Math.exp(-dt * 6));
    state.yawVelocity *= Math.exp(-dt * 4.8);

    const velocityTiltX = clamp(state.flightPosition.vy * 0.045, -0.16, 0.16) * flight;
    const velocityTiltY = clamp(state.flightPosition.vx * 0.035, -0.14, 0.14) * flight;
    state.tiltX += (velocityTiltX - state.tiltX) * (1 - Math.exp(-dt * 8));
    state.tiltY += (velocityTiltY - state.tiltY) * (1 - Math.exp(-dt * 8));

    droneRoot.position.x = mix(0, state.flightPosition.x, flight);
    droneRoot.position.y = mix(-0.16, state.flightPosition.y + 0.15 + bob, flight);
    droneRoot.position.z = mix(0, 0.5, flight);
    droneRoot.scale.setScalar(mix(0.92, camera.aspect < 0.72 ? 0.82 : 1.18, flight));
    attitude.rotation.set(state.tiltX, state.tiltY, -0.015 * flight);
    yawGroup.rotation.z = state.yaw;

    let level = 0;
    rotorDiscs.forEach((rotor) => {
      const active = (rotor.on && now >= rotor.spinAt) || (!rotor.on && now < rotor.spinAt);
      const target = active ? 1 : 0;
      const speedFactor = Math.max(0.05, SPIN_UP) * (target > rotor.speed ? 0.55 : 0.8);
      rotor.speed += (target - rotor.speed) * (1 - Math.exp(-dt / speedFactor));
      if (target === 0 && rotor.speed < 0.003) rotor.speed = 0;
      const revolutions = rotor.speed * PROP_SPEED;
      rotor.angle += rotor.direction * dt * Math.PI * 2 * revolutions * rotor.rate;
      if (rotor.speed < 0.14 && !rotor.on) {
        const snapped = Math.round(rotor.angle / Math.PI) * Math.PI;
        rotor.angle += (snapped - rotor.angle) * (1 - Math.exp(-dt * 5));
      }
      rotor.node.rotation.y = rotor.angle;
      rotor.phase += dt * Math.PI * 2 * revolutions * rotor.rate;
      const film = smooth(0.34, 0.74, rotor.speed);
      const bladeMaterial = propMaterials[rotor.name];
      if (bladeMaterial) {
        bladeMaterial.opacity = 1 - film;
        bladeMaterial.depthWrite = film < 0.5;
      }
      rotor.material.uniforms.uPhase.value = rotor.phase;
      rotor.material.uniforms.uA.value = film;
      rotor.material.uniforms.uStreak.value = clamp(rotor.speed * 1.3, 0, 1) * 0.85;
      rotor.disc.visible = film > 0.002 || rotor.speed > 0.01;
      rotor.disc.position.z = 0.77 + flight * 0.08;
      level += rotor.speed;
    });

    if (reduced) {
      state.progress = progress;
      droneRoot.position.set(0, -0.16, 0);
      droneRoot.scale.setScalar(0.92);
      attitude.rotation.set(0, 0, 0);
      yawGroup.rotation.z = 0.12;
    }

    const lightAngle = -0.58;
    const lightElevation = 0.66;
    sun.position.set(Math.cos(lightElevation) * Math.sin(lightAngle) * 34, Math.cos(lightElevation) * Math.cos(lightAngle) * 34, Math.sin(lightElevation) * 34);
    sun.target.position.set(0, 0, 0);
    sun.target.updateMatrixWorld();

    state.shadowFrame += 1;
    if (state.shadowFrame === 1 || state.shadowFrame % 3 === 0) {
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.clear();
    renderer.render(scene, camera);
    return { flight, spin: level / rotorDiscs.length };
  }

  return {
    renderer,
    scene,
    camera,
    drone: droneRoot,
    model: gltf.scene,
    setSize,
    setSpin,
    update,
    addYawVelocity(value) {
      state.yawVelocity += value;
    },
    get flight() {
      return state.progress;
    },
    get rotorLevel() {
      return rotorDiscs.reduce((sum, rotor) => sum + rotor.speed, 0) / rotorDiscs.length;
    },
  };
}

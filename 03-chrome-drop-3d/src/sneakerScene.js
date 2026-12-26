import * as THREE from 'three';

/**
 * Procedural Studio Lightroom Environment for razor-sharp liquid-chrome reflections.
 */
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xdad6ce);

  const addPanel = (color, intensity, pos, scale, rot = [0, 0, 0]) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Overhead studio softbox strips for crisp metallic specular ribbons
  addPanel(0xffffff, 4.6, [0, 7.2, 1.5], [14, 3.0, 1], [Math.PI / 2, 0, 0]);
  addPanel(0xfff4e0, 3.0, [0, 6.8, -5.2], [12, 2.5, 1], [Math.PI / 2.6, 0, 0]);
  // High-contrast side rim light strips
  addPanel(0xffffff, 3.6, [-8.2, 2.4, 3.0], [4.8, 7.2, 1], [0, Math.PI / 2.2, 0]);
  addPanel(0xffe5b8, 2.8, [8.2, 2.6, 2.2], [4.8, 6.8, 1], [0, -Math.PI / 2.2, 0]);
  // Deep negative-fill flags for jewel-like liquid chrome reflections
  addPanel(0x0d0c0b, 1.0, [0, 1.6, -8.2], [16, 6.5, 1], [0, 0, 0]);
  addPanel(0x161412, 1.0, [-7.2, -2.4, -3.0], [8, 5, 1], [0, Math.PI / 3, 0]);
  addPanel(0x1d1a18, 1.0, [7.2, -2.4, -3.0], [8, 5, 1], [0, -Math.PI / 3, 0]);
  // Warm floor bounce
  addPanel(0xe5e0d5, 1.25, [0, -5, 0], [18, 18, 1], [-Math.PI / 2, 0, 0]);

  const target = pmrem.fromScene(envScene, 0.028);
  pmrem.dispose();
  return target.texture;
}

/**
 * Procedural 3K woven twill carbon-fiber CanvasTexture.
 */
function createCarbonTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#121110';
  ctx.fillRect(0, 0, 128, 128);
  const step = 16;
  for (let y = 0; y < 128; y += step) {
    for (let x = 0; x < 128; x += step) {
      const diag = ((x + y) / step) % 2 === 0;
      const g = ctx.createLinearGradient(x, y, x + step, y + step);
      if (diag) {
        g.addColorStop(0, '#34302d');
        g.addColorStop(0.5, '#1b1917');
        g.addColorStop(1, '#0d0c0b');
      } else {
        g.addColorStop(0, '#0f0e0d');
        g.addColorStop(0.5, '#282522');
        g.addColorStop(1, '#11100f');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x + 0.5, y + 0.5, step - 1, step - 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Fine architectural knit weave bump texture.
 */
function createKnitBumpTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 5) {
    for (let x = 0; x < 128; x += 7) {
      ctx.fillStyle = (y / 5) % 2 === 0 ? '#a6a6a6' : '#666666';
      ctx.fillRect(x + ((y / 5) % 2) * 3, y, 4, 2.5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  return tex;
}

function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 122);
  g.addColorStop(0, 'rgba(12, 10, 9, 0.34)');
  g.addColorStop(0.45, 'rgba(12, 10, 9, 0.14)');
  g.addColorStop(0.8, 'rgba(12, 10, 9, 0.03)');
  g.addColorStop(1, 'rgba(12, 10, 9, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/**
 * Sleek anatomical sneaker sole contour in 2D (x: heel -1.32 -> toe +1.42).
 */
function createSoleShape(scale = 1.0) {
  const s = new THREE.Shape();
  const k = scale;
  s.moveTo(-1.32 * k, 0.0);
  s.bezierCurveTo(-1.32 * k, 0.39 * k, -0.82 * k, 0.45 * k, -0.34 * k, 0.38 * k);
  s.bezierCurveTo(0.08 * k, 0.33 * k, 0.46 * k, 0.51 * k, 0.94 * k, 0.45 * k);
  s.bezierCurveTo(1.26 * k, 0.38 * k, 1.43 * k, 0.21 * k, 1.43 * k, 0.01 * k);
  s.bezierCurveTo(1.43 * k, -0.20 * k, 1.22 * k, -0.40 * k, 0.86 * k, -0.43 * k);
  s.bezierCurveTo(0.44 * k, -0.46 * k, 0.08 * k, -0.29 * k, -0.32 * k, -0.33 * k);
  s.bezierCurveTo(-0.78 * k, -0.39 * k, -1.32 * k, -0.38 * k, -1.32 * k, 0.0);
  return s;
}

// =========================================================================
// CONTINUOUS C2-SMOOTH PARAMETRIC SHOE-LAST FUNCTIONS
// Used by BOTH the sculpted upper AND the flush Liquid-Chrome Exo-Cage
// so metallic ribs hug the exact surface with zero floating gaps.
// =========================================================================
const UPPER_X_MIN = -1.26;
const UPPER_X_MAX = 1.38;
const UPPER_Y_BASE = 0.165;

function halfWidthAt(t) {
  // Smooth anatomical width: heel 0.38 -> narrow waist 0.35 -> ball 0.45 -> sleek rounded toe
  const heel = 0.37 * Math.exp(-Math.pow((t - 0.14) / 0.22, 2));
  const ball = 0.44 * Math.exp(-Math.pow((t - 0.68) / 0.29, 2));
  const bridge = 0.33 * Math.exp(-Math.pow((t - 0.40) / 0.26, 2));
  const w = Math.max(heel, ball, bridge);
  // Smooth rounded nose & heel cap closure
  const heelEnd = Math.pow(Math.min(1, t / 0.08), 0.52);
  const toeEnd = Math.pow(Math.min(1, (1 - t) / 0.12), 0.52);
  return Math.max(0.02, w * heelEnd * toeEnd);
}

function ridgeHeightAt(t) {
  // C2-smooth luxury running silhouette:
  // sculpted rear collar peak -> smooth ankle scoop -> proud athletic instep -> low aerodynamic toe box
  const heelCollar = 0.66 * Math.exp(-Math.pow((t - 0.11) / 0.12, 2));
  const instep = 0.72 * Math.exp(-Math.pow((t - 0.40) / 0.19, 2));
  const vamp = 0.37 * Math.exp(-Math.pow((t - 0.74) / 0.26, 2));
  const raw = 0.12 + heelCollar + instep * 0.92 + vamp * 0.85 - 0.32 * Math.exp(-Math.pow((t - 0.23) / 0.085, 2));
  // Keep sculpted toe box height substantial right up to t=0.92 before rolling smoothly to sole
  const heelCap = Math.sin(Math.min(1, t / 0.06) * (Math.PI / 2));
  const toeCap = Math.pow(Math.sin(Math.min(1, (1 - t) / 0.10) * (Math.PI / 2)), 0.65);
  return Math.max(0.04, Math.min(0.84, raw * 0.86) * heelCap * toeCap);
}

/**
 * Evaluates a 3D point on the sculpted upper surface.
 * t in [0..1] (heel -> toe), s in [0..1] (0 = +Z outer edge, 0.5 = top ridge, 1 = -Z inner edge).
 */
function sampleUpperPoint(t, s, normalOut = 0) {
  const x = UPPER_X_MIN + t * (UPPER_X_MAX - UPPER_X_MIN);
  const hw = halfWidthAt(t) + normalOut;
  const rh = ridgeHeightAt(t) + normalOut * 0.85;
  const theta = s * Math.PI;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  const zOffset = 0.025 * Math.sin(t * Math.PI * 1.5);
  // Fuller athletic cross-section so forefoot feels sculpted and sculptural
  const z = zOffset + Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.78) * hw;

  // Gentle rocker rise at toe tip
  const rocker = 0.045 * Math.pow(Math.max(0, (t - 0.72) / 0.28), 2);
  // Subtle collar cavity dip around ankle opening (t ~ 0.15..0.33)
  const inCollar = t > 0.13 && t < 0.34;
  const collarDip = inCollar
    ? 0.24 * Math.sin(((t - 0.13) / 0.21) * Math.PI) * Math.pow(sinT, 3.2)
    : 0;

  const y = UPPER_Y_BASE + rocker + Math.pow(sinT, 0.72) * rh - collarDip;
  return new THREE.Vector3(x, y, z);
}

/**
 * Generates the smooth, high-poly sculpted sneaker upper BufferGeometry.
 */
function buildSculptedUpperGeometry() {
  const segU = 52;
  const segV = 28;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segU; i++) {
    const t = i / segU;
    for (let j = 0; j <= segV; j++) {
      const s = j / segV;
      const pt = sampleUpperPoint(t, s, 0);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(t * 2.2, s);
    }
  }

  const row = segV + 1;
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export const FINISH_PRESETS = {
  mercury: {
    index: 'NO. 01',
    label: 'Liquid Mercury',
    price: '$380',
    weight: '286g',
    shank: '3K Carbon',
    desc: 'Mirror-cast liquid metal exo-cage over an architectural woven upper, suspended on a forged carbon torsion plate and optical air chambers.',
    cage: { color: 0xf1f5f9, metalness: 0.98, roughness: 0.06, clearcoat: 1.0 },
    upper: { color: 0xeae7e0, metalness: 0.05, roughness: 0.78 },
    collar: { color: 0x1c1917, metalness: 0.1, roughness: 0.65 },
    midsole: { color: 0xf7f5f0, metalness: 0.04, roughness: 0.34 },
    outsole: { color: 0x221f1d, metalness: 0.12, roughness: 0.6 },
    pod: { color: 0xd4a14a, emissive: 0x7c5310, emissiveIntensity: 0.34 },
    laces: { color: 0x292524 },
    accentMetal: { color: 0xc99636, metalness: 0.94, roughness: 0.16 },
    ring: 0xa16207,
  },
  gold: {
    index: 'NO. 02',
    label: 'Atelier Gold',
    price: '$420',
    weight: '294g',
    shank: 'Gold-Weave',
    desc: '24K satin-brushed brass exo-cage sculpted over espresso obsidian knit, anchored by warm alabaster midsole geometry and champagne optics.',
    cage: { color: 0xdba84b, metalness: 0.96, roughness: 0.14, clearcoat: 0.88 },
    upper: { color: 0x24201e, metalness: 0.08, roughness: 0.82 },
    collar: { color: 0x141210, metalness: 0.1, roughness: 0.6 },
    midsole: { color: 0xf5f0e6, metalness: 0.04, roughness: 0.34 },
    outsole: { color: 0x1c1917, metalness: 0.15, roughness: 0.58 },
    pod: { color: 0xe6b85c, emissive: 0x926214, emissiveIntensity: 0.4 },
    laces: { color: 0x141210 },
    accentMetal: { color: 0xf0c975, metalness: 0.95, roughness: 0.14 },
    ring: 0xa16207,
  },
  obsidian: {
    index: 'NO. 03',
    label: 'Obsidian Carbon',
    price: '$410',
    weight: '274g',
    shank: 'Forged 6K',
    desc: 'Stealth smoked-chrome armor over matte triple-black engineered knit, paired with titanium-tinted optical air chambers and raw carbon.',
    cage: { color: 0x7b8391, metalness: 0.98, roughness: 0.08, clearcoat: 1.0 },
    upper: { color: 0x191817, metalness: 0.08, roughness: 0.84 },
    collar: { color: 0x0e0d0c, metalness: 0.12, roughness: 0.55 },
    midsole: { color: 0x242220, metalness: 0.18, roughness: 0.38 },
    outsole: { color: 0x0c0b0a, metalness: 0.12, roughness: 0.6 },
    pod: { color: 0xd9a441, emissive: 0x8f5b0d, emissiveIntensity: 0.48 },
    laces: { color: 0x2e2b29 },
    accentMetal: { color: 0xd9aa52, metalness: 0.94, roughness: 0.14 },
    ring: 0xd9a441,
  },
  alabaster: {
    index: 'NO. 04',
    label: 'Alabaster Pearl',
    price: '$395',
    weight: '282g',
    shank: 'Titanium',
    desc: 'Brushed platinum-pearl cage fusing seamlessly into pure chalk knit, finished with burnished antique-gold hardware and frost air pods.',
    cage: { color: 0xf7f7f5, metalness: 0.9, roughness: 0.12, clearcoat: 0.96 },
    upper: { color: 0xf9f8f5, metalness: 0.04, roughness: 0.74 },
    collar: { color: 0xd8d4cb, metalness: 0.08, roughness: 0.66 },
    midsole: { color: 0xffffff, metalness: 0.03, roughness: 0.28 },
    outsole: { color: 0xc8c3b9, metalness: 0.08, roughness: 0.58 },
    pod: { color: 0xc29848, emissive: 0x785616, emissiveIntensity: 0.28 },
    laces: { color: 0xe7e4dd },
    accentMetal: { color: 0xb6862e, metalness: 0.92, roughness: 0.16 },
    ring: 0xa16207,
  },
};

export const CAMERA_PRESETS = {
  studio: { theta: 0.48, phi: 0.21, dist: 4.35, targetY: 0.26 },
  profile: { theta: 0.02, phi: 0.07, dist: 4.25, targetY: 0.24 },
  top: { theta: 0.30, phi: 1.02, dist: 4.55, targetY: 0.14 },
};

export function createSneakerScene(container) {
  const width = container.clientWidth || 640;
  const height = container.clientHeight || 480;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  const envTexture = createStudioEnvironment(renderer);
  scene.environment = envTexture;

  scene.add(new THREE.AmbientLight(0xfffdf8, 0.58));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
  keyLight.position.set(4.5, 7.5, 5.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffe6bd, 1.15);
  rimLight.position.set(-5.5, 4.0, -4.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xdbe8ff, 0.52);
  fillLight.position.set(-3.0, 1.8, 5.0);
  scene.add(fillLight);

  const carbonTex = createCarbonTexture();
  const knitBump = createKnitBumpTexture();
  const preset0 = FINISH_PRESETS.mercury;

  const mats = {
    cage: new THREE.MeshPhysicalMaterial({
      color: preset0.cage.color,
      metalness: preset0.cage.metalness,
      roughness: preset0.cage.roughness,
      clearcoat: preset0.cage.clearcoat,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.9,
    }),
    upper: new THREE.MeshStandardMaterial({
      color: preset0.upper.color,
      metalness: preset0.upper.metalness,
      roughness: preset0.upper.roughness,
      bumpMap: knitBump,
      bumpScale: 0.016,
      side: THREE.DoubleSide,
    }),
    collar: new THREE.MeshStandardMaterial({
      color: preset0.collar.color,
      metalness: preset0.collar.metalness,
      roughness: preset0.collar.roughness,
    }),
    midsole: new THREE.MeshStandardMaterial({
      color: preset0.midsole.color,
      metalness: preset0.midsole.metalness,
      roughness: preset0.midsole.roughness,
    }),
    outsole: new THREE.MeshStandardMaterial({
      color: preset0.outsole.color,
      metalness: preset0.outsole.metalness,
      roughness: preset0.outsole.roughness,
    }),
    carbon: new THREE.MeshStandardMaterial({
      map: carbonTex,
      roughness: 0.34,
      metalness: 0.45,
      envMapIntensity: 1.25,
    }),
    pod: new THREE.MeshPhysicalMaterial({
      color: preset0.pod.color,
      emissive: preset0.pod.emissive,
      emissiveIntensity: preset0.pod.emissiveIntensity,
      metalness: 0.25,
      roughness: 0.06,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.8,
    }),
    laces: new THREE.MeshStandardMaterial({
      color: preset0.laces.color,
      roughness: 0.72,
      metalness: 0.05,
    }),
    accentMetal: new THREE.MeshStandardMaterial({
      color: preset0.accentMetal.color,
      metalness: preset0.accentMetal.metalness,
      roughness: preset0.accentMetal.roughness,
      envMapIntensity: 1.75,
    }),
    ring: new THREE.MeshBasicMaterial({
      color: preset0.ring,
      transparent: true,
      opacity: 0.36,
    }),
  };

  const sneakerRoot = new THREE.Group();
  scene.add(sneakerRoot);

  // Gallery floor shadow + precision machined turntable ring
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.55), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.set(0.05, -0.32, 0);
  scene.add(shadowDisc);

  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.0085, 12, 96), mats.ring);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.set(0, -0.31, 0);
  scene.add(ringMesh);

  // =========================================================================
  // LAYER 1: SCULPTED TRACTION OUTSOLE
  // =========================================================================
  const outsoleGroup = new THREE.Group();
  const soleShape = createSoleShape(1.0);
  const outsoleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.062,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 32,
  });
  outsoleGeo.rotateX(-Math.PI / 2);
  const outsoleMesh = new THREE.Mesh(outsoleGeo, mats.outsole);
  outsoleMesh.position.y = -0.075;
  outsoleGroup.add(outsoleMesh);

  // Sculpted forefoot & heel traction pods
  const treadXs = [-1.02, -0.70, -0.34, 0.16, 0.52, 0.86, 1.14];
  for (const tx of treadXs) {
    const w = tx < -0.5 ? 0.56 : tx < 0.05 ? 0.42 : tx < 0.9 ? 0.64 : 0.38;
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.032, w), mats.outsole);
    lug.position.set(tx, -0.095, 0.008);
    lug.rotation.y = tx > 0 ? 0.09 : -0.05;
    outsoleGroup.add(lug);
  }
  sneakerRoot.add(outsoleGroup);

  // =========================================================================
  // LAYER 2: SLEEK SCULPTED MIDSOLE + OPTICAL AIR-PODS
  // =========================================================================
  const midsoleGroup = new THREE.Group();
  const midShape = createSoleShape(0.985);
  const midGeo = new THREE.ExtrudeGeometry(midShape, {
    depth: 0.145,
    bevelEnabled: true,
    bevelThickness: 0.038,
    bevelSize: 0.028,
    bevelSegments: 4,
    curveSegments: 32,
  });
  midGeo.rotateX(-Math.PI / 2);
  const midsoleMesh = new THREE.Mesh(midGeo, mats.midsole);
  midsoleMesh.position.y = 0.0;
  midsoleGroup.add(midsoleMesh);

  // Subtle aerodynamic rear heel wedge lift (gives athletic pitch)
  const heelWedgeGeo = new THREE.CylinderGeometry(0.32, 0.40, 0.18, 24, 1, false, Math.PI * 0.58, Math.PI * 0.84);
  const heelWedge = new THREE.Mesh(heelWedgeGeo, mats.midsole);
  heelWedge.position.set(-1.02, 0.085, 0);
  heelWedge.scale.set(1.12, 1, 0.94);
  midsoleGroup.add(heelWedge);

  // Optical Air-Pod Chambers (flush recessed in lateral & medial heel + forefoot)
  for (const side of [-1, 1]) {
    const heelPod = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.36, 10, 18), mats.pod);
    heelPod.rotation.z = Math.PI / 2;
    heelPod.rotation.y = side * -0.05;
    heelPod.position.set(-0.74, 0.088, side * 0.355);
    midsoleGroup.add(heelPod);

    const podRim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.011, 8, 28), mats.accentMetal);
    podRim.scale.set(2.55, 0.78, 1);
    podRim.position.set(-0.74, 0.088, side * 0.405);
    midsoleGroup.add(podRim);

    const forePod = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.22, 8, 16), mats.pod);
    forePod.rotation.z = Math.PI / 2;
    forePod.rotation.y = side * 0.07;
    forePod.position.set(0.56, 0.075, side * 0.395);
    midsoleGroup.add(forePod);

    // Flush metallic speed contour tucked cleanly inside midsole profile (zero overhanging ends)
    const waveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.14, 0.13, side * 0.34),
      new THREE.Vector3(-0.68, 0.16, side * 0.415),
      new THREE.Vector3(-0.08, 0.095, side * 0.365),
      new THREE.Vector3(0.58, 0.13, side * 0.445),
      new THREE.Vector3(1.12, 0.085, side * 0.32),
    ]);
    midsoleGroup.add(new THREE.Mesh(new THREE.TubeGeometry(waveCurve, 36, 0.018, 10, false), mats.accentMetal));
  }
  sneakerRoot.add(midsoleGroup);

  // =========================================================================
  // LAYER 3: FORGED CARBON TORSION SHANK PLATE
  // =========================================================================
  const carbonPlateGroup = new THREE.Group();
  const plateShape = createSoleShape(0.86);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 28,
  });
  plateGeo.rotateX(-Math.PI / 2);
  const plateMesh = new THREE.Mesh(plateGeo, mats.carbon);
  plateMesh.position.y = 0.155;
  carbonPlateGroup.add(plateMesh);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.02, 0.045), mats.accentMetal);
    wing.position.set(-0.08, 0.175, side * 0.31);
    wing.rotation.y = side * -0.07;
    carbonPlateGroup.add(wing);
  }
  sneakerRoot.add(carbonPlateGroup);

  // =========================================================================
  // LAYER 4: SCULPTED ANATOMICAL KNIT UPPER + COLLAR + LACES
  // =========================================================================
  const upperGroup = new THREE.Group();
  const upperMesh = new THREE.Mesh(buildSculptedUpperGeometry(), mats.upper);
  upperGroup.add(upperMesh);

  // Continuous sleek mudguard foxing trim uniting upper seamlessly into midsole
  const foxPts = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const t = 0.5 + 0.48 * Math.cos(a);
    const s = Math.sin(a) >= 0 ? 0.03 : 0.97;
    foxPts.push(sampleUpperPoint(t, s, 0.008));
  }
  const foxCurve = new THREE.CatmullRomCurve3(foxPts, true);
  upperGroup.add(new THREE.Mesh(new THREE.TubeGeometry(foxCurve, 56, 0.024, 10, true), mats.midsole));

  // Padded ergonomic ankle collar rim tracing exact upper collar contour
  const collarPoints = [];
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    const tCol = 0.23 + Math.cos(a) * 0.125;
    const sCol = 0.5 + Math.sin(a) * 0.23;
    const p = sampleUpperPoint(tCol, sCol, 0.015);
    p.y += 0.035;
    collarPoints.push(p);
  }
  const collarCurve = new THREE.CatmullRomCurve3(collarPoints, true);
  upperGroup.add(new THREE.Mesh(new THREE.TubeGeometry(collarCurve, 44, 0.046, 12, true), mats.collar));

  // Dark suede inner ankle liner recessed inside collar
  const cavity = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.20, 24), mats.collar);
  cavity.position.set(-0.65, 0.58, 0.01);
  cavity.scale.set(1.24, 1, 0.92);
  upperGroup.add(cavity);

  // Sculpted rounded tongue pill + brushed gold crest emblem
  const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.28, 10, 16), mats.upper);
  tongue.scale.set(1.0, 1.0, 0.42);
  tongue.position.set(-0.24, 0.78, 0.01);
  tongue.rotation.z = -0.58;
  tongue.rotation.y = Math.PI / 2;
  upperGroup.add(tongue);

  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.17), mats.accentMetal);
  crest.position.set(-0.25, 0.855, 0.01);
  crest.rotation.z = -0.35;
  upperGroup.add(crest);

  // Sculpted Heel Pull-Tab Ribbon
  const heelTop = sampleUpperPoint(0.08, 0.5, 0.01);
  const pullCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(heelTop.x - 0.02, heelTop.y - 0.04, 0),
    new THREE.Vector3(heelTop.x - 0.19, heelTop.y + 0.10, 0),
    new THREE.Vector3(heelTop.x - 0.07, heelTop.y + 0.13, 0),
    new THREE.Vector3(heelTop.x + 0.03, heelTop.y + 0.01, 0),
  ]);
  upperGroup.add(new THREE.Mesh(new THREE.TubeGeometry(pullCurve, 18, 0.018, 8, false), mats.accentMetal));

  // Crisscrossed Tubular Laces hugging exact upper surface across instep
  for (let i = 0; i < 5; i++) {
    const t1 = 0.42 + i * 0.068;
    const t2 = t1 + 0.048;
    const pL1 = sampleUpperPoint(t1, 0.30, 0.015);
    const pR1 = sampleUpperPoint(t1, 0.70, 0.015);
    const pL2 = sampleUpperPoint(t2, 0.30, 0.015);
    const pR2 = sampleUpperPoint(t2, 0.70, 0.015);
    const midTop = sampleUpperPoint((t1 + t2) * 0.5, 0.50, 0.032);

    for (const pEye of [pL1, pR1]) {
      const eyelet = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0075, 8, 16), mats.accentMetal);
      eyelet.position.copy(pEye);
      eyelet.rotation.x = Math.PI / 2;
      upperGroup.add(eyelet);
    }

    const laceA = new THREE.CatmullRomCurve3([pL1, midTop, pR2]);
    const laceB = new THREE.CatmullRomCurve3([pR1, midTop, pL2]);
    upperGroup.add(new THREE.Mesh(new THREE.TubeGeometry(laceA, 14, 0.0145, 8, false), mats.laces));
    upperGroup.add(new THREE.Mesh(new THREE.TubeGeometry(laceB, 14, 0.0145, 8, false), mats.laces));
  }
  sneakerRoot.add(upperGroup);

  // =========================================================================
  // LAYER 5: SURFACE-HUGGING LIQUID-CHROME EXO-CAGE
  // Every curve is sampled directly off sampleUpperPoint() + tiny surface offset!
  // =========================================================================
  const cageGroup = new THREE.Group();

  // Rear Liquid-Chrome Heel Stabilizer Arc wrapping flush around heel counter
  const heelArcPts = [
    sampleUpperPoint(0.24, 0.06, 0.022),
    sampleUpperPoint(0.12, 0.14, 0.025),
    sampleUpperPoint(0.04, 0.32, 0.028),
    sampleUpperPoint(0.02, 0.50, 0.032),
    sampleUpperPoint(0.04, 0.68, 0.028),
    sampleUpperPoint(0.12, 0.86, 0.025),
    sampleUpperPoint(0.24, 0.94, 0.022),
  ];
  cageGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(heelArcPts), 44, 0.036, 14, false), mats.cage)
  );

  // Sculpted Liquid-Chrome Exo-Ribs on BOTH Lateral (s < 0.5) and Medial (s > 0.5) sides
  for (const isInner of [false, true]) {
    const sAt = (offsetFromEdge) => (isInner ? 1 - offsetFromEdge : offsetFromEdge);

    // Sweeping Primary Liquid-Metal Ribbon (heel -> midfoot -> forefoot -> toe wrap)
    const rib1Pts = [
      sampleUpperPoint(0.08, sAt(0.24), 0.024),
      sampleUpperPoint(0.24, sAt(0.28), 0.024),
      sampleUpperPoint(0.44, sAt(0.16), 0.024),
      sampleUpperPoint(0.68, sAt(0.22), 0.024),
      sampleUpperPoint(0.89, sAt(0.12), 0.022),
    ];
    cageGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rib1Pts), 44, 0.034, 14, false), mats.cage)
    );

    // Secondary Kinetic Cage Rib climbing smoothly into lace eyelets
    const rib2Pts = [
      sampleUpperPoint(0.22, sAt(0.08), 0.022),
      sampleUpperPoint(0.38, sAt(0.22), 0.024),
      sampleUpperPoint(0.52, sAt(0.32), 0.022),
      sampleUpperPoint(0.66, sAt(0.26), 0.022),
    ];
    cageGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rib2Pts), 32, 0.026, 12, false), mats.cage)
    );

    // Forefoot Sculptural Claw Rib curving cleanly along toe saddle
    const rib3Pts = [
      sampleUpperPoint(0.46, sAt(0.07), 0.02),
      sampleUpperPoint(0.64, sAt(0.14), 0.022),
      sampleUpperPoint(0.80, sAt(0.18), 0.022),
      sampleUpperPoint(0.94, sAt(0.09), 0.02),
    ];
    cageGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rib3Pts), 30, 0.022, 12, false), mats.cage)
    );

    // Sculpted teardrop liquid-chrome side emblem flush on midfoot flank
    const badgePos = sampleUpperPoint(0.40, sAt(0.18), 0.024);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), mats.cage);
    fin.scale.set(2.25, 0.40, 0.28);
    fin.position.copy(badgePos);
    fin.rotation.z = -0.18;
    fin.rotation.y = isInner ? -0.12 : 0.12;
    cageGroup.add(fin);
  }

  // Flush Liquid-Chrome Toe Bumper Crown hugging exact toe nose contour
  const toeCrownPts = [
    sampleUpperPoint(0.84, 0.07, 0.02),
    sampleUpperPoint(0.93, 0.14, 0.022),
    sampleUpperPoint(0.985, 0.50, 0.024),
    sampleUpperPoint(0.93, 0.86, 0.022),
    sampleUpperPoint(0.84, 0.93, 0.02),
  ];
  cageGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(toeCrownPts), 32, 0.026, 12, false), mats.cage)
  );

  sneakerRoot.add(cageGroup);
  sneakerRoot.position.set(-0.04, -0.02, 0);

  // =========================================================================
  // INTERACTIVE STATE (ORBIT, EXPLODE, COLORWAY MORPH)
  // =========================================================================
  const state = {
    exploded: false,
    explodeProgress: 0,
    theta: CAMERA_PRESETS.studio.theta,
    phi: CAMERA_PRESETS.studio.phi,
    dist: CAMERA_PRESETS.studio.dist,
    targetY: CAMERA_PRESETS.studio.targetY,
    goalTheta: CAMERA_PRESETS.studio.theta,
    goalPhi: CAMERA_PRESETS.studio.phi,
    goalDist: CAMERA_PRESETS.studio.dist,
    goalTargetY: CAMERA_PRESETS.studio.targetY,
    autoRotate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  const targetColors = {
    cage: new THREE.Color(preset0.cage.color),
    upper: new THREE.Color(preset0.upper.color),
    collar: new THREE.Color(preset0.collar.color),
    midsole: new THREE.Color(preset0.midsole.color),
    outsole: new THREE.Color(preset0.outsole.color),
    pod: new THREE.Color(preset0.pod.color),
    podEmissive: new THREE.Color(preset0.pod.emissive),
    laces: new THREE.Color(preset0.laces.color),
    accentMetal: new THREE.Color(preset0.accentMetal.color),
    ring: new THREE.Color(preset0.ring),
    cageRough: preset0.cage.roughness,
    cageMetal: preset0.cage.metalness,
  };

  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', (e) => {
    state.dragging = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    dom.setPointerCapture?.(e.pointerId);
  });
  window.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.goalTheta -= dx * 0.0085;
    state.goalPhi = Math.max(-0.1, Math.min(1.18, state.goalPhi + dy * 0.006));
  });
  window.addEventListener('pointerup', () => {
    state.dragging = false;
  });

  function setFinish(key) {
    const p = FINISH_PRESETS[key] || FINISH_PRESETS.mercury;
    targetColors.cage.setHex(p.cage.color);
    targetColors.upper.setHex(p.upper.color);
    targetColors.collar.setHex(p.collar.color);
    targetColors.midsole.setHex(p.midsole.color);
    targetColors.outsole.setHex(p.outsole.color);
    targetColors.pod.setHex(p.pod.color);
    targetColors.podEmissive.setHex(p.pod.emissive);
    targetColors.laces.setHex(p.laces.color);
    targetColors.accentMetal.setHex(p.accentMetal.color);
    targetColors.ring.setHex(p.ring);
    targetColors.cageRough = p.cage.roughness;
    targetColors.cageMetal = p.cage.metalness;
    mats.pod.emissiveIntensity = p.pod.emissiveIntensity;
  }

  function setExploded(flag) {
    state.exploded = Boolean(flag);
  }

  function setCameraPreset(presetName) {
    const p = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.studio;
    state.goalTheta = p.theta;
    state.goalPhi = p.phi;
    state.goalDist = p.dist;
    state.goalTargetY = p.targetY;
  }

  function handleResize() {
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 480;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  const ro = new ResizeObserver(handleResize);
  ro.observe(container);

  const clock = new THREE.Clock();
  let rafId = 0;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();
    const k = 1 - Math.exp(-dt * 8.0);
    const ck = 1 - Math.exp(-dt * 10.0);

    if (state.autoRotate && !state.dragging) {
      state.goalTheta += dt * 0.36;
    }

    state.theta += (state.goalTheta - state.theta) * k;
    state.phi += (state.goalPhi - state.phi) * k;
    state.dist += (state.goalDist - state.dist) * k;
    state.targetY += (state.goalTargetY - state.targetY) * k;

    const targetExp = state.exploded ? 1 : 0;
    state.explodeProgress += (targetExp - state.explodeProgress) * (1 - Math.exp(-dt * 7.5));
    const e = state.explodeProgress;

    const hoverY = Math.sin(t * 1.9) * 0.04;
    sneakerRoot.position.y = -0.02 + hoverY + e * 0.08;
    sneakerRoot.rotation.z = Math.sin(t * 1.1) * 0.022 + e * 0.035;

    outsoleGroup.position.y = -0.34 * e;
    midsoleGroup.position.y = -0.14 * e;
    carbonPlateGroup.position.y = 0.06 * e;
    carbonPlateGroup.rotation.z = 0.035 * e;
    upperGroup.position.y = 0.24 * e;
    cageGroup.position.y = 0.48 * e;
    cageGroup.scale.setScalar(1 + 0.04 * e);

    shadowMat.opacity = Math.max(0.35, 0.85 - e * 0.32 - hoverY * 1.2);
    ringMesh.rotation.z = t * 0.25;

    mats.cage.color.lerp(targetColors.cage, ck);
    mats.cage.roughness += (targetColors.cageRough - mats.cage.roughness) * ck;
    mats.cage.metalness += (targetColors.cageMetal - mats.cage.metalness) * ck;
    mats.upper.color.lerp(targetColors.upper, ck);
    mats.collar.color.lerp(targetColors.collar, ck);
    mats.midsole.color.lerp(targetColors.midsole, ck);
    mats.outsole.color.lerp(targetColors.outsole, ck);
    mats.pod.color.lerp(targetColors.pod, ck);
    mats.pod.emissive.lerp(targetColors.podEmissive, ck);
    mats.laces.color.lerp(targetColors.laces, ck);
    mats.accentMetal.color.lerp(targetColors.accentMetal, ck);
    mats.ring.color.lerp(targetColors.ring, ck);

    const aspectBoost = camera.aspect < 1.15 ? 1.18 : 1.0;
    const d = state.dist * aspectBoost * (1 + e * 0.14);
    const cosPhi = Math.cos(state.phi);
    camera.position.set(
      Math.sin(state.theta) * cosPhi * d,
      state.targetY + Math.sin(state.phi) * d,
      Math.cos(state.theta) * cosPhi * d
    );
    camera.lookAt(0, state.targetY + e * 0.08, 0);

    renderer.render(scene, camera);
  }
  animate();

  return {
    setFinish,
    setExploded,
    setCameraPreset,
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
    },
  };
}

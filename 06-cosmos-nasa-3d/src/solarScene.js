import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SOLAR_BODIES } from './planets.js';

function createSolarGlowTexture(innerHex, outerHex) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255, 252, 232, 1.0)');
  g.addColorStop(0.18, innerHex);
  g.addColorStop(0.48, outerHex);
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAtmosphereMesh(radius, hexColor, intensity = 0.72) {
  const geo = new THREE.SphereGeometry(radius * 1.032, 40, 40);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(hexColor) },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float rim = 1.0 - max(0.0, dot(viewDir, vNormal));
        float glow = pow(rim, 3.8) * uIntensity;
        gl_FragColor = vec4(uColor, glow);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  return new THREE.Mesh(geo, mat);
}

function buildStarfield() {
  const count = 2600;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const palette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#cfe6ff'),
    new THREE.Color('#ffe5c2'),
    new THREE.Color('#9ec5ff'),
  ];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    const r = 130 + rand() * 140;
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    // Concentrate slightly near galactic plane for subtle Milky Way realism
    const latBias = rand() < 0.35 ? u * 0.24 : u;
    const s = Math.sqrt(Math.max(0, 1 - latBias * latBias));
    pos[i * 3] = r * s * Math.cos(theta);
    pos[i * 3 + 1] = r * latBias;
    pos[i * 3 + 2] = r * s * Math.sin(theta);

    const c = palette[Math.floor(rand() * palette.length)];
    const lum = 0.5 + rand() * 0.5;
    col[i * 3] = c.r * lum;
    col[i * 3 + 1] = c.g * lum;
    col[i * 3 + 2] = c.b * lum;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.72,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
}

function buildAsteroidBelt() {
  const count = 900;
  const pos = new Float32Array(count * 3);
  let seed = 9917;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 12.15 + (rand() - 0.5) * 1.4;
    const y = (rand() - 0.5) * 0.45;
    pos[i * 3] = Math.cos(angle) * dist;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = Math.sin(angle) * dist;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0x94a3b8,
    size: 0.14,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

function buildOrbitRing(radius, accent) {
  const pts = [];
  const segs = 128;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({
    color: accent,
    transparent: true,
    opacity: 0.24,
  });
  return new THREE.LineLoop(geo, mat);
}

export class SolarSystemScene {
  constructor(canvas, { onProgress, onReady }) {
    this.canvas = canvas;
    this.onProgress = onProgress;
    this.onReady = onReady;
    this.isReelMode = new URLSearchParams(window.location.search).get('reel') === '1';

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#02040a');

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.05, 600);
    this.camera.position.set(0, 15.5, 29.5);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isReelMode ? 1.25 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    // Cinematic space lighting: bright solar point light + key directional light for macro clarity
    const ambient = new THREE.AmbientLight(0x1e2c4a, 0.42);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x0b1020, 0.28);
    this.scene.add(hemi);

    this.sunLight = new THREE.PointLight(0xfff4e0, 5.2, 220, 0.32);
    this.sunLight.position.set(0, 0, 0);
    this.scene.add(this.sunLight);

    // Subtle macro key light that tracks the focused planet so terminator lighting is dramatic & readable
    this.macroKeyLight = new THREE.DirectionalLight(0xfff6e5, 2.3);
    this.macroKeyLight.position.set(-14, 7, 12);
    this.scene.add(this.macroKeyLight);

    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    this.rimLight.position.set(12, -5, -14);
    this.scene.add(this.rimLight);

    // Environment layers
    this.starfield = buildStarfield();
    this.scene.add(this.starfield);

    this.asteroidBelt = buildAsteroidBelt();
    this.scene.add(this.asteroidBelt);

    this.bodies = new Map();
    this.orbitLines = [];
    this.focusId = null; // null = Solar System Overview
    this.timeWarp = 1;
    this.simTime = 0;

    // Smooth camera state
    this.camYaw = 0.25;
    this.camPitch = 0.38;
    this.targetCamYaw = 0.25;
    this.targetCamPitch = 0.38;
    this.currentLookAt = new THREE.Vector3(0, -1.6, 0);
    this.currentCamPos = new THREE.Vector3(0, 15.5, 29.5);

    this.dragging = false;
    this.lastPtrX = 0;
    this.lastPtrY = 0;

    this.bindEvents();
    this.loadAllNasaModels();

    this.lastNow = performance.now();
    this.framesRendered = 0;
    this.readyFired = false;
    this.modelsLoaded = false;

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPtrX;
      const dy = e.clientY - this.lastPtrY;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;
      this.targetCamYaw -= dx * 0.0065;
      this.targetCamPitch = Math.max(-0.55, Math.min(1.15, this.targetCamPitch + dy * 0.005));
    });
    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });
  }

  async loadGltfWithFallback(loader, localUrl, nasaUrl) {
    try {
      return await loader.loadAsync(localUrl);
    } catch {
      return await loader.loadAsync(nasaUrl);
    }
  }

  async loadAllNasaModels() {
    const loader = new GLTFLoader();
    let loadedCount = 0;

    await Promise.all(
      SOLAR_BODIES.map(async (cfg) => {
        const gltf = await this.loadGltfWithFallback(loader, cfg.localUrl, cfg.nasaUrl);
        const root = new THREE.Group();
        const tiltGroup = new THREE.Group();
        tiltGroup.rotation.z = THREE.MathUtils.degToRad(cfg.axialTiltDeg || 0);
        root.add(tiltGroup);

        const model = gltf.scene;
        const normScale = cfg.overviewRadius / cfg.rawRadius;
        model.scale.setScalar(normScale);

        // Tune official NASA materials for ultra hyper-realistic space rendering
        model.traverse((obj) => {
          if (!obj.isMesh) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            if (!mat) continue;
            if (cfg.id === 'sun') {
              if (mat.map) {
                mat.emissiveMap = mat.map;
                mat.emissive = new THREE.Color('#ffaa3b');
                mat.emissiveIntensity = 1.65;
                mat.roughness = 0.9;
                mat.metalness = 0;
              }
            } else {
              if (typeof mat.roughness === 'number') {
                mat.roughness = cfg.id === 'earth' ? 0.58 : 0.82;
              }
              if (typeof mat.metalness === 'number') {
                mat.metalness = cfg.id === 'earth' ? 0.08 : 0.02;
              }
              if (cfg.id === 'saturn' && mat.transparent) {
                mat.side = THREE.DoubleSide;
              }
            }
            mat.needsUpdate = true;
          }
        });

        tiltGroup.add(model);

        // Add subtle physical atmospheric Fresnel rim shell or solar corona
        if (cfg.id === 'sun') {
          const glowTex = createSolarGlowTexture('rgba(255, 168, 52, 0.56)', 'rgba(255, 92, 12, 0.16)');
          const spriteMat = new THREE.SpriteMaterial({
            map: glowTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const corona = new THREE.Sprite(spriteMat);
          corona.scale.setScalar(cfg.overviewRadius * 3.15);
          root.add(corona);
        } else if (cfg.id !== 'mercury') {
          const atmoIntensity = cfg.id === 'earth' ? 0.85 : cfg.id === 'saturn' || cfg.id === 'mars' ? 0.28 : 0.42;
          const atmo = createAtmosphereMesh(cfg.overviewRadius, cfg.atmoColor, atmoIntensity);
          tiltGroup.add(atmo);
        }

        const angle = cfg.initialAngle || 0;
        root.position.set(Math.cos(angle) * cfg.orbitRadius, 0, Math.sin(angle) * cfg.orbitRadius);
        this.scene.add(root);

        if (cfg.orbitRadius > 0) {
          const ring = buildOrbitRing(cfg.orbitRadius, cfg.accent);
          this.scene.add(ring);
          this.orbitLines.push(ring);
        }

        this.bodies.set(cfg.id, {
          cfg,
          root,
          tiltGroup,
          model,
          angle,
        });

        loadedCount += 1;
        this.onProgress?.(loadedCount, SOLAR_BODIES.length);
      })
    );

    this.modelsLoaded = true;
  }

  setFocus(id) {
    this.focusId = id;
    if (id === null) {
      this.targetCamYaw = 0.28;
      this.targetCamPitch = 0.46;
    } else if (id === 'saturn') {
      this.targetCamYaw = 0.65;
      this.targetCamPitch = 0.24;
    } else if (id === 'earth') {
      this.targetCamYaw = -0.52;
      this.targetCamPitch = 0.14;
    } else if (id === 'mars') {
      this.targetCamYaw = 0.42;
      this.targetCamPitch = 0.12;
    } else {
      this.targetCamYaw = 0.35;
      this.targetCamPitch = 0.16;
    }
  }

  setTimeWarp(mult) {
    this.timeWarp = mult;
  }

  animate(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
    this.lastNow = now;
    this.simTime += dt;

    // Gentle auto-orbit drift when not dragging
    if (!this.dragging) {
      this.targetCamYaw += dt * (this.focusId ? 0.18 : 0.085);
    }

    // Orbit & axial spin of every official NASA 3D body
    const orbitFactor = this.focusId ? 0.08 * this.timeWarp : 0.35 * this.timeWarp;
    for (const entry of this.bodies.values()) {
      const { cfg, root, model } = entry;
      if (cfg.orbitRadius > 0) {
        entry.angle += cfg.orbitSpeed * dt * orbitFactor;
        root.position.set(Math.cos(entry.angle) * cfg.orbitRadius, 0, Math.sin(entry.angle) * cfg.orbitRadius);
      }
      model.rotation.y += cfg.spinSpeed * dt;
    }

    this.asteroidBelt.rotation.y += dt * 0.025 * this.timeWarp;
    this.starfield.rotation.y += dt * 0.004;

    // Smooth camera interpolation
    this.camYaw += (this.targetCamYaw - this.camYaw) * Math.min(1, dt * 4.5);
    this.camPitch += (this.targetCamPitch - this.camPitch) * Math.min(1, dt * 4.5);

    // Fade orbit lines gently when zoomed into macro planet view
    const targetRingOpacity = this.focusId ? 0.07 : 0.25;
    for (const line of this.orbitLines) {
      line.material.opacity += (targetRingOpacity - line.material.opacity) * Math.min(1, dt * 4);
    }

    const desiredLook = new THREE.Vector3();
    const desiredCam = new THREE.Vector3();

    if (this.focusId && this.bodies.has(this.focusId)) {
      const { cfg, root } = this.bodies.get(this.focusId);
      const dist = cfg.focusDistance;
      // Offset lookAt downward so the NASA 3D planet frames cleanly in the upper 52% above the Liquid Glass card
      const verticalLift = cfg.overviewRadius * 0.56;
      desiredLook.copy(root.position).add(new THREE.Vector3(0, -verticalLift, 0));
      desiredCam.set(
        root.position.x + Math.cos(this.camPitch) * Math.sin(this.camYaw) * dist,
        root.position.y + Math.sin(this.camPitch) * dist - verticalLift * 0.28,
        root.position.z + Math.cos(this.camPitch) * Math.cos(this.camYaw) * dist
      );
      this.macroKeyLight.intensity = cfg.id === 'sun' ? 0.55 : 2.55;
      // Position directional light slightly to the upper-left of the camera for crisp NASA space crescent terminator
      const lightAngle = this.camYaw - 0.85;
      this.macroKeyLight.position.set(
        root.position.x + Math.sin(lightAngle) * 18,
        root.position.y + 8,
        root.position.z + Math.cos(lightAngle) * 18
      );
    } else {
      // Dramatic angled full Solar System overview
      const overviewDist = 42.5;
      desiredLook.set(0, -5.8, 0);
      desiredCam.set(
        Math.cos(this.camPitch) * Math.sin(this.camYaw) * overviewDist,
        Math.sin(this.camPitch) * overviewDist + 3.2,
        Math.cos(this.camPitch) * Math.cos(this.camYaw) * overviewDist
      );
      this.macroKeyLight.intensity = 1.45;
      this.macroKeyLight.position.set(-14, 18, 12);
    }

    const lerpRate = Math.min(1, dt * 4.8);
    this.currentLookAt.lerp(desiredLook, lerpRate);
    this.currentCamPos.lerp(desiredCam, lerpRate);

    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    this.renderer.render(this.scene, this.camera);

    if (this.modelsLoaded && !this.readyFired) {
      this.framesRendered += 1;
      if (this.framesRendered >= 3) {
        this.readyFired = true;
        window.__COSMOS_READY__ = true;
        this.onReady?.();
      }
    }

    requestAnimationFrame(this.animate);
  }
}

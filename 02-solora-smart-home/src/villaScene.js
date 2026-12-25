import * as THREE from 'three';

/**
 * 3D Isometric Architectural Villa Digital Twin (Three.js)
 * Clean Dieter Rams / Apple Park scale-model aesthetic with interactive room lighting,
 * pitched solar roof array, parked EV with wallbox charge bar, animated energy particles,
 * and smooth Daylight <-> Evening Night transitions.
 */
export function initVillaScene(canvas, container) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  camera.position.set(7.4, 6.4, 7.6);
  camera.lookAt(0, 0.45, 0);

  // Adaptive Sun + Sky Lighting
  const hemiLight = new THREE.HemisphereLight(0xfffcf2, 0xb8c4b4, 1.35);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5e0, 2.1);
  sunLight.position.set(7, 11, 5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 28;
  const d = 6.5;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.001;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
  fillLight.position.set(-7, 5, -6);
  scene.add(fillLight);

  const villa = new THREE.Group();
  scene.add(villa);

  // Architectural Materials
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0xd9dfd4, roughness: 0.78, metalness: 0.04 });
  const floorWoodMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.65, metalness: 0.05 });
  const floorStoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd2cc, roughness: 0.72, metalness: 0.05 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f0, roughness: 0.55, metalness: 0.04 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x262e3d, roughness: 0.45, metalness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.1,
  });
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x56635b, roughness: 0.82 });
  const accentWoodMat = new THREE.MeshStandardMaterial({ color: 0x9c7248, roughness: 0.52 });
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xeff2f6, roughness: 0.22, metalness: 0.65 });
  const carGlassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.85 });

  // Ground Plinth & Lawn Accent
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.36, 5.4), plinthMat);
  plinth.position.set(0, -0.18, 0);
  plinth.receiveShadow = true;
  villa.add(plinth);

  const terrace = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 1.3), floorWoodMat);
  terrace.position.set(-1.3, 0.03, 1.9);
  terrace.receiveShadow = true;
  villa.add(terrace);

  // Room Floor Zones
  const livingFloor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 2.4), floorWoodMat);
  livingFloor.position.set(-1.45, 0.03, 0.05);
  livingFloor.receiveShadow = true;
  villa.add(livingFloor);

  const kitchenFloor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 2.4), floorStoneMat);
  kitchenFloor.position.set(1.05, 0.03, 0.05);
  kitchenFloor.receiveShadow = true;
  villa.add(kitchenFloor);

  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 1.9), floorWoodMat);
  bedFloor.position.set(-1.45, 0.03, -1.7);
  bedFloor.receiveShadow = true;
  villa.add(bedFloor);

  const garageFloor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 2.3), floorStoneMat);
  garageFloor.position.set(1.05, 0.03, -1.5);
  garageFloor.receiveShadow = true;
  villa.add(garageFloor);

  // Clean Cutaway Architectural Walls (open front-right for crisp isometric visibility)
  function addWall(w, h, d, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    villa.add(m);
    return m;
  }
  addWall(5.3, 1.45, 0.14, -0.2, 0.73, -2.65); // Back wall
  addWall(0.14, 1.45, 3.9, -2.85, 0.73, -0.75); // Left exterior wall
  addWall(0.12, 1.35, 3.7, -0.05, 0.68, -0.8); // Central divider
  addWall(2.75, 1.25, 0.12, -1.45, 0.63, -0.75); // Living/Bedroom divider

  // Frosted Corner Glass Curtain Wall
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.35, 0.05), glassMat);
  frontGlass.position.set(-1.45, 0.7, 1.24);
  villa.add(frontGlass);

  // Living Room Minimalist Furniture
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.28, 0.68), sofaMat);
  sofaBase.position.set(-1.6, 0.2, -0.05);
  sofaBase.castShadow = true;
  villa.add(sofaBase);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.48, 0.16), sofaMat);
  sofaBack.position.set(-1.6, 0.34, -0.32);
  villa.add(sofaBack);
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.45), accentWoodMat);
  coffeeTable.position.set(-1.6, 0.14, 0.65);
  coffeeTable.castShadow = true;
  villa.add(coffeeTable);

  // Kitchen Marble Island
  const island = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.56, 0.58), wallMat);
  island.position.set(1.05, 0.32, 0.2);
  island.castShadow = true;
  villa.add(island);

  // Master Suite Minimalist Platform Bed
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.24, 1.1), accentWoodMat);
  bedFrame.position.set(-1.5, 0.18, -1.85);
  bedFrame.castShadow = true;
  villa.add(bedFrame);
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.96), wallMat);
  duvet.position.set(-1.5, 0.33, -1.8);
  villa.add(duvet);

  // Parked Electric Vehicle in Garage Bay
  const evGroup = new THREE.Group();
  evGroup.position.set(1.1, 0.06, -1.55);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.32, 1.72), carBodyMat);
  chassis.position.y = 0.24;
  chassis.castShadow = true;
  evGroup.add(chassis);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.26, 0.96), carGlassMat);
  cabin.position.set(0, 0.48, -0.05);
  evGroup.add(cabin);
  villa.add(evGroup);

  // EV Wallbox Charger with glowing LED strip
  const wallboxMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 1.5,
  });
  const wallbox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.24), wallboxMat);
  wallbox.position.set(0.08, 0.62, -1.7);
  villa.add(wallbox);

  // Architectural Cantilevered Solar Roof over Back Wing
  const solarRoof = new THREE.Group();
  solarRoof.position.set(-0.2, 1.62, -1.68);
  solarRoof.rotation.x = 0.16;

  const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.1, 2.35), roofMat);
  roofDeck.castShadow = true;
  solarRoof.add(roofDeck);

  // 8 Photorealistic Silicon Solar Panels on Roof
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x102a54,
    metalness: 0.85,
    roughness: 0.16,
    emissive: 0x0b254a,
    emissiveIntensity: 0.35,
  });
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.04, 0.94), panelMat);
      panel.position.set(-1.92 + c * 1.28, 0.07, -0.52 + r * 1.04);
      solarRoof.add(panel);
    }
  }
  villa.add(solarRoof);

  // Interior Architectural Room Lamps (visible emissive bulbs + PointLights)
  const roomLights = {};
  function createRoomLamp(key, x, y, z, colorHex) {
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: colorHex,
      emissiveIntensity: 1.8,
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), orbMat);
    orb.position.set(x, y, z);
    villa.add(orb);

    const light = new THREE.PointLight(colorHex, 2.2, 4.2, 1.8);
    light.position.set(x, y - 0.1, z);
    villa.add(light);

    // Subtle selection floor ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x16a34a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.64, 40), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.08, z);
    villa.add(ring);

    roomLights[key] = { orbMat, light, ringMat, on: key !== 'bedroom', targetIntensity: 2.0 };
  }

  createRoomLamp('living', -1.5, 1.12, 0.15, 0xffc670);
  createRoomLamp('kitchen', 1.05, 1.12, 0.15, 0xfff0d4);
  createRoomLamp('bedroom', -1.5, 1.08, -1.8, 0xffb86b);
  createRoomLamp('garage', 1.05, 1.15, -1.55, 0x38bdf8);

  // Animated 3D Solar-to-EV Energy Flow Arc + Traveling Photons
  const energyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.4, 1.82, -1.6),
    new THREE.Vector3(0.1, 2.05, -1.68),
    new THREE.Vector3(0.42, 1.25, -1.68),
    new THREE.Vector3(0.95, 0.65, -1.58),
  ]);
  const tubeMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.4,
  });
  const energyTube = new THREE.Mesh(new THREE.TubeGeometry(energyCurve, 36, 0.022, 8, false), tubeMat);
  villa.add(energyTube);

  const photonGeo = new THREE.SphereGeometry(0.06, 12, 12);
  const photonMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const photons = Array.from({ length: 6 }, (_, i) => {
    const m = new THREE.Mesh(photonGeo, photonMat);
    villa.add(m);
    return { mesh: m, offset: i / 6 };
  });

  // Scene Mood Target State
  const mood = {
    isEvening: false,
    evActive: true,
    selectedRoom: 'living',
    targetYaw: 0.0,
    targetPitch: 0.0,
    flowSpeed: 0.34,
  };

  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  container.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    mood.targetYaw += (e.clientX - prevX) * 0.008;
    mood.targetPitch = Math.max(-0.22, Math.min(0.28, mood.targetPitch + (e.clientY - prevY) * 0.004));
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  function resize() {
    const rect = container.getBoundingClientRect();
    const w = Math.max(rect.width, 280);
    const h = Math.max(rect.height, 210);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = w < 460 ? 11.4 : 10.2;
    camera.position.set(dist * 0.78, dist * 0.64, dist * 0.8);
    camera.lookAt(0, -0.15, -0.2);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth subtle architectural rotation
    const idleYaw = isDragging || reducedMotion ? 0 : Math.sin(t * 0.45) * 0.16;
    villa.rotation.y += (mood.targetYaw + idleYaw - villa.rotation.y) * 0.06;
    villa.rotation.x += (mood.targetPitch - villa.rotation.x) * 0.06;

    // Smooth Daylight <-> Evening lighting morph
    const targetSun = mood.isEvening ? 0.35 : 2.15;
    const targetHemi = mood.isEvening ? 0.42 : 1.38;
    sunLight.intensity += (targetSun - sunLight.intensity) * 0.07;
    hemiLight.intensity += (targetHemi - hemiLight.intensity) * 0.07;
    sunLight.color.lerp(new THREE.Color(mood.isEvening ? 0x60a5fa : 0xfff5e0), 0.07);

    // Update interior room lamps & active selection rings
    Object.entries(roomLights).forEach(([key, rl]) => {
      const wantLight = rl.on ? (mood.isEvening ? 4.4 : 1.5) : 0;
      rl.light.intensity += (wantLight - rl.light.intensity) * 0.09;
      rl.orbMat.emissiveIntensity += ((rl.on ? (mood.isEvening ? 2.8 : 1.1) : 0.05) - rl.orbMat.emissiveIntensity) * 0.09;
      const wantRing = mood.selectedRoom === key ? 0.62 : 0.0;
      rl.ringMat.opacity += (wantRing - rl.ringMat.opacity) * 0.12;
    });

    // EV Wallbox glow & animated solar photons
    wallboxMat.emissiveIntensity = mood.evActive ? 1.4 + Math.sin(t * 4) * 0.5 : 0.1;
    tubeMat.color.lerp(new THREE.Color(mood.isEvening ? 0x34d399 : 0xf59e0b), 0.08);
    photonMat.color.lerp(new THREE.Color(mood.isEvening ? 0x34d399 : 0xfbbf24), 0.08);

    photons.forEach((p) => {
      p.mesh.visible = mood.evActive;
      if (mood.evActive) {
        const u = ((reducedMotion ? 0 : t * mood.flowSpeed) + p.offset) % 1;
        energyCurve.getPointAt(u, p.mesh.position);
      }
    });

    renderer.render(scene, camera);
  }
  animate();

  return {
    setSceneMood(sceneKey) {
      mood.isEvening = sceneKey === 'evening';
      mood.flowSpeed = sceneKey === 'eco' ? 0.18 : 0.36;
      if (sceneKey === 'daylight') {
        roomLights.living.on = true;
        roomLights.kitchen.on = true;
        roomLights.bedroom.on = false;
        roomLights.garage.on = true;
      } else if (sceneKey === 'focus') {
        roomLights.living.on = true;
        roomLights.kitchen.on = true;
        roomLights.bedroom.on = true;
        roomLights.garage.on = true;
      } else if (sceneKey === 'evening') {
        roomLights.living.on = true;
        roomLights.kitchen.on = true;
        roomLights.bedroom.on = true;
        roomLights.garage.on = false;
      } else if (sceneKey === 'eco') {
        roomLights.living.on = false;
        roomLights.kitchen.on = false;
        roomLights.bedroom.on = false;
        roomLights.garage.on = true;
      }
    },
    selectRoom(roomKey) {
      mood.selectedRoom = roomKey;
      const yawMap = { living: 0.22, kitchen: -0.26, bedroom: 0.38, garage: -0.42 };
      mood.targetYaw = yawMap[roomKey] ?? 0;
    },
    toggleRoomLight(roomKey, isOn) {
      if (roomLights[roomKey]) roomLights[roomKey].on = isOn;
    },
    setEvActive(active) {
      mood.evActive = active;
      roomLights.garage.on = active;
    },
  };
}

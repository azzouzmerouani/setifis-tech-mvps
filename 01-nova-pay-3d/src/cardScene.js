import * as THREE from 'three';

const FINISH_PRESETS = {
  cobalt: {
    baseA: '#0f234b',
    baseB: '#1d448f',
    baseC: '#08132b',
    accent: '#93c5fd',
    text: '#f1f5f9',
    subText: 'rgba(226, 232, 240, 0.72)',
    rimColor: 0x3b6fd8,
    metalness: 0.76,
    roughness: 0.24,
    ringColor: 0x60a5fa,
  },
  obsidian: {
    baseA: '#13151b',
    baseB: '#232631',
    baseC: '#090a0e',
    accent: '#e2c17d',
    text: '#f5e4be',
    subText: 'rgba(226, 193, 125, 0.72)',
    rimColor: 0xd6b26e,
    metalness: 0.84,
    roughness: 0.2,
    ringColor: 0xd6b26e,
  },
  glacier: {
    baseA: '#d5dde8',
    baseB: '#f1f5f9',
    baseC: '#b3c1d4',
    accent: '#1d4ed8',
    text: '#0f172a',
    subText: 'rgba(15, 23, 42, 0.65)',
    rimColor: 0xe2e8f0,
    metalness: 0.66,
    roughness: 0.22,
    ringColor: 0x93c5fd,
  },
};

function drawBrushedMetalBase(ctx, w, h, preset) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, preset.baseA);
  grad.addColorStop(0.48, preset.baseB);
  grad.addColorStop(1, preset.baseC);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle brushed metal micro-grain lines
  ctx.save();
  ctx.globalAlpha = 0.055;
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? '#ffffff' : '#000000';
    ctx.fillRect(0, y, w, 1);
  }
  ctx.restore();

  // Architectural luminous sheen diagonal
  const sheen = ctx.createRadialGradient(w * 0.76, h * 0.22, 10, w * 0.76, h * 0.22, w * 0.56);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Precision hairline inner frame
  ctx.strokeStyle = preset.subText;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(24, 24, w - 48, h - 48, 28);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function createFrontTexture(finishKey) {
  const preset = FINISH_PRESETS[finishKey];
  const w = 1024;
  const h = 646;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  drawBrushedMetalBase(ctx, w, h, preset);

  // Subtle geometric orbital arc watermark on right side
  ctx.save();
  ctx.strokeStyle = preset.accent;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 2;
  for (let r = 130; r <= 310; r += 60) {
    ctx.beginPath();
    ctx.arc(w * 0.88, h * 0.54, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Top-left brand mark
  ctx.fillStyle = preset.text;
  ctx.font = '700 44px "Space Grotesk", sans-serif';
  ctx.fillText('NOVA', 68, 106);

  ctx.fillStyle = preset.subText;
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('METAL TREASURY', 214, 102);

  // Top-right contactless icon
  ctx.save();
  ctx.strokeStyle = preset.subText;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(w - 110, 96, 14 + i * 11, -0.7, 0.7);
    ctx.stroke();
  }
  ctx.restore();

  // Realistic brushed gold EMV Chip
  const cx = 72;
  const cy = 224;
  const cw = 114;
  const ch = 84;
  const chipGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
  chipGrad.addColorStop(0, '#f7e5b5');
  chipGrad.addColorStop(0.5, '#d6b065');
  chipGrad.addColorStop(1, '#9f7b37');
  ctx.fillStyle = chipGrad;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 14);
  ctx.fill();

  ctx.strokeStyle = 'rgba(40, 26, 8, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx + 38, cy);
  ctx.lineTo(cx + 38, cy + ch);
  ctx.moveTo(cx + 76, cy);
  ctx.lineTo(cx + 76, cy + ch);
  ctx.moveTo(cx, cy + 42);
  ctx.lineTo(cx + 38, cy + 42);
  ctx.moveTo(cx + 76, cy + 42);
  ctx.lineTo(cx + cw, cy + 42);
  ctx.stroke();

  // Embossed Card Number
  ctx.fillStyle = preset.text;
  ctx.font = '600 42px "JetBrains Mono", monospace';
  ctx.fillText('4532   8910   4402   9814', 70, 424);

  // Cardholder & Expiry
  ctx.fillStyle = preset.subText;
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText('CARDHOLDER', 70, 502);
  ctx.fillText('VALID THRU', 510, 502);

  ctx.fillStyle = preset.text;
  ctx.font = '600 28px "Space Grotesk", sans-serif';
  ctx.fillText('SETIFIS TECH STUDIO', 70, 544);
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('12 / 29', 510, 544);

  // Interlocking dual geometric mark bottom-right
  ctx.save();
  ctx.fillStyle = preset.accent;
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.arc(w - 134, 530, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = preset.text;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.arc(w - 94, 530, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createBackTexture(finishKey) {
  const preset = FINISH_PRESETS[finishKey];
  const w = 1024;
  const h = 646;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  drawBrushedMetalBase(ctx, w, h, preset);

  // Magnetic Stripe
  ctx.fillStyle = '#07090d';
  ctx.fillRect(0, 74, w, 108);

  // Signature strip + CVV box
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.roundRect(68, 240, 580, 76, 10);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('AUTHORIZED SIGNATURE · SETIFIS TECH', 94, 286);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(674, 240, 150, 76, 10);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText('842', 716, 290);

  ctx.fillStyle = preset.subText;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('CVV', 724, 344);

  // Laser-engraved footer text
  ctx.fillStyle = preset.subText;
  ctx.font = '500 19px "Inter", sans-serif';
  ctx.fillText('Issued by Nova Treasury Rail · Engineered by Setifis Tech', 68, 496);
  ctx.fillText('setifistech.com  ·  24/7 Concierge  ·  Zero FX Fee', 68, 530);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createRoundedCardShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export function initCardScene(canvas, container) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0.15, 7.6);

  // Studio Three-Point + Specular Sweep Lighting
  scene.add(new THREE.AmbientLight(0xcbe0ff, 0.95));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.position.set(4.5, 5.2, 6.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.9);
  rimLight.position.set(-5.5, -2.5, -4.5);
  scene.add(rimLight);

  const sweepLight = new THREE.PointLight(0xdbeafe, 2.8, 16);
  sweepLight.position.set(0, 2.2, 4.2);
  scene.add(sweepLight);

  // Card Group
  const cardPivot = new THREE.Group();
  scene.add(cardPivot);

  const cardW = 4.35;
  const cardH = 2.74;
  const cardDepth = 0.085;
  const shape = createRoundedCardShape(cardW, cardH, 0.24);

  // Metallic extruded edge body
  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: cardDepth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  extrudeGeo.center();

  const rimMat = new THREE.MeshStandardMaterial({
    color: FINISH_PRESETS.cobalt.rimColor,
    metalness: 0.9,
    roughness: 0.18,
  });
  const bodyMesh = new THREE.Mesh(extrudeGeo, rimMat);
  cardPivot.add(bodyMesh);

  // UV-mapped rounded face geometry
  const faceGeo = new THREE.ShapeGeometry(shape, 24);
  const posAttr = faceGeo.attributes.position;
  const uvs = [];
  for (let i = 0; i < posAttr.count; i++) {
    const u = (posAttr.getX(i) + cardW / 2) / cardW;
    const v = (posAttr.getY(i) + cardH / 2) / cardH;
    uvs.push(u, v);
  }
  faceGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  const frontMat = new THREE.MeshStandardMaterial({
    map: createFrontTexture('cobalt'),
    metalness: 0.62,
    roughness: 0.26,
  });
  const frontMesh = new THREE.Mesh(faceGeo, frontMat);
  frontMesh.position.z = cardDepth / 2 + 0.027;
  cardPivot.add(frontMesh);

  const backMat = new THREE.MeshStandardMaterial({
    map: createBackTexture('cobalt'),
    metalness: 0.62,
    roughness: 0.26,
  });
  const backMesh = new THREE.Mesh(faceGeo, backMat);
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -(cardDepth / 2 + 0.027);
  cardPivot.add(backMesh);

  // Orbital Settlement Rings around the card
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.24,
  });
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.008, 12, 96), ringMat);
  orbitRing.rotation.x = 1.24;
  orbitRing.rotation.y = 0.28;
  scene.add(orbitRing);

  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0,
  });
  const pulseRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.022, 12, 80), pulseMat);
  pulseRing.rotation.x = 1.24;
  pulseRing.rotation.y = 0.28;
  scene.add(pulseRing);

  // Luminous ambient star/node field
  const particleCount = 72;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const radius = 2.6 + Math.random() * 2.8;
    pPositions[i * 3] = Math.cos(theta) * radius;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
    pPositions[i * 3 + 2] = Math.sin(theta) * radius - 1.2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x93c5fd,
    size: 0.048,
    transparent: true,
    opacity: 0.52,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Interactive Orbit & Flip State
  let targetRotY = -0.22;
  let targetRotX = 0.1;
  let flipped = false;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let pulseProgress = 1;

  const onPointerDown = (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onPointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    targetRotY += dx * 0.0085;
    targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX + dy * 0.006));
  };
  const onPointerUp = () => {
    isDragging = false;
  };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  function resize() {
    const rect = container.getBoundingClientRect();
    const w = Math.max(rect.width, 280);
    const h = Math.max(rect.height, 220);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Slightly pull back on narrow mobile viewports so the full 3D card breathes cleanly
    camera.position.z = w < 460 ? 7.35 : 6.75;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    const baseFlip = flipped ? Math.PI : 0;
    const idleYaw = isDragging ? 0 : Math.sin(t * 0.85) * 0.24;
    const idlePitch = isDragging ? 0 : Math.cos(t * 0.65) * 0.07;

    cardPivot.rotation.y += (baseFlip + targetRotY + idleYaw - cardPivot.rotation.y) * 0.085;
    cardPivot.rotation.x += (targetRotX + idlePitch - cardPivot.rotation.x) * 0.085;
    cardPivot.position.y = Math.sin(t * 1.45) * 0.1;

    sweepLight.position.x = Math.sin(t * 1.1) * 4.2;
    sweepLight.position.y = 1.6 + Math.cos(t * 0.8) * 1.2;

    orbitRing.rotation.z = t * 0.22;
    particles.rotation.y = t * 0.06;

    if (pulseProgress < 1) {
      pulseProgress = Math.min(1, pulseProgress + 0.028);
      const scale = 0.82 + pulseProgress * 1.05;
      pulseRing.scale.set(scale, scale, scale);
      pulseMat.opacity = (1 - pulseProgress) * 0.85;
    }

    renderer.render(scene, camera);
  }
  animate();

  return {
    setFinish(finishKey) {
      const preset = FINISH_PRESETS[finishKey];
      if (!preset) return;
      frontMat.map?.dispose();
      backMat.map?.dispose();
      frontMat.map = createFrontTexture(finishKey);
      backMat.map = createBackTexture(finishKey);
      frontMat.metalness = preset.metalness;
      frontMat.roughness = preset.roughness;
      backMat.metalness = preset.metalness;
      backMat.roughness = preset.roughness;
      frontMat.needsUpdate = true;
      backMat.needsUpdate = true;
      rimMat.color.setHex(preset.rimColor);
      ringMat.color.setHex(preset.ringColor);
      pMat.color.setHex(preset.ringColor);
    },
    flip() {
      flipped = !flipped;
    },
    triggerPulse() {
      pulseProgress = 0;
      targetRotY += 0.35;
      setTimeout(() => {
        targetRotY -= 0.35;
      }, 650);
    },
  };
}

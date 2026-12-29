/**
 * Lightweight 60 FPS Orthographic 3D Dotted Globe & Great-Circle Arc Renderer
 * Pure Canvas 2D — crisp on HiDPI, zero WebGL overhead, smooth drag & slerp orbit.
 */

// Simplified real-world continent bounding polygons [lon, lat] for crisp dotted landmasses
const CONTINENT_POLYGONS = [
  // North America
  [[-168, 66], [-140, 70], [-115, 70], [-95, 68], [-82, 62], [-65, 58], [-55, 48], [-68, 44], [-75, 36], [-80, 26], [-88, 29], [-97, 25], [-96, 18], [-86, 16], [-79, 9], [-83, 10], [-92, 15], [-105, 20], [-112, 30], [-122, 36], [-125, 48], [-136, 58], [-152, 60]],
  // South America
  [[-78, 9], [-62, 10], [-50, 1], [-36, -6], [-39, -15], [-46, -24], [-54, -34], [-65, -42], [-68, -54], [-75, -48], [-73, -36], [-71, -20], [-81, -5]],
  // Europe
  [[-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 61], [12, 66], [26, 70], [42, 68], [58, 66], [56, 52], [44, 45], [30, 46], [26, 40], [18, 40], [12, 44], [5, 43], [0, 38]],
  // Africa
  [[-17, 15], [-13, 27], [-6, 35], [10, 37], [24, 32], [33, 31], [42, 12], [51, 11], [44, 0], [40, -14], [34, -26], [22, -34], [16, -28], [13, -15], [9, 3], [0, 5], [-12, 7]],
  // Asia
  [[32, 36], [42, 44], [58, 52], [62, 68], [95, 72], [138, 70], [170, 66], [160, 55], [142, 48], [135, 36], [122, 32], [120, 22], [108, 12], [102, 2], [95, 16], [82, 8], [72, 20], [60, 25], [48, 30], [36, 31]],
  // Australia
  [[114, -22], [124, -15], [136, -12], [146, -16], [153, -27], [149, -37], [138, -35], [122, -34], [114, -30]],
  // Greenland
  [[-52, 62], [-42, 60], [-22, 70], [-20, 81], [-45, 82], [-66, 76]],
  // Japan / UK accent blobs
  [[130, 31], [140, 36], [145, 44], [140, 42], [134, 35]],
  [[-6, 50], [2, 51], [0, 57], [-5, 58]],
  // Madagascar
  [[44, -24], [47, -14], [50, -15], [47, -25]],
];

function pointInPoly(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function buildLandDots() {
  const dots = [];
  for (let lat = -58; lat <= 78; lat += 4.2) {
    const cosLat = Math.max(0.28, Math.cos((lat * Math.PI) / 180));
    const stepLon = 4.2 / cosLat;
    for (let lon = -180; lon < 180; lon += stepLon) {
      let onLand = false;
      for (const poly of CONTINENT_POLYGONS) {
        if (pointInPoly(lon, lat, poly)) {
          onLand = true;
          break;
        }
      }
      if (onLand) {
        const phi = ((90 - lat) * Math.PI) / 180;
        const theta = ((lon + 180) * Math.PI) / 180;
        dots.push({
          x: -Math.sin(phi) * Math.cos(theta),
          y: Math.cos(phi),
          z: Math.sin(phi) * Math.sin(theta),
          lon,
          lat,
        });
      }
    }
  }
  return dots;
}

function latLonToVec3(lat, lon) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return {
    x: -Math.sin(phi) * Math.cos(theta),
    y: Math.cos(phi),
    z: Math.sin(phi) * Math.sin(theta),
  };
}

function projectPoint(v, rotLonRad, rotLatRad, radius, cx, cy) {
  // Rotate around Y (longitude)
  const cosY = Math.cos(rotLonRad);
  const sinY = Math.sin(rotLonRad);
  const x1 = v.x * cosY - v.z * sinY;
  const z1 = v.x * sinY + v.z * cosY;
  const y1 = v.y;

  // Rotate around X (latitude tilt)
  const cosX = Math.cos(rotLatRad);
  const sinX = Math.sin(rotLatRad);
  const y2 = y1 * cosX - z1 * sinX;
  const z2 = y1 * sinX + z1 * cosX;

  return {
    px: cx + x1 * radius,
    py: cy - y2 * radius,
    z: z2,
  };
}

function slerpVec3(a, b, t) {
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  if (omega < 1e-4) {
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
    };
  }
  const sinO = Math.sin(omega);
  const s0 = Math.sin((1 - t) * omega) / sinO;
  const s1 = Math.sin(t * omega) / sinO;
  return {
    x: a.x * s0 + b.x * s1,
    y: a.y * s0 + b.y * s1,
    z: a.z * s0 + b.z * s1,
  };
}

export class FreightGlobe {
  constructor(canvas, shipments, onSelect) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shipments = shipments;
    this.onSelect = onSelect;
    this.landDots = buildLandDots();

    this.selectedId = shipments[0].id;
    this.filter = 'all';
    this.autoSpin = true;

    // Initial view facing Europe / North Africa / Atlantic
    this.rotLon = 105 * (Math.PI / 180);
    this.rotLat = 26 * (Math.PI / 180);
    this.targetLon = this.rotLon;
    this.targetLat = this.rotLat;

    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.time = 0;

    this.bindEvents();
    this.resize();
    this.lastFrame = performance.now();
    this.loop = this.loop.bind(this);
    this.rafId = requestAnimationFrame(this.loop);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());
    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.targetLon -= dx * 0.0065;
      this.targetLat = Math.max(-0.9, Math.min(1.15, this.targetLat + dy * 0.0055));
      this.rotLon = this.targetLon;
      this.rotLat = this.targetLat;
    });
    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(200, Math.floor(rect.width));
    this.height = Math.max(200, Math.floor(rect.height));
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setShipments(shipments) {
    this.shipments = shipments;
  }

  setFilter(filter) {
    this.filter = filter;
  }

  setAutoSpin(val) {
    this.autoSpin = val;
  }

  focusShipment(id) {
    this.selectedId = id;
    const s = this.shipments.find((item) => item.id === id);
    if (!s) return;
    const midLon = (s.origin.lon + s.dest.lon) / 2;
    const midLat = (s.origin.lat + s.dest.lat) / 2;
    this.targetLon = ((90 - midLon) * Math.PI) / 180;
    this.targetLat = Math.max(-0.65, Math.min(0.85, (midLat * Math.PI) / 180));
  }

  resetView() {
    this.targetLon = 105 * (Math.PI / 180);
    this.targetLat = 26 * (Math.PI / 180);
  }

  loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    this.time += dt;

    if (this.autoSpin && !this.dragging) {
      this.targetLon += dt * 0.14;
    }

    // Smooth camera slerp
    this.rotLon += (this.targetLon - this.rotLon) * Math.min(1, dt * 4.5);
    this.rotLat += (this.targetLat - this.rotLat) * Math.min(1, dt * 4.5);

    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    const isMobile = w < 600;
    const radius = isMobile ? Math.min(w, h) * 0.36 : Math.min(w, h) * 0.39;
    const cx = w * 0.5;
    const cy = isMobile ? h * 0.44 : h * 0.47;

    // Outer subtle radar rings
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Atmospheric limb glow
    const limb = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius * 1.14);
    limb.addColorStop(0, 'rgba(37, 99, 235, 0.0)');
    limb.addColorStop(0.7, 'rgba(37, 99, 235, 0.12)');
    limb.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = limb;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.14, 0, Math.PI * 2);
    ctx.fill();

    // Sphere ocean body
    const sphereGrad = ctx.createRadialGradient(cx - radius * 0.32, cy - radius * 0.32, radius * 0.1, cx, cy, radius);
    sphereGrad.addColorStop(0, '#162442');
    sphereGrad.addColorStop(0.65, '#0c1528');
    sphereGrad.addColorStop(1, '#070c17');
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Sphere outline
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Latitude / Longitude graticule
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 0.8;
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 6) {
        const p = projectPoint(latLonToVec3(lat, lon), this.rotLon, this.rotLat, radius, cx, cy);
        if (p.z > 0) {
          if (!started) { ctx.moveTo(p.px, p.py); started = true; }
          else ctx.lineTo(p.px, p.py);
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Dotted Landmasses
    for (const d of this.landDots) {
      const p = projectPoint(d, this.rotLon, this.rotLat, radius, cx, cy);
      if (p.z <= 0) continue;
      const alpha = 0.24 + p.z * 0.56;
      const size = 1.15 + p.z * 1.15;
      ctx.fillStyle = `rgba(148, 197, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.px, p.py, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shipment Great-Circle Arcs
    const visibleShipments = this.shipments.filter((s) => {
      if (this.filter === 'all') return true;
      if (this.filter === 'priority') return s.priority;
      return s.mode === this.filter;
    });

    for (const s of visibleShipments) {
      const isSelected = s.id === this.selectedId;
      const a = latLonToVec3(s.origin.lat, s.origin.lon);
      const b = latLonToVec3(s.dest.lat, s.dest.lon);
      const steps = 38;
      const arcBoost = s.mode === 'air' ? 0.24 : 0.14;

      const arcColor =
        s.status === 'delayed'
          ? '251, 146, 60'
          : isSelected
            ? '56, 189, 248'
            : '96, 165, 250';

      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const v = slerpVec3(a, b, t);
        const lift = 1 + Math.sin(t * Math.PI) * arcBoost;
        const p = projectPoint(v, this.rotLon, this.rotLat, radius * lift, cx, cy);
        if (p.z > -0.15) {
          if (!started) { ctx.moveTo(p.px, p.py); started = true; }
          else ctx.lineTo(p.px, p.py);
        } else {
          started = false;
        }
      }
      ctx.strokeStyle = `rgba(${arcColor}, ${isSelected ? 0.95 : 0.42})`;
      ctx.lineWidth = isSelected ? 2.6 : 1.3;
      ctx.stroke();

      // Animated cargo pulse dot along the arc
      const animT = (s.progressPct / 100 + (this.time * (s.mode === 'air' ? 0.16 : 0.08))) % 1;
      const pv = slerpVec3(a, b, animT);
      const plift = 1 + Math.sin(animT * Math.PI) * arcBoost;
      const pulse = projectPoint(pv, this.rotLon, this.rotLat, radius * plift, cx, cy);
      if (pulse.z > 0) {
        const ring = 4 + Math.sin(this.time * 6) * 2;
        ctx.fillStyle = s.status === 'delayed' ? 'rgba(251, 146, 60, 0.28)' : 'rgba(56, 189, 248, 0.26)';
        ctx.beginPath();
        ctx.arc(pulse.px, pulse.py, isSelected ? ring + 4 : ring, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = s.status === 'delayed' ? '#fb923c' : '#ffffff';
        ctx.beginPath();
        ctx.arc(pulse.px, pulse.py, isSelected ? 4.2 : 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Origin & Destination Hub Pins
      for (const port of [s.origin, s.dest]) {
        const vp = latLonToVec3(port.lat, port.lon);
        const pp = projectPoint(vp, this.rotLon, this.rotLat, radius, cx, cy);
        if (pp.z <= 0) continue;

        ctx.fillStyle = isSelected ? '#fb923c' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(pp.px, pp.py, isSelected ? 4.6 : 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected) {
          const text = port.code;
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          const tw = ctx.measureText(text).width;
          const lx = pp.px + 8;
          const ly = pp.py - 8;
          ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(lx - 4, ly, tw + 8, 16, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(text, lx, pp.py + 3.5);
        }
      }
    }
  }
}

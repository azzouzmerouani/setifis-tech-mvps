import './style.css';
import { initVillaScene } from './villaScene.js';

const SCENES = {
  daylight: {
    theme: 'daylight',
    label: 'Daylight Sun active · Peak Solar Yield',
    sky: 'Clear Sun · 940 W/m²',
    solarKw: 6.8,
    homeKw: 2.6,
    evKw: 3.4,
    batteryPct: 94,
    selfPct: 96,
    savings: '+$11.40 saved',
    security: 'Armed · All Clear',
    rooms: { living: true, kitchen: true, bedroom: false },
    evActive: true,
  },
  focus: {
    theme: 'daylight',
    label: 'Focus Studio active · Cool 4500K',
    sky: 'Bright Studio · 820 W/m²',
    solarKw: 6.1,
    homeKw: 3.1,
    evKw: 2.2,
    batteryPct: 91,
    selfPct: 93,
    savings: '+$10.80 saved',
    security: 'Home · Studio Mode',
    rooms: { living: true, kitchen: true, bedroom: true },
    evActive: true,
  },
  evening: {
    theme: 'evening',
    label: 'Evening Glow active · Warm 2700K',
    sky: 'Dusk · Battery Reserve',
    solarKw: 0.6,
    homeKw: 2.2,
    evKw: 3.4,
    batteryPct: 86,
    selfPct: 91,
    savings: '+$12.90 saved',
    security: 'Night Shield · Locked',
    rooms: { living: true, kitchen: true, bedroom: true },
    evActive: true,
  },
  eco: {
    theme: 'daylight',
    label: 'Eco Away active · Max Grid Export',
    sky: 'Peak Sun · Export Mode',
    solarKw: 7.2,
    homeKw: 0.9,
    evKw: 3.4,
    batteryPct: 98,
    selfPct: 100,
    savings: '+$15.20 saved',
    security: 'Away Armed · Active',
    rooms: { living: false, kitchen: false, bedroom: false },
    evActive: true,
  },
};

const ROOM_META = {
  living: { name: 'Living Lounge', temp: 21.5 },
  kitchen: { name: 'Kitchen Studio', temp: 20.5 },
  bedroom: { name: 'Master Suite', temp: 19.5 },
  garage: { name: 'EV Solar Bay', temp: 18.5 },
};

const state = {
  scene: 'daylight',
  selectedRoom: 'living',
  roomsOn: { living: true, kitchen: true, bedroom: false, garage: true },
  evActive: true,
  telemetryPaused: false,
  solarSeries: [4.8, 5.2, 5.5, 5.9, 6.2, 6.5, 6.4, 6.7, 6.8, 6.6, 6.9, 6.8],
  loadSeries: [2.1, 2.3, 2.2, 2.5, 2.4, 2.7, 2.6, 2.5, 2.6, 2.4, 2.5, 2.6],
};

const villaEngine = initVillaScene(
  document.getElementById('villa-canvas'),
  document.getElementById('villa-canvas-wrap')
);

let toastTimer;
function showToast(text) {
  const el = document.getElementById('scene-toast');
  document.getElementById('scene-toast-text').textContent = text;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 2600);
}

function updateClimateUI() {
  const meta = ROOM_META[state.selectedRoom];
  const temp = meta.temp;
  document.getElementById('climate-room-label').textContent = meta.name;
  document.getElementById('temp-display').textContent = `${temp.toFixed(1)}°`;
  const dial = document.getElementById('thermostat-dial');
  dial.setAttribute('aria-valuenow', temp.toFixed(1));

  // Arc length: 270 deg of r=72 circle -> 339.29 max arc
  const pct = (temp - 17) / (26 - 17);
  const arcLen = 36 + pct * 303;
  const arcEl = document.getElementById('dial-arc');
  arcEl.style.strokeDasharray = `${arcLen.toFixed(1)} 452.39`;

  const modeEl = document.getElementById('climate-mode-tag');
  if (temp <= 19.5) {
    modeEl.textContent = 'Cooling';
    arcEl.style.stroke = 'var(--ev)';
  } else if (temp >= 23.0) {
    modeEl.textContent = 'Warming';
    arcEl.style.stroke = 'var(--solar)';
  } else {
    modeEl.textContent = 'Optimal';
    arcEl.style.stroke = 'var(--accent-bright)';
  }

  // Sync light & EV toggle buttons
  const lightBtn = document.getElementById('toggle-light-btn');
  const isOn = !!state.roomsOn[state.selectedRoom];
  lightBtn.classList.toggle('active', isOn);
  lightBtn.setAttribute('aria-pressed', String(isOn));

  const evBtn = document.getElementById('toggle-ev-btn');
  evBtn.classList.toggle('active', state.evActive);
  evBtn.setAttribute('aria-pressed', String(state.evActive));
}

function updateRoomPills() {
  for (const key of ['living', 'kitchen', 'bedroom']) {
    const on = state.roomsOn[key];
    document.getElementById(`state-${key}`).textContent = on ? 'ON' : 'OFF';
    const pill = document.querySelector(`.room-pill[data-room="${key}"]`);
    pill.classList.toggle('is-off', !on);
  }
  const garagePill = document.querySelector('.room-pill[data-room="garage"]');
  garagePill.classList.toggle('is-off', !state.evActive);
  document.getElementById('state-garage').textContent = state.evActive ? '3.4 kW' : 'IDLE';
}

function updateTelemetrySummary() {
  const sc = SCENES[state.scene];
  const evKw = state.evActive ? sc.evKw : 0;
  const net = sc.solarKw - sc.homeKw;
  document.getElementById('hud-solar').textContent = `${sc.solarKw.toFixed(1)} kW`;
  document.getElementById('hud-home').textContent = `${sc.homeKw.toFixed(1)} kW`;
  document.getElementById('hud-ev').textContent = `${evKw.toFixed(1)} kW`;
  document.getElementById('battery-pct').textContent = `${sc.batteryPct}%`;
  document.getElementById('self-powered-pct').textContent = `${sc.selfPct}%`;
  document.getElementById('savings-display').textContent = sc.savings;
  document.getElementById('sky-label').textContent = sc.sky;
  document.getElementById('security-val').textContent = sc.security;
  document.getElementById('grid-status-text').textContent =
    net >= 0 ? `Net Export +${net.toFixed(1)} kW` : `Battery Assist ${Math.abs(net).toFixed(1)} kW`;
}

function applyScene(sceneKey, announce = true) {
  const sc = SCENES[sceneKey];
  if (!sc) return;
  state.scene = sceneKey;
  document.documentElement.setAttribute('data-theme', sc.theme);
  document.querySelectorAll('.scene-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.scene === sceneKey);
  });

  state.roomsOn.living = sc.rooms.living;
  state.roomsOn.kitchen = sc.rooms.kitchen;
  state.roomsOn.bedroom = sc.rooms.bedroom;
  state.evActive = sc.evActive;

  villaEngine.setSceneMood(sceneKey);
  villaEngine.setEvActive(state.evActive);
  updateRoomPills();
  updateClimateUI();
  updateTelemetrySummary();
  drawEnergyChart();
  if (announce) showToast(sc.label);
}

// Scene Buttons
document.querySelectorAll('.scene-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyScene(btn.dataset.scene, true));
});

// Room Dock Buttons
document.querySelectorAll('.room-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    const room = btn.dataset.room;
    document.querySelectorAll('.room-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.selectedRoom = room;
    villaEngine.selectRoom(room);
    updateClimateUI();
  });
});

// Temperature Steppers
function adjustTemp(delta) {
  const meta = ROOM_META[state.selectedRoom];
  meta.temp = Math.max(17, Math.min(26, Math.round((meta.temp + delta) * 2) / 2));
  updateClimateUI();
}
document.getElementById('temp-down').addEventListener('click', () => adjustTemp(-0.5));
document.getElementById('temp-up').addEventListener('click', () => adjustTemp(0.5));
document.getElementById('thermostat-dial').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowRight') adjustTemp(0.5);
  if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') adjustTemp(-0.5);
});

// Room Lamp Toggle
document.getElementById('toggle-light-btn').addEventListener('click', () => {
  const room = state.selectedRoom;
  state.roomsOn[room] = !state.roomsOn[room];
  villaEngine.toggleRoomLight(room, state.roomsOn[room]);
  updateRoomPills();
  updateClimateUI();
  showToast(`${ROOM_META[room].name} lamp ${state.roomsOn[room] ? 'ON' : 'OFF'}`);
});

// EV Fast Charge Toggle
document.getElementById('toggle-ev-btn').addEventListener('click', () => {
  state.evActive = !state.evActive;
  villaEngine.setEvActive(state.evActive);
  updateRoomPills();
  updateClimateUI();
  updateTelemetrySummary();
  showToast(state.evActive ? 'EV Solar Boost active · 3.4 kW' : 'EV Charging paused');
});

// Pause/Resume Streaming Telemetry
document.getElementById('pause-telemetry-btn').addEventListener('click', () => {
  state.telemetryPaused = !state.telemetryPaused;
  const btn = document.getElementById('pause-telemetry-btn');
  btn.setAttribute('aria-pressed', String(state.telemetryPaused));
  document.getElementById('pause-label').textContent = state.telemetryPaused ? 'Paused' : 'Live';
});

// Smooth Canvas Streaming Area Chart (Solar Yield vs Home Load)
const chartCanvas = document.getElementById('energy-chart');
const cctx = chartCanvas.getContext('2d');

function drawEnergyChart() {
  const rect = chartCanvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(rect.width, 240);
  const h = Math.max(rect.height, 100);
  if (chartCanvas.width !== Math.round(w * dpr) || chartCanvas.height !== Math.round(h * dpr)) {
    chartCanvas.width = Math.round(w * dpr);
    chartCanvas.height = Math.round(h * dpr);
  }
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cctx.clearRect(0, 0, w, h);

  const isEvening = document.documentElement.getAttribute('data-theme') === 'evening';
  const gridColor = isEvening ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)';
  const solarStroke = isEvening ? '#fbbf24' : '#d97706';
  const loadStroke = isEvening ? '#34d399' : '#16a34a';

  // Horizontal precision reference lines
  cctx.strokeStyle = gridColor;
  cctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const y = (h / 4) * i;
    cctx.beginPath();
    cctx.moveTo(0, y);
    cctx.lineTo(w, y);
    cctx.stroke();
  }

  function plotSeries(values, stroke, fillTop, dashed = false) {
    const padY = 10;
    const maxVal = 8.5;
    const stepX = w / (values.length - 1);
    const pts = values.map((v, i) => ({
      x: i * stepX,
      y: h - padY - (Math.min(maxVal, v) / maxVal) * (h - padY * 2),
    }));

    cctx.save();
    const traceCurve = () => {
      cctx.beginPath();
      cctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        cctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, (pts[i].y + pts[i + 1].y) / 2);
      }
      cctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    };

    if (!dashed) {
      traceCurve();
      cctx.lineTo(w, h);
      cctx.lineTo(0, h);
      cctx.closePath();
      const g = cctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, fillTop);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      cctx.fillStyle = g;
      cctx.fill();
    }

    traceCurve();
    cctx.strokeStyle = stroke;
    cctx.lineWidth = 2.5;
    if (dashed) cctx.setLineDash([5, 4]);
    cctx.stroke();

    // Terminal live indicator dot
    const last = pts[pts.length - 1];
    cctx.setLineDash([]);
    cctx.fillStyle = stroke;
    cctx.beginPath();
    cctx.arc(last.x - 2, last.y, 4, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  }

  plotSeries(state.solarSeries, solarStroke, isEvening ? 'rgba(251,191,36,0.22)' : 'rgba(217,119,6,0.18)', false);
  plotSeries(state.loadSeries, loadStroke, 'rgba(22,163,74,0.12)', true);
}

// Live 1Hz streaming telemetry tick (respects pause & reduced motion)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
setInterval(() => {
  if (state.telemetryPaused || reducedMotion) return;
  const sc = SCENES[state.scene];
  const jitterS = (Math.random() - 0.5) * 0.45;
  const jitterL = (Math.random() - 0.5) * 0.25;
  state.solarSeries.shift();
  state.solarSeries.push(Math.max(0.2, sc.solarKw + jitterS));
  state.loadSeries.shift();
  state.loadSeries.push(Math.max(0.5, sc.homeKw + jitterL));
  drawEnergyChart();
}, 1100);

window.addEventListener('resize', drawEnergyChart);

// Init
applyScene('daylight', false);
drawEnergyChart();

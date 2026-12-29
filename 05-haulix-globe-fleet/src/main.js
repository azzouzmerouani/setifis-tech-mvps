import './style.css';
import { FreightGlobe } from './globe.js';

const SHIPMENTS = [
  {
    id: 'HLX-8842',
    mode: 'sea',
    priority: true,
    status: 'on-schedule',
    statusLabel: 'On Schedule',
    origin: { code: 'ALG', city: 'Algiers Port', lat: 36.75, lon: 3.05 },
    dest: { code: 'RTM', city: 'Rotterdam', lat: 51.92, lon: 4.48 },
    vessel: 'MV Atlas Horizon',
    cargo: 'Industrial Parts · 42t',
    eta: '31 Dec · 06:40 UTC',
    temp: '18.4°C · Normal',
    progressPct: 68,
    speed: '21.4 kn',
    teu: 14820,
  },
  {
    id: 'CMA-2041',
    mode: 'air',
    priority: true,
    status: 'delayed',
    statusLabel: 'Weather Hold',
    origin: { code: 'DXB', city: 'Dubai DXB', lat: 25.25, lon: 55.36 },
    dest: { code: 'CDG', city: 'Paris Charles', lat: 49.0, lon: 2.55 },
    vessel: 'SkyCargo B777F',
    cargo: 'Medical Cold-Chain · 14t',
    eta: '30 Dec · 14:15 UTC',
    temp: '4.1°C · Monitored',
    progressPct: 52,
    speed: 'Mach 0.84',
    teu: 14820,
  },
  {
    id: 'MSX-7190',
    mode: 'sea',
    priority: false,
    status: 'on-schedule',
    statusLabel: 'On Schedule',
    origin: { code: 'SIN', city: 'Singapore', lat: 1.29, lon: 103.85 },
    dest: { code: 'MRS', city: 'Marseille', lat: 43.3, lon: 5.37 },
    vessel: 'MSC Mediterranean',
    cargo: 'Solar Inverters · 86t',
    eta: '04 Jan · 11:20 UTC',
    temp: '21.0°C · Normal',
    progressPct: 44,
    speed: '19.8 kn',
    teu: 14820,
  },
  {
    id: 'AFG-5503',
    mode: 'air',
    priority: true,
    status: 'on-schedule',
    statusLabel: 'Priority Clear',
    origin: { code: 'NYC', city: 'New York JFK', lat: 40.64, lon: -73.78 },
    dest: { code: 'LON', city: 'London LHR', lat: 51.47, lon: -0.45 },
    vessel: 'Atlas Air 747F',
    cargo: 'Precision Optics · 9t',
    eta: '30 Dec · 04:50 UTC',
    temp: '16.2°C · Sealed',
    progressPct: 79,
    speed: 'Mach 0.86',
    teu: 14820,
  },
  {
    id: 'HLX-9317',
    mode: 'sea',
    priority: false,
    status: 'delayed',
    statusLabel: 'Port Congestion',
    origin: { code: 'SHA', city: 'Shanghai', lat: 31.23, lon: 121.47 },
    dest: { code: 'DXB', city: 'Jebel Ali', lat: 25.01, lon: 55.06 },
    vessel: 'Cosco Meridian',
    cargo: 'Battery Racks · 64t',
    eta: '02 Jan · 19:00 UTC',
    temp: '19.5°C · Normal',
    progressPct: 61,
    speed: '18.2 kn',
    teu: 14820,
  },
];

let state = {
  filter: 'all',
  selectedId: SHIPMENTS[0].id,
  autoSpin: true,
  alertsCount: 2,
  onTimeRate: 96.4,
  toastTimer: null,
};

const els = {
  canvas: document.getElementById('globe-canvas'),
  toast: document.getElementById('tower-toast'),
  corridorList: document.getElementById('corridor-list'),
  corridorCount: document.getElementById('corridor-count'),
  activeCorridorBadge: document.getElementById('active-corridor-badge'),
  selId: document.getElementById('sel-id'),
  selStatus: document.getElementById('sel-status'),
  selOriginCode: document.getElementById('sel-origin-code'),
  selOriginName: document.getElementById('sel-origin-name'),
  selDestCode: document.getElementById('sel-dest-code'),
  selDestName: document.getElementById('sel-dest-name'),
  selProgressBar: document.getElementById('sel-progress-bar'),
  selPlaneDot: document.getElementById('sel-plane-dot'),
  selModeLabel: document.getElementById('sel-mode-label'),
  selVessel: document.getElementById('sel-vessel'),
  selCargo: document.getElementById('sel-cargo'),
  selEta: document.getElementById('sel-eta'),
  selTemp: document.getElementById('sel-temp'),
  kpiOntime: document.getElementById('kpi-ontime'),
  kpiSpeed: document.getElementById('kpi-speed'),
  kpiAlerts: document.getElementById('kpi-alerts'),
  rerouteBtn: document.getElementById('reroute-btn'),
  resetViewBtn: document.getElementById('reset-view-btn'),
  toggleSpinBtn: document.getElementById('toggle-spin-btn'),
  dispatchBtn: document.getElementById('dispatch-btn'),
  dispatchLabel: document.getElementById('dispatch-label'),
  liveShipmentsCount: document.getElementById('live-shipments-count'),
};

const globe = new FreightGlobe(els.canvas, SHIPMENTS, (id) => selectShipment(id));

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('visible');
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => els.toast.classList.remove('visible'), 2500);
}

function getFilteredShipments() {
  return SHIPMENTS.filter((s) => {
    if (state.filter === 'all') return true;
    if (state.filter === 'priority') return s.priority;
    return s.mode === state.filter;
  });
}

function renderInspector() {
  const s = SHIPMENTS.find((item) => item.id === state.selectedId) || SHIPMENTS[0];
  els.selId.textContent = s.id;
  els.activeCorridorBadge.textContent = `${s.origin.code} → ${s.dest.code} · ${s.mode.toUpperCase()}`;

  els.selStatus.textContent = s.statusLabel;
  els.selStatus.className = 'status-pill ' + (s.status === 'delayed' ? 'is-alert' : s.status === 'locked' ? 'is-locked' : 'is-ok');

  els.selOriginCode.textContent = s.origin.code;
  els.selOriginName.textContent = s.origin.city;
  els.selDestCode.textContent = s.dest.code;
  els.selDestName.textContent = s.dest.city;

  els.selProgressBar.style.width = `${s.progressPct}%`;
  els.selPlaneDot.style.left = `${s.progressPct}%`;
  els.selModeLabel.textContent = `${s.mode === 'air' ? 'AIR CARGO' : 'OCEAN'} · ${s.progressPct}%`;

  els.selVessel.textContent = s.vessel;
  els.selCargo.textContent = s.cargo;
  els.selEta.textContent = s.eta;
  els.selTemp.textContent = s.temp;

  els.kpiOntime.textContent = `${state.onTimeRate.toFixed(1)}%`;
  els.kpiSpeed.textContent = s.speed;
  els.kpiAlerts.textContent = String(state.alertsCount);

  if (s.status === 'locked') {
    els.dispatchBtn.classList.add('confirmed');
    els.dispatchLabel.textContent = `Customs Cleared · ETA Sent`;
  } else {
    els.dispatchBtn.classList.remove('confirmed');
    els.dispatchLabel.textContent = `Lock Customs & Send ETA`;
  }
}

function renderCorridorList() {
  const list = getFilteredShipments();
  els.corridorCount.textContent = `${list.length} lane${list.length === 1 ? '' : 's'}`;
  els.corridorList.innerHTML = '';

  for (const s of list) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'corridor-btn' + (s.id === state.selectedId ? ' active' : '');
    btn.dataset.shipment = s.id;

    const stateClass = s.status === 'delayed' ? 'alert' : s.status === 'locked' ? 'locked' : 'ok';
    btn.innerHTML = `
      <div class="c-left">
        <span class="c-id">${s.id}</span>
        <span class="c-route">${s.origin.code} → ${s.dest.code} · ${s.vessel}</span>
      </div>
      <div class="c-right">
        <span class="c-eta">${s.eta.split('·')[0].trim()}</span>
        <span class="c-state ${stateClass}">${s.statusLabel}</span>
      </div>
    `;
    btn.addEventListener('click', () => selectShipment(s.id));
    li.appendChild(btn);
    els.corridorList.appendChild(li);
  }
}

function selectShipment(id) {
  state.selectedId = id;
  globe.focusShipment(id);
  renderInspector();
  renderCorridorList();
}

// Mode Filter Tabs
document.querySelectorAll('.mode-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.mode-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    state.filter = tab.dataset.filter;
    globe.setFilter(state.filter);
    const filtered = getFilteredShipments();
    if (filtered.length && !filtered.some((s) => s.id === state.selectedId)) {
      state.selectedId = filtered[0].id;
      globe.focusShipment(state.selectedId);
    }
    renderInspector();
    renderCorridorList();
    showToast(`Filtered corridor view: ${tab.textContent}`);
  });
});

// Reroute Alert Action (instant dramatic payoff for opening 0.35s Reel hook)
els.rerouteBtn.addEventListener('click', () => {
  const delayed = SHIPMENTS.find((s) => s.status === 'delayed');
  if (delayed) {
    delayed.status = 'on-schedule';
    delayed.statusLabel = 'Rerouted Fast';
    delayed.progressPct = Math.min(92, delayed.progressPct + 14);
    delayed.eta = '30 Dec · 09:20 UTC';
    state.alertsCount = Math.max(0, state.alertsCount - 1);
    state.onTimeRate = Math.min(99.6, state.onTimeRate + 1.4);
    els.liveShipmentsCount.textContent = `${248 + (2 - state.alertsCount)} ACTIVE`;
    selectShipment(delayed.id);
    showToast(`${delayed.id} rerouted around corridor delay · ETA saved 4h 55m`);
  } else {
    const next = SHIPMENTS[(SHIPMENTS.findIndex((s) => s.id === state.selectedId) + 1) % SHIPMENTS.length];
    selectShipment(next.id);
    showToast(`Tracking ${next.id} (${next.origin.code} → ${next.dest.code})`);
  }
});

// Reset Globe View
els.resetViewBtn.addEventListener('click', () => {
  globe.resetView();
  showToast('Globe reset to EMEA / Atlantic overview');
});

// Toggle Auto-Spin
els.toggleSpinBtn.addEventListener('click', () => {
  state.autoSpin = !state.autoSpin;
  globe.setAutoSpin(state.autoSpin);
  els.toggleSpinBtn.classList.toggle('active', state.autoSpin);
  showToast(state.autoSpin ? 'Auto-orbit enabled' : 'Auto-orbit paused');
});

// Lock Customs & Send ETA
els.dispatchBtn.addEventListener('click', () => {
  const s = SHIPMENTS.find((item) => item.id === state.selectedId);
  if (!s) return;
  s.status = 'locked';
  s.statusLabel = 'Customs Clear';
  s.progressPct = Math.min(96, s.progressPct + 8);
  renderInspector();
  renderCorridorList();
  showToast(`Customs pre-cleared for ${s.id} · Client ETA dispatched`);
});

// Initial Render
renderInspector();
renderCorridorList();
globe.focusShipment(SHIPMENTS[0].id);

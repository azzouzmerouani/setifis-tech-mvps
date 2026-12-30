import './style.css';

const params = new URLSearchParams(location.search);
if (params.get('reel') === '1') {
  document.body.classList.add('reel-mode');
}

const STOPS = [
  {
    id: 'algiers',
    short: 'Algiers Bay',
    kicker: 'STOP 01 · CLIFFSIDE OVERLOOK',
    title: 'Algiers Bay Corniche',
    time: '09:15',
    km: '0 km',
    desc: 'Golden-hour espresso above the harbor before escaping the highway for the coastal ridge road.',
    perk: 'Artisan Coffee',
    best: 'Best 08:30',
    elev: '142 m',
    x: 150,
    y: 910,
    progress: 0.0,
    cam: { x: 22, y: -4, s: 1.08 },
    delta: '+0 min',
  },
  {
    id: 'tigzirt',
    short: 'Tigzirt',
    kicker: 'STOP 02 · ROMAN RUINS COVE',
    title: 'Tigzirt Sea Cliffs',
    time: '10:52',
    km: '108 km',
    desc: 'Skip the inland tollway for turquoise coves, pine-framed curves, and a quiet cliffside bakery.',
    perk: 'Roadside Diner',
    best: 'Best 11:00',
    elev: '88 m',
    x: 425,
    y: 700,
    progress: 0.31,
    cam: { x: 6, y: 1, s: 1.24 },
    delta: '+11 min',
  },
  {
    id: 'capcarbon',
    short: 'Cap Carbon',
    kicker: 'STOP 03 · ICONIC LIGHTHOUSE',
    title: 'Cap Carbon, Béjaïa',
    time: '12:40',
    km: '214 km',
    desc: 'One of the highest natural lighthouses on the Mediterranean — sweeping cliff views and wild cedar air.',
    perk: 'Panorama Deck',
    best: 'Best 12:30',
    elev: '220 m',
    x: 745,
    y: 590,
    progress: 0.64,
    cam: { x: -10, y: 4, s: 1.26 },
    delta: '+14 min',
  },
  {
    id: 'jijel',
    short: 'Jijel Cove',
    kicker: 'STOP 04 · CORNICHE FINALE',
    title: 'Corniche Jijel',
    time: '14:25',
    km: '296 km',
    desc: 'Wind down through limestone tunnels onto emerald water and late-afternoon grilled sea bass by the shore.',
    perk: 'Hidden Cove',
    best: 'Best 16:00',
    elev: '24 m',
    x: 1085,
    y: 620,
    progress: 1.0,
    cam: { x: -24, y: 3, s: 1.15 },
    delta: '+18 min',
  },
];

let activeIndex = 0;
let routeMode = 'scenic';
const addedStops = new Set(['capcarbon']);
let savedRoute = false;

const mapStage = document.getElementById('map-stage');
const pinsLayer = document.getElementById('map-pins');
const scenicPath = document.getElementById('scenic-route');
const scenicPathBg = document.getElementById('scenic-route-bg');
const directPath = document.getElementById('direct-route');
const beacon = document.getElementById('vehicle-beacon');
const stopsRail = document.getElementById('stops-rail');
const deltaEl = document.getElementById('detour-delta');
const detourBtn = document.getElementById('detour-btn');
const ctaLabel = document.getElementById('cta-label');
const saveBtn = document.getElementById('save-btn');
const shuffleBtn = document.getElementById('shuffle-btn');

const totalLen = scenicPath.getTotalLength();
let currentProgress = 0.0;
let targetProgress = 0.0;

function setBeaconAt(p) {
  const clamped = Math.max(0, Math.min(1, p));
  const pt = scenicPath.getPointAtLength(clamped * totalLen);
  beacon.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
}

function renderPins() {
  pinsLayer.innerHTML = '';
  STOPS.forEach((s, i) => {
    const isActive = i === activeIndex;
    const isAdded = addedStops.has(s.id);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'map-pin');
    g.setAttribute('transform', `translate(${s.x}, ${s.y})`);
    g.innerHTML = `
      <circle r="${isActive ? 28 : 16}" fill="${isActive ? '#EA580C' : '#0891B2'}" fill-opacity="${isActive ? 0.2 : 0.14}" />
      <circle r="${isActive ? 14 : 10}" fill="#FFFFFF" stroke="${isActive ? '#EA580C' : '#0891B2'}" stroke-width="${isActive ? 4 : 3}" />
      <circle r="${isActive ? 5 : 3.5}" fill="${isActive ? '#EA580C' : isAdded ? '#0891B2' : '#0F172A'}" />
      <g transform="translate(0, ${isActive ? -42 : -30})">
        <rect x="-56" y="-15" width="112" height="28" rx="14"
          fill="${isActive ? '#0F172A' : 'rgba(255,255,255,0.92)'}"
          stroke="${isActive ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.12)'}" stroke-width="1.2" />
        <text x="0" y="4" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="13"
          fill="${isActive ? '#FFFFFF' : '#0F172A'}">${s.short}</text>
      </g>
    `;
    g.addEventListener('click', () => selectStop(i));
    pinsLayer.appendChild(g);
  });
}

function renderChips() {
  stopsRail.innerHTML = '';
  STOPS.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `stop-chip${i === activeIndex ? ' active' : ''}`;
    btn.dataset.stop = s.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(i === activeIndex));
    btn.textContent = s.short;
    btn.addEventListener('click', () => selectStop(i));
    stopsRail.appendChild(btn);
  });
}

function updateCard(s) {
  document.getElementById('stop-kicker').textContent = s.kicker;
  document.getElementById('stop-title').textContent = s.title;
  document.getElementById('stop-time').textContent = s.time;
  document.getElementById('stop-km').textContent = s.km;
  document.getElementById('stop-desc').textContent = s.desc;
  document.getElementById('meta-perk').textContent = s.perk;
  document.getElementById('meta-best').textContent = s.best;
  document.getElementById('meta-elev').textContent = s.elev;
  deltaEl.textContent = routeMode === 'direct' ? 'Fastest' : s.delta;
  const added = addedStops.has(s.id);
  detourBtn.classList.toggle('added', added);
  ctaLabel.textContent = added ? 'Detour Added' : 'Add Detour Stop';
}

function selectStop(index) {
  activeIndex = (index + STOPS.length) % STOPS.length;
  const s = STOPS[activeIndex];
  targetProgress = s.progress;
  mapStage.style.transform = `scale(${s.cam.s}) translate(${s.cam.x}%, ${s.cam.y}%)`;
  updateCard(s);
  renderPins();
  renderChips();
}

function setRouteMode(mode) {
  routeMode = mode;
  document.querySelectorAll('.seg-btn').forEach((b) => {
    const active = b.dataset.mode === mode;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  const scenic = mode === 'scenic';
  scenicPath.style.opacity = scenic ? '1' : '0.28';
  scenicPathBg.style.opacity = scenic ? '0.92' : '0.22';
  directPath.style.stroke = scenic ? '#64748B' : '#0F172A';
  directPath.style.strokeOpacity = scenic ? '0.52' : '0.9';
  deltaEl.textContent = scenic ? STOPS[activeIndex].delta : 'Fastest';
}

document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => setRouteMode(btn.dataset.mode));
});

detourBtn.addEventListener('click', () => {
  const id = STOPS[activeIndex].id;
  if (addedStops.has(id)) {
    addedStops.delete(id);
  } else {
    addedStops.add(id);
  }
  updateCard(STOPS[activeIndex]);
  renderPins();
});

saveBtn.addEventListener('click', () => {
  savedRoute = !savedRoute;
  saveBtn.classList.toggle('saved', savedRoute);
});

shuffleBtn.addEventListener('click', () => {
  selectStop((activeIndex + 1) % STOPS.length);
});

function animate() {
  currentProgress += (targetProgress - currentProgress) * 0.08;
  setBeaconAt(currentProgress);
  requestAnimationFrame(animate);
}

// Initialize directly on Stop 01 (instant crisp frame 0)
setBeaconAt(0.0);
selectStop(0);
requestAnimationFrame(animate);

// Signal studio-reel.mjs that map & fonts are ready
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(() => {
  window.__MVP_READY__ = true;
});

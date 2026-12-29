import './style.css';
import { SOLAR_BODIES } from './planets.js';
import { SolarSystemScene } from './solarScene.js';

if (new URLSearchParams(window.location.search).get('reel') === '1') {
  document.body.classList.add('reel-mode');
}

const OVERVIEW_DATA = {
  id: 'overview',
  name: 'Solar System',
  subtitle: '9 Official NASA 3D Models · Live Orbits',
  badge: 'NASA 3D · Deep Space',
  accent: '#38BDF8',
  metrics: [
    { k: 'Planets', v: '8 Worlds' },
    { k: 'Star', v: 'G2V Sun' },
    { k: 'Moons', v: '290+' },
    { k: 'Span', v: '30.1 AU' },
  ],
  fact: 'Explore authentic NASA Science 3D planetary models in real time. Tap Earth, Saturn, Mars, or Jupiter below to fly into close-up orbit.',
  layers: [
    { name: 'Sun Mass', pct: 99.86, color: '#FF9F2E' },
    { name: 'Jupiter', pct: 0.1, color: '#FDBA74' },
    { name: 'Other Worlds', pct: 0.04, color: '#38BDF8' },
  ],
  quiz: {
    q: 'How much of the Solar System’s mass is in the Sun?',
    options: ['99.86%', '68.4%', '45.0%'],
    answer: 0,
    explain: 'The Sun holds 99.86% of all mass in the Solar System.',
  },
};

const DOCK_IDS = ['sun', 'earth', 'mars', 'jupiter', 'saturn'];
const SPEED_STEPS = [1, 3, 6];

let activeId = null;
let activeTab = 'facts';
let speedIdx = 0;

const els = {
  canvas: document.getElementById('solar-canvas'),
  loaderPill: document.getElementById('loader-pill'),
  loaderText: document.getElementById('loader-text'),
  overviewBtn: document.getElementById('overview-btn'),
  speedBtn: document.getElementById('speed-btn'),
  speedLabel: document.getElementById('speed-label'),
  planetBadge: document.getElementById('planet-badge'),
  planetName: document.getElementById('planet-name'),
  planetSub: document.getElementById('planet-sub'),
  metricsRow: document.getElementById('metrics-row'),
  factText: document.getElementById('fact-text'),
  layersBar: document.getElementById('layers-bar'),
  layersLegend: document.getElementById('layers-legend'),
  quizQ: document.getElementById('quiz-q'),
  quizOptions: document.getElementById('quiz-options'),
  quizFeedback: document.getElementById('quiz-feedback'),
  planetDock: document.getElementById('planet-dock'),
};

const solarScene = new SolarSystemScene(els.canvas, {
  onProgress(done, total) {
    els.loaderText.textContent = `Loading NASA 3D (${done}/${total})…`;
  },
  onReady() {
    els.loaderPill.classList.add('hidden');
    els.loaderPill.style.display = 'none';
  },
});

function titleCase(str) {
  return str
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getCurrentData() {
  if (!activeId) return OVERVIEW_DATA;
  const b = SOLAR_BODIES.find((item) => item.id === activeId);
  if (!b) return OVERVIEW_DATA;
  return {
    ...b,
    badge: `NASA 3D · ${b.badge.split('·')[0].trim()}`,
    metrics: b.metrics.map((m) => ({ k: titleCase(m.k), v: m.v })),
  };
}

function renderSheet() {
  const data = getCurrentData();
  document.documentElement.style.setProperty('--accent', data.accent);

  els.planetBadge.textContent = data.badge;
  els.planetName.textContent = data.name;
  els.planetSub.textContent = data.subtitle;

  els.metricsRow.innerHTML = data.metrics
    .map(
      (m) => `
      <div class="metric-col">
        <span class="m-v">${m.v}</span>
        <span class="m-k">${m.k}</span>
      </div>`
    )
    .join('');

  els.factText.textContent = data.fact;

  els.layersBar.innerHTML = data.layers
    .map((l) => `<div class="layer-seg" style="flex:${Math.max(l.pct, 4)};background:${l.color}"></div>`)
    .join('');
  els.layersLegend.innerHTML = data.layers
    .map(
      (l) => `
      <span class="layer-item">
        <span class="layer-dot" style="background:${l.color}"></span>
        <span>${l.name} · ${l.pct}%</span>
      </span>`
    )
    .join('');

  els.quizQ.textContent = data.quiz.q;
  els.quizFeedback.textContent = '';
  els.quizOptions.innerHTML = '';
  data.quiz.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-opt';
    btn.dataset.opt = String(idx);
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      els.quizOptions.querySelectorAll('.quiz-opt').forEach((b) => b.classList.remove('correct', 'wrong'));
      if (idx === data.quiz.answer) {
        btn.classList.add('correct');
        els.quizFeedback.textContent = `Correct — ${data.quiz.explain}`;
      } else {
        btn.classList.add('wrong');
        els.quizFeedback.textContent = `Close — ${data.quiz.explain}`;
      }
    });
    els.quizOptions.appendChild(btn);
  });

  els.overviewBtn.classList.toggle('active', activeId === null);
  els.planetDock.querySelectorAll('.dock-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.body === activeId);
  });
}

function renderDock() {
  els.planetDock.innerHTML = '';
  for (const id of DOCK_IDS) {
    const body = SOLAR_BODIES.find((b) => b.id === id);
    if (!body) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-item' + (activeId === id ? ' active' : '');
    btn.dataset.body = id;
    btn.innerHTML = `<span class="dock-orb" style="background:${body.accent}"></span><span>${body.name.replace('The ', '')}</span>`;
    btn.addEventListener('click', () => {
      activeId = id;
      solarScene.setFocus(id);
      renderSheet();
    });
    els.planetDock.appendChild(btn);
  }
}

function setTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.getElementById('tab-facts').classList.toggle('active', tab === 'facts');
  document.getElementById('tab-layers').classList.toggle('active', tab === 'layers');
  document.getElementById('tab-quiz').classList.toggle('active', tab === 'quiz');
}

document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => setTab(btn.dataset.tab));
});

els.overviewBtn.addEventListener('click', () => {
  activeId = null;
  solarScene.setFocus(null);
  renderSheet();
});

els.speedBtn.addEventListener('click', () => {
  speedIdx = (speedIdx + 1) % SPEED_STEPS.length;
  const mult = SPEED_STEPS[speedIdx];
  els.speedLabel.textContent = `${mult}×`;
  solarScene.setTimeWarp(mult);
});

renderDock();
renderSheet();

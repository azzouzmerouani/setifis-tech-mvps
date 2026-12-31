import './style.css';

if (new URLSearchParams(location.search).get('reel') === '1') {
  document.body.classList.add('reel-mode');
}

const MEALS = {
  salmon: {
    id: 'salmon',
    kicker: 'DETECTED MEAL · 4 ITEMS',
    title: 'Salmon Quinoa Bowl',
    sub: 'High-protein · Omega-3 rich · Low glycemic',
    confidence: 'AI Vision · 98.4%',
    kcal: 642,
    protein: 44,
    carbs: 48,
    fat: 29,
    ringColor: '#10B981',
    imgId: 'img-salmon',
    pins: [
      { label: 'Salmon', grams: 160, x: 29, y: 40 },
      { label: 'Avocado', grams: 85, x: 64, y: 47 },
      { label: 'Jammy Egg', grams: 55, x: 68, y: 31 },
      { label: 'Quinoa', grams: 110, x: 43, y: 24 },
    ],
  },
  steak: {
    id: 'steak',
    kicker: 'DETECTED MEAL · 3 ITEMS',
    title: 'Ribeye & Roasted Greens',
    sub: 'Iron-rich · Post-workout recovery · Whole food',
    confidence: 'AI Vision · 97.9%',
    kcal: 718,
    protein: 54,
    carbs: 42,
    fat: 34,
    ringColor: '#EA580C',
    imgId: 'img-steak',
    pins: [
      { label: 'Ribeye Steak', grams: 210, x: 30, y: 42 },
      { label: 'Sweet Potato', grams: 140, x: 56, y: 28 },
      { label: 'Asparagus', grams: 95, x: 74, y: 44 },
    ],
  },
};

let activeMealKey = 'salmon';
let portion = 1.0;
let baseLoggedKcal = 1180;
const loggedMeals = new Set();

const reticle = document.getElementById('reticle');
const arLayer = document.getElementById('ar-layer');
const visionStatus = document.getElementById('vision-status');
const portionBtn = document.getElementById('portion-btn');
const switchBtn = document.getElementById('switch-meal-btn');
const scanBtn = document.getElementById('scan-btn');
const logBtn = document.getElementById('log-btn');
const logLabel = document.getElementById('log-label');

function renderPins(meal, hidden = false) {
  arLayer.innerHTML = meal.pins
    .map((p) => {
      const g = Math.round(p.grams * portion);
      return `<div class="ar-pin${hidden ? ' hidden' : ''}" style="left:${p.x}%;top:${p.y}%">
        <span class="ar-pin-dot"></span>
        <span>${p.label}</span>
        <span class="ar-pin-g">${g}g</span>
      </div>`;
    })
    .join('');
}

function updateStats() {
  const m = MEALS[activeMealKey];
  const kcal = Math.round(m.kcal * portion);
  const p = Math.round(m.protein * portion);
  const c = Math.round(m.carbs * portion);
  const f = Math.round(m.fat * portion);

  document.getElementById('dish-kicker').textContent = m.kicker;
  document.getElementById('dish-title').textContent = m.title;
  document.getElementById('dish-sub').textContent = m.sub;
  document.getElementById('kcal-num').textContent = String(kcal);
  document.getElementById('val-protein').textContent = `${p}g`;
  document.getElementById('val-carbs').textContent = `${c}g`;
  document.getElementById('val-fat').textContent = `${f}g`;

  document.getElementById('bar-protein').style.width = `${Math.min(100, Math.round((p / 65) * 100))}%`;
  document.getElementById('bar-carbs').style.width = `${Math.min(100, Math.round((c / 90) * 100))}%`;
  document.getElementById('bar-fat').style.width = `${Math.min(100, Math.round((f / 50) * 100))}%`;

  const ringArc = document.getElementById('ring-arc');
  const circ = 175.9;
  const pct = Math.min(1, kcal / 950);
  ringArc.style.strokeDashoffset = (circ * (1 - pct)).toFixed(1);
  ringArc.style.stroke = m.ringColor;

  portionBtn.textContent = `${portion.toFixed(1)}×`;
  portionBtn.classList.toggle('boosted', portion > 1.0);

  const isLogged = loggedMeals.has(activeMealKey);
  logBtn.classList.toggle('logged', isLogged);
  const totalToday = baseLoggedKcal + (isLogged ? kcal : 0);
  logLabel.textContent = isLogged
    ? `Logged · ${totalToday.toLocaleString()} / 2,100 kcal`
    : `Log Meal · +${kcal} kcal`;
}

function triggerScanPulse() {
  const m = MEALS[activeMealKey];
  reticle.classList.remove('scanning');
  void reticle.offsetWidth;
  reticle.classList.add('scanning');
  visionStatus.textContent = 'Scanning plate…';
  renderPins(m, true);

  setTimeout(() => {
    visionStatus.textContent = m.confidence;
    document.querySelectorAll('.ar-pin').forEach((el) => el.classList.remove('hidden'));
  }, 680);

  setTimeout(() => {
    reticle.classList.remove('scanning');
  }, 1300);
}

function selectMeal(key, withScan = true) {
  activeMealKey = key;
  portion = 1.0;
  Object.values(MEALS).forEach((m) => {
    document.getElementById(m.imgId).classList.toggle('active', m.id === key);
  });
  document.querySelectorAll('.meal-tab').forEach((btn) => {
    const on = btn.dataset.meal === key;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-selected', String(on));
  });
  updateStats();
  if (withScan) {
    triggerScanPulse();
  } else {
    visionStatus.textContent = MEALS[key].confidence;
    renderPins(MEALS[key], false);
  }
}

document.querySelectorAll('.meal-tab').forEach((btn) => {
  btn.addEventListener('click', () => selectMeal(btn.dataset.meal, true));
});

switchBtn.addEventListener('click', () => {
  selectMeal(activeMealKey === 'salmon' ? 'steak' : 'salmon', true);
});

scanBtn.addEventListener('click', () => triggerScanPulse());

portionBtn.addEventListener('click', () => {
  portion = portion === 1.0 ? 1.5 : 1.0;
  updateStats();
  renderPins(MEALS[activeMealKey], false);
});

logBtn.addEventListener('click', () => {
  if (loggedMeals.has(activeMealKey)) {
    loggedMeals.delete(activeMealKey);
  } else {
    loggedMeals.add(activeMealKey);
  }
  updateStats();
});

// Crisp instant frame 0 on Salmon Quinoa Bowl
selectMeal('salmon', false);

const imgs = [...document.querySelectorAll('.meal-photo')];
Promise.race([
  Promise.all([document.fonts.ready, ...imgs.map((i) => i.decode().catch(() => {}))]),
  new Promise((r) => setTimeout(r, 1500)),
]).then(() => {
  window.__MVP_READY__ = true;
});

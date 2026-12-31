import './style.css';

if (new URLSearchParams(location.search).get('reel') === '1') {
  document.body.classList.add('reel-mode');
}

const PHASES = [
  { label: 'Breathe in slowly', tipHead: 'Let your shoulders drop.', tipSub: 'Find a rhythm that feels easy.', dur: 3.6, dir: 'in' },
  { label: 'Hold gently', tipHead: 'Soften your jaw and eyes.', tipSub: 'Notice the quiet space around you.', dur: 1.6, dir: 'hold' },
  { label: 'Breathe out slowly', tipHead: 'Release the weight of today.', tipSub: 'No rush — take all the room you need.', dur: 3.8, dir: 'out' },
];
const CYCLE_SEC = PHASES.reduce((s, p) => s + p.dur, 0);

const DAYS = [
  { day: 'MON', val: 2, level: 'low' },
  { day: 'TUE', val: 3, level: 'okay' },
  { day: 'WED', val: 2, level: 'low' },
  { day: 'THU', val: 5, level: 'full' },
  { day: 'FRI', val: 4, level: 'full' },
  { day: 'SAT', val: 2, level: 'low' },
  { day: 'SUN', val: 0, level: 'empty' },
];

let activeScreen = 'breathe';
let isPaused = false;
let isMuted = false;
let sunLogged = false;
let simTime = 0.6; // start partway into first gentle inhale for immediate motion
let remainingSec = 272; // 04:32 matching reference
let lastFrameTs = null;

const screenBreathe = document.getElementById('screen-breathe');
const screenInsights = document.getElementById('screen-insights');
const buddyWrap = document.getElementById('buddy-wrap');
const breathGlow = document.getElementById('breath-glow');
const rings = [document.getElementById('ring-1'), document.getElementById('ring-2'), document.getElementById('ring-3')];
const sparks = [document.getElementById('spark-1'), document.getElementById('spark-2'), document.getElementById('spark-3')];
const clouds = [document.getElementById('cloud-1'), document.getElementById('cloud-2'), document.getElementById('cloud-3')];
const phaseLabel = document.getElementById('phase-label');
const phaseBarFill = document.getElementById('phase-bar-fill');
const countdownEl = document.getElementById('countdown');
const tipHead = document.getElementById('tip-head');
const tipSub = document.getElementById('tip-sub');
const pauseBtn = document.getElementById('pause-btn');
const pauseLabel = document.getElementById('pause-label');
const pauseSvg = document.getElementById('pause-svg');
const endBtn = document.getElementById('end-btn');
const muteBtn = document.getElementById('mute-btn');
const barsGrid = document.getElementById('bars-grid');

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function renderBars(animateUp = false) {
  barsGrid.innerHTML = DAYS.map((d, i) => {
    const isEmpty = d.level === 'empty';
    const pct = isEmpty ? 36 : Math.round((d.val / 5) * 100);
    const startH = animateUp && !isEmpty ? 12 : pct;
    return `
      <div class="bar-col">
        <div class="bar-slot">
          <button type="button" class="clay-bar ${d.level}" data-day="${d.day}" data-target="${pct}"
            aria-label="${d.day} energy rating" style="height:${startH}%"></button>
        </div>
        <span class="day-lbl">${d.day}</span>
      </div>`;
  }).join('');

  if (animateUp) {
    barsGrid.querySelectorAll('.clay-bar').forEach((bar, idx) => {
      const target = bar.dataset.target;
      setTimeout(() => {
        bar.style.height = `${target}%`;
      }, 60 + idx * 55);
    });
  }

  const sunBtn = barsGrid.querySelector("button[data-day='SUN']");
  if (sunBtn) {
    sunBtn.addEventListener('click', () => logSunday());
  }
}

function logSunday() {
  if (sunLogged) return;
  sunLogged = true;
  DAYS[6] = { day: 'SUN', val: 5, level: 'full' };
  const sunBar = barsGrid.querySelector("button[data-day='SUN']");
  if (sunBar) {
    sunBar.className = 'clay-bar full';
    sunBar.style.height = '96%';
  }
  document.getElementById('stat-sessions').textContent = '5';
  document.getElementById('stat-mins').textContent = '35';
  document.getElementById('breathe-sessions-sub').textContent = '3 sessions';
}

function switchScreen(next) {
  activeScreen = next;
  screenBreathe.classList.toggle('active', next === 'breathe');
  screenInsights.classList.toggle('active', next === 'insights');
  if (next === 'insights') {
    renderBars(true);
  }
}

pauseBtn.addEventListener('click', () => {
  isPaused = !isPaused;
  pauseLabel.textContent = isPaused ? 'Resume' : 'Pause';
  pauseSvg.innerHTML = isPaused
    ? '<polygon points="7,5 19,12 7,19" />'
    : '<rect x="6" y="5" width="4" height="14" rx="1.4" /><rect x="14" y="5" width="4" height="14" rx="1.4" />';
});

endBtn.addEventListener('click', () => switchScreen('insights'));
document.getElementById('to-insights-back').addEventListener('click', () => switchScreen('insights'));
document.getElementById('card-breathe').addEventListener('click', () => switchScreen('breathe'));
document.getElementById('nav-recharge').addEventListener('click', () => switchScreen('breathe'));

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  muteBtn.classList.toggle('muted', isMuted);
});

let lastPhaseIdx = -1;

function stepVisuals(dtSec) {
  if (!isPaused && activeScreen === 'breathe') {
    simTime += dtSec;
    remainingSec = Math.max(0, remainingSec - dtSec);
    countdownEl.textContent = fmtTime(remainingSec);
  }

  // Determine breath phase & smooth inhale/exhale curve (0 = deflated, 1 = full inhale)
  const mod = simTime % CYCLE_SEC;
  let acc = 0;
  let phaseIdx = 0;
  let localP = 0;
  for (let i = 0; i < PHASES.length; i++) {
    if (mod < acc + PHASES[i].dur) {
      phaseIdx = i;
      localP = (mod - acc) / PHASES[i].dur;
      break;
    }
    acc += PHASES[i].dur;
  }

  const phase = PHASES[phaseIdx];
  if (phaseIdx !== lastPhaseIdx) {
    lastPhaseIdx = phaseIdx;
    phaseLabel.textContent = phase.label;
    tipHead.textContent = phase.tipHead;
    tipSub.textContent = phase.tipSub;
  }

  let breath = 0;
  if (phase.dir === 'in') {
    breath = 0.5 - 0.5 * Math.cos(Math.PI * localP);
  } else if (phase.dir === 'hold') {
    breath = 1.0 + 0.025 * Math.sin(Math.PI * 2 * localP);
  } else {
    breath = 0.5 + 0.5 * Math.cos(Math.PI * localP);
  }

  phaseBarFill.style.width = `${Math.round(localP * 100)}%`;

  // Living 3D clay breathing buddy: expand, float upward, gentle tilt
  const scale = 0.92 + breath * 0.14;
  const floatY = 7 - breath * 15 + Math.sin(simTime * 1.4) * 2.5;
  const tilt = Math.sin(simTime * 0.85) * 2.2;
  buddyWrap.style.transform = `translate3d(0, ${floatY.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${tilt.toFixed(2)}deg)`;

  // Luminous soft glow synced to breath
  const glowScale = 0.9 + breath * 0.34;
  breathGlow.style.transform = `scale(${glowScale.toFixed(3)})`;
  breathGlow.style.opacity = (0.52 + breath * 0.44).toFixed(3);

  // 3 Concentric Liquid Glass breath ripples
  rings.forEach((ring, i) => {
    const wave = (simTime * 0.28 + i * 0.33) % 1;
    const rs = 0.84 + wave * 0.68 + breath * 0.08;
    const ro = Math.sin(Math.PI * wave) * (0.52 + breath * 0.25);
    ring.style.transform = `scale(${rs.toFixed(3)})`;
    ring.style.opacity = ro.toFixed(3);
  });

  // Floating micro sparkles
  sparks.forEach((sp, i) => {
    const sy = Math.sin(simTime * (1.2 + i * 0.3) + i * 2) * 10;
    const sx = Math.cos(simTime * (0.9 + i * 0.2) + i) * 7;
    const so = 0.38 + 0.55 * (0.5 + 0.5 * Math.sin(simTime * 1.8 + i * 1.9));
    sp.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(${(0.75 + so * 0.45).toFixed(2)})`;
    sp.style.opacity = so.toFixed(3);
  });

  // Soft billowing ambient clouds
  clouds[0].style.transform = `translate3d(${(Math.sin(simTime * 0.35) * 24).toFixed(1)}px, ${(Math.cos(simTime * 0.28) * 12).toFixed(1)}px, 0)`;
  clouds[1].style.transform = `translate3d(${(-Math.sin(simTime * 0.3) * 22).toFixed(1)}px, ${(Math.sin(simTime * 0.25) * 14).toFixed(1)}px, 0)`;
  clouds[2].style.transform = `translate3d(${(Math.cos(simTime * 0.22) * 18).toFixed(1)}px, 0, 0)`;
}

function tick(ts) {
  if (lastFrameTs === null) lastFrameTs = ts;
  const dt = Math.min(0.08, Math.max(0, (ts - lastFrameTs) / 1000));
  lastFrameTs = ts;
  stepVisuals(dt);
  requestAnimationFrame(tick);
}

renderBars(false);
stepVisuals(0);
requestAnimationFrame(tick);

const imgs = [...document.querySelectorAll('img')];
Promise.race([
  Promise.all([document.fonts.ready, ...imgs.map((i) => i.decode().catch(() => {}))]),
  new Promise((r) => setTimeout(r, 1500)),
]).then(() => {
  window.__MVP_READY__ = true;
});

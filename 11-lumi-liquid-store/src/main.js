import './style.css';

if (new URLSearchParams(location.search).get('reel') === '1') {
  document.body.classList.add('reel-mode');
}

const THEMES = {
  pillow: {
    index: 0,
    title: 'PILLOW CUSHION',
    skyBg: 'linear-gradient(155deg, #161435 0%, #241F54 56%, #31286B 100%)',
    dripColor: '#231E52',
    bannerBg: 'linear-gradient(125deg, #1B1842 0%, #312972 65%, #493D9E 100%)',
    bannerInk: '#FFFFFF',
    kicker: 'Read our story',
    sub: 'Cloud-soft sleep cushions',
    mascot: './koala.jpg',
    items: [
      { id: 'koala', name: 'Lumi Koala Nap Cushion', price: '$34', tag: 'New', img: './koala.jpg' },
      { id: 'lamb', name: 'Lumi Lamb Fleece Pillow', price: '$38', tag: 'Soft', img: './lamb.jpg' },
    ],
  },
  baby: {
    index: 1,
    title: 'BABY COLLECTION',
    skyBg: 'linear-gradient(155deg, #98A5FF 0%, #D2B2FF 52%, #FFCFE9 100%)',
    dripColor: '#CEB4FF',
    bannerBg: 'linear-gradient(125deg, #E2D5FF 0%, #C8B7FF 58%, #FFD2EA 100%)',
    bannerInk: '#251B54',
    kicker: 'Special Film',
    sub: 'Lumi Baby Collection',
    mascot: './pony.jpg',
    items: [
      { id: 'pony', name: 'Lumi Cloud Pony Plush', price: '$28', tag: 'Top', img: './pony.jpg' },
      { id: 'bear', name: 'Lumi Cookie Bear Mini', price: '$26', tag: 'Soft', img: './bear.jpg' },
    ],
  },
  fluffy: {
    index: 2,
    title: 'FLUFFY SERIES',
    skyBg: 'linear-gradient(155deg, #FFAE8A 0%, #FFC9A6 52%, #FFE8C4 100%)',
    dripColor: '#FFB996',
    bannerBg: 'linear-gradient(125deg, #FFD3BC 0%, #FFBE9E 58%, #FFE5B5 100%)',
    bannerInk: '#4A2416',
    kicker: 'Lookbook 2027',
    sub: 'Warm velvet editions',
    mascot: './bunny.jpg',
    items: [
      { id: 'bunny', name: 'Lumi Peach Bunny Plush', price: '$32', tag: 'Hot', img: './bunny.jpg' },
      { id: 'kitten', name: 'Lumi Butter Cloud Cat', price: '$30', tag: 'New', img: './kitten.jpg' },
    ],
  },
  minis: {
    index: 3,
    title: 'MINI CHARMS',
    skyBg: 'linear-gradient(155deg, #86DFC4 0%, #B3EED8 55%, #DFF7EE 100%)',
    dripColor: '#98E5CE',
    bannerBg: 'linear-gradient(125deg, #B8F0DD 0%, #98E3CA 60%, #D9F7ED 100%)',
    bannerInk: '#124234',
    kicker: 'Gift Bundles',
    sub: 'Pocket plush sets',
    mascot: './kitten.jpg',
    items: [
      { id: 'bear-m', name: 'Mini Cookie Bag Charm', price: '$16', tag: 'Set', img: './bear.jpg' },
      { id: 'pony-m', name: 'Mini Cloud Pony Clip', price: '$18', tag: 'Set', img: './pony.jpg' },
    ],
  },
};

const appEl = document.getElementById('app');
const heroTitle = document.getElementById('hero-title');
const dripPath = document.getElementById('drip-path');
const banner = document.getElementById('story-banner');
const bannerKicker = document.getElementById('banner-kicker');
const bannerSub = document.getElementById('banner-sub');
const bannerMascot = document.getElementById('banner-mascot');
const itemsGrid = document.getElementById('items-grid');
const cartBadge = document.getElementById('cart-badge');
const cartTab = document.getElementById('cart-tab');
const toastPill = document.getElementById('toast-pill');
const catBtns = [...document.querySelectorAll('.cat-btn')];

// Drip spring state (x in 0..432 viewBox space, depth in px)
const COL_XS = [64, 165, 266, 367];
let currentCat = 'baby';
let basketCount = 0;
let startTime = performance.now();
let lastSwitchTime = startTime;
let entranceStart = startTime;

const drip = {
  x: COL_XS[1],
  targetX: COL_XS[1],
  vx: 0,
  depth: 18, // Start mid-pour on frame 0 for instant visual energy!
  targetDepth: 96,
  vd: 0,
  wavePhase: 0,
};

function buildDripPath(cx, depth, waveT) {
  const W = 432;
  const baseLeft = 10 + Math.sin(waveT * 2.1) * 2.5;
  const baseRight = 10 + Math.cos(waveT * 1.9) * 2.5;
  const neckW = 30;
  const bulgeR = Math.min(34, 24 + depth * 0.10);
  const yTip = Math.max(20, depth);
  const shoulderL = Math.max(16, cx - neckW * 1.9);
  const shoulderR = Math.min(W - 16, cx + neckW * 1.9);

  // Smooth viscous paint drip pouring from hero sky into the active icon circle
  return [
    `M 0 0`,
    `L ${W} 0`,
    `L ${W} ${baseRight.toFixed(1)}`,
    `C ${(W - 44).toFixed(1)} ${(baseRight + 8).toFixed(1)}, ${(shoulderR + 34).toFixed(1)} ${(baseRight + 6).toFixed(1)}, ${shoulderR.toFixed(1)} ${(baseRight + 2).toFixed(1)}`,
    `C ${(cx + neckW * 1.05).toFixed(1)} ${(yTip * 0.18).toFixed(1)}, ${(cx + bulgeR).toFixed(1)} ${(yTip * 0.56).toFixed(1)}, ${(cx + bulgeR).toFixed(1)} ${(yTip - bulgeR * 0.58).toFixed(1)}`,
    `C ${(cx + bulgeR).toFixed(1)} ${(yTip + 2).toFixed(1)}, ${(cx + bulgeR * 0.5).toFixed(1)} ${(yTip + 6).toFixed(1)}, ${cx.toFixed(1)} ${(yTip + 6).toFixed(1)}`,
    `C ${(cx - bulgeR * 0.5).toFixed(1)} ${(yTip + 6).toFixed(1)}, ${(cx - bulgeR).toFixed(1)} ${(yTip + 2).toFixed(1)}, ${(cx - bulgeR).toFixed(1)} ${(yTip - bulgeR * 0.58).toFixed(1)}`,
    `C ${(cx - bulgeR).toFixed(1)} ${(yTip * 0.56).toFixed(1)}, ${(cx - neckW * 1.05).toFixed(1)} ${(yTip * 0.18).toFixed(1)}, ${shoulderL.toFixed(1)} ${(baseLeft + 2).toFixed(1)}`,
    `C ${(shoulderL - 34).toFixed(1)} ${(baseLeft + 6).toFixed(1)}, 44 ${(baseLeft + 8).toFixed(1)}, 0 ${baseLeft.toFixed(1)}`,
    `Z`,
  ].join(' ');
}

function springEase(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.exp(-6.5 * t) * Math.cos(10.5 * t);
}

function renderItems(items, instant = false) {
  itemsGrid.innerHTML = items.map((item) => `
    <div class="item-card" data-id="${item.id}">
      <div class="item-photo-box">
        <img class="item-img" src="${item.img}" alt="${item.name}" />
        <button class="add-btn" type="button" aria-label="Add ${item.name}">+</button>
      </div>
      <div class="item-name">${item.name}</div>
      <div class="item-meta">
        <span class="item-price">${item.price}</span>
        <span class="item-tag">${item.tag}</span>
      </div>
    </div>
  `).join('');

  itemsGrid.querySelectorAll('.item-card').forEach((card) => {
    card.addEventListener('click', () => addToBasket(card));
    if (instant) {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0) scale(1)';
    }
  });
}

function setTheme(cat, isInitial = false) {
  const cfg = THEMES[cat];
  if (!cfg) return;
  currentCat = cat;

  appEl.setAttribute('data-theme', cat);
  document.documentElement.style.setProperty('--sky-bg', cfg.skyBg);
  document.documentElement.style.setProperty('--drip-color', cfg.dripColor);
  document.documentElement.style.setProperty('--banner-bg', cfg.bannerBg);
  document.documentElement.style.setProperty('--banner-ink', cfg.bannerInk);
  dripPath.setAttribute('fill', cfg.dripColor);
  dripPath.style.fill = cfg.dripColor;

  catBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.cat === cat));

  heroTitle.textContent = cfg.title;
  bannerKicker.textContent = cfg.kicker;
  bannerSub.textContent = cfg.sub;
  bannerMascot.src = cfg.mascot;
  renderItems(cfg.items, false);

  drip.targetX = COL_XS[cfg.index];
  if (!isInitial) {
    // Re-pour bounce on switch!
    drip.depth = 26;
    drip.vd = 480;
    lastSwitchTime = performance.now();
  }
}

function showToast(msg) {
  toastPill.textContent = msg;
  toastPill.classList.add('show');
  setTimeout(() => toastPill.classList.remove('show'), 1800);
}

function addToBasket(card) {
  card.classList.add('added');
  const btn = card.querySelector('.add-btn');
  if (btn) btn.textContent = '✓';

  const imgRect = card.querySelector('.item-photo-box').getBoundingClientRect();
  const cartRect = cartTab.getBoundingClientRect();
  const orb = document.createElement('div');
  orb.className = 'fly-orb';
  orb.style.left = `${imgRect.left + imgRect.width / 2 - 9}px`;
  orb.style.top = `${imgRect.top + imgRect.height / 2 - 9}px`;
  document.body.appendChild(orb);

  const t0 = performance.now();
  function fly(now) {
    const u = Math.min(1, (now - t0) / 480);
    const e = 1 - Math.pow(1 - u, 3);
    const x = (imgRect.left + imgRect.width / 2 - 9) + (cartRect.left + cartRect.width / 2 - (imgRect.left + imgRect.width / 2)) * e;
    const y = (imgRect.top + imgRect.height / 2 - 9) + (cartRect.top + cartRect.height / 2 - (imgRect.top + imgRect.height / 2)) * e - Math.sin(u * Math.PI) * 90;
    orb.style.left = `${x}px`;
    orb.style.top = `${y}px`;
    orb.style.transform = `scale(${1 - u * 0.45})`;
    orb.style.opacity = `${1 - u * 0.25}`;
    if (u < 1) {
      requestAnimationFrame(fly);
    } else {
      orb.remove();
    }
  }
  requestAnimationFrame(fly);

  basketCount += 1;
  cartBadge.textContent = String(basketCount);
  cartBadge.classList.add('show');
  cartTab.style.transform = 'scale(1.16)';
  setTimeout(() => { cartTab.style.transform = ''; }, 240);

  showToast(`Added to basket · ${basketCount}`);
}

catBtns.forEach((btn) => {
  btn.addEventListener('click', () => setTheme(btn.dataset.cat, false));
});

// Physics-driven 120 FPS animation loop (entrance hook + gooey drip + floating plush)
let prevTs = performance.now();
const heroStage = document.getElementById('hero-stage');
const glassSearch = document.getElementById('glass-search');

function tick(now) {
  const dt = Math.min(0.032, Math.max(0.001, (now - prevTs) / 1000));
  prevTs = now;
  const elapsed = (now - entranceStart) / 1000;
  const sinceSwitch = (now - lastSwitchTime) / 1000;

  // 1) Spring physics for gooey SVG liquid drip
  const kX = 210, cX = 18;
  const ax = (drip.targetX - drip.x) * kX - drip.vx * cX;
  drip.vx += ax * dt;
  drip.x += drip.vx * dt;

  const kD = 165, cD = 14.5;
  const ad = (drip.targetDepth - drip.depth) * kD - drip.vd * cD;
  drip.vd += ad * dt;
  drip.depth += drip.vd * dt;
  drip.wavePhase += dt;

  dripPath.setAttribute('d', buildDripPath(drip.x, drip.depth, drip.wavePhase));

  // 2) Kinetic 0-2s Entrance Hook (Hero + Search + Staggered Category Circles + Banner + Cards)
  const hProg = springEase(elapsed / 0.68);
  heroStage.style.transform = `translateY(${((1 - hProg) * -86).toFixed(2)}px)`;

  const tProg = springEase(sinceSwitch / 0.58);
  heroTitle.style.opacity = `${Math.min(1, sinceSwitch / 0.26 + 0.08).toFixed(3)}`;
  heroTitle.style.transform = `translateY(${((1 - tProg) * 28).toFixed(2)}px) scale(${(0.88 + tProg * 0.12).toFixed(3)})`;

  const sProg = springEase((elapsed - 0.14) / 0.62);
  glassSearch.style.opacity = `${Math.max(0.08, Math.min(1, (elapsed - 0.06) / 0.28)).toFixed(3)}`;
  glassSearch.style.transform = `translateY(${((1 - sProg) * 24).toFixed(2)}px) scale(${(0.90 + sProg * 0.10).toFixed(3)})`;

  catBtns.forEach((btn, i) => {
    const kDelay = 0.12 + i * 0.09;
    const kProg = springEase((elapsed - kDelay) / 0.58);
    const kOp = Math.max(0, Math.min(1, (elapsed - kDelay + 0.04) / 0.22));
    btn.style.opacity = `${kOp.toFixed(3)}`;
    btn.style.transform = `translateY(${((1 - kProg) * 32).toFixed(2)}px) scale(${(0.76 + kProg * 0.24).toFixed(3)})`;
  });

  const bProg = springEase((sinceSwitch - 0.14) / 0.68);
  banner.style.opacity = `${Math.max(0, Math.min(1, (sinceSwitch - 0.08) / 0.26)).toFixed(3)}`;
  banner.style.transform = `translateY(${((1 - bProg) * 38).toFixed(2)}px) scale(${(0.90 + bProg * 0.10).toFixed(3)})`;

  const cards = itemsGrid.querySelectorAll('.item-card');
  cards.forEach((card, i) => {
    const cDelay = 0.24 + i * 0.14;
    const cProg = springEase((sinceSwitch - cDelay) / 0.72);
    const op = Math.max(0, Math.min(1, (sinceSwitch - cDelay + 0.04) / 0.26));
    card.style.opacity = `${op.toFixed(3)}`;
    card.style.transform = `translateY(${((1 - cProg) * 52).toFixed(2)}px) scale(${(0.84 + cProg * 0.16).toFixed(3)})`;

    const img = card.querySelector('.item-img');
    if (img) {
      const floatY = Math.sin(elapsed * 2.1 + i * 1.4) * 3.5;
      const tilt = Math.sin(elapsed * 1.4 + i * 1.9) * 2.2;
      img.style.transform = `translateY(${floatY.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg)`;
    }
  });

  // 3) Subtle sky prop life
  const rb = document.querySelector('.rainbow-arc');
  if (rb) rb.style.transform = `rotate(${(Math.sin(elapsed * 1.6) * 4).toFixed(2)}deg) scale(${(0.98 + Math.sin(elapsed * 2.2) * 0.03).toFixed(3)})`;
  const moon = document.querySelector('.crescent-moon');
  if (moon) moon.style.transform = `translateY(${(Math.sin(elapsed * 1.8) * 4).toFixed(2)}px) rotate(${(Math.sin(elapsed * 1.1) * 6).toFixed(2)}deg)`;
  const sun = document.querySelector('.sun-orb');
  if (sun) sun.style.transform = `scale(${(1 + Math.sin(elapsed * 2.0) * 0.05).toFixed(3)})`;

  requestAnimationFrame(tick);
}

window.__restartEntrance = () => {
  const now = performance.now();
  entranceStart = now;
  lastSwitchTime = now;
  prevTs = now;
  drip.x = COL_XS[1];
  drip.targetX = COL_XS[1];
  drip.vx = 0;
  drip.depth = 4;
  drip.vd = 0;
  drip.wavePhase = 0;
};

setTheme('baby', true);
requestAnimationFrame(tick);
window.__MVP_READY__ = true;

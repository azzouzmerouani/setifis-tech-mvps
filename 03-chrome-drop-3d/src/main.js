import './style.css';
import { createSneakerScene, FINISH_PRESETS } from './sneakerScene.js';

const appShell = document.getElementById('app');
const canvasWrap = document.getElementById('sneaker-canvas-wrap');
const editionIndex = document.getElementById('edition-index');
const editionName = document.getElementById('edition-name');
const layerStatus = document.getElementById('layer-status');
const explodeCallouts = document.getElementById('explode-callouts');
const stageToast = document.getElementById('stage-toast');

const productPrice = document.getElementById('product-price');
const productDesc = document.getElementById('product-desc');
const selectedFinishLabel = document.getElementById('selected-finish-label');
const selectedSizeLabel = document.getElementById('selected-size-label');
const specWeight = document.getElementById('spec-weight');
const specShank = document.getElementById('spec-shank');
const ctaPrice = document.getElementById('cta-price');

const explodeBtn = document.getElementById('explode-btn');
const explodeBtnText = document.getElementById('explode-btn-text');
const panelExplodeBtn = document.getElementById('panel-explode-btn');
const panelExplodeText = document.getElementById('panel-explode-text');
const reserveBtn = document.getElementById('reserve-btn');

const stockCount = document.getElementById('stock-count');
const bagBtn = document.getElementById('bag-btn');
const bagCount = document.getElementById('bag-count');
const bagDrawer = document.getElementById('bag-drawer');
const bagClose = document.getElementById('bag-close');
const bagItemsEl = document.getElementById('bag-items');
const bagTotalEl = document.getElementById('bag-total');
const bagConfirmBtn = document.getElementById('bag-confirm-btn');

const sneaker = createSneakerScene(canvasWrap);

const uiState = {
  finish: 'mercury',
  size: '42',
  exploded: false,
  camera: 'studio',
  remainingStock: 47,
  bag: [],
};

let toastTimer = null;
function showToast(msg) {
  stageToast.textContent = msg;
  stageToast.classList.add('visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => stageToast.classList.remove('visible'), 2500);
}

function applyFinish(key) {
  const preset = FINISH_PRESETS[key];
  if (!preset) return;
  uiState.finish = key;
  appShell.dataset.finish = key;
  sneaker.setFinish(key);

  editionIndex.textContent = preset.index;
  editionName.textContent = preset.label.toUpperCase();
  selectedFinishLabel.textContent = preset.label;
  productPrice.textContent = preset.price;
  ctaPrice.textContent = preset.price;
  productDesc.textContent = preset.desc;
  specWeight.textContent = preset.weight;
  specShank.textContent = preset.shank;

  document.querySelectorAll('.finish-card').forEach((btn) => {
    const active = btn.dataset.finish === key;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-checked', String(active));
  });
}

function applyExplode(nextVal) {
  uiState.exploded = Boolean(nextVal);
  sneaker.setExploded(uiState.exploded);

  explodeBtn.classList.toggle('active', uiState.exploded);
  explodeBtn.setAttribute('aria-pressed', String(uiState.exploded));
  explodeBtnText.textContent = uiState.exploded ? 'Assemble' : 'Explode Layers';

  panelExplodeBtn.classList.toggle('active', uiState.exploded);
  panelExplodeText.textContent = uiState.exploded
    ? 'Reassemble Sneaker Chassis'
    : 'Inspect Exploded Architecture';

  layerStatus.textContent = uiState.exploded ? '5-LAYER EXPLODED VIEW' : 'ASSEMBLED CHASSIS';
  layerStatus.classList.toggle('is-exploded', uiState.exploded);
  explodeCallouts.classList.toggle('visible', uiState.exploded);
  explodeCallouts.setAttribute('aria-hidden', String(!uiState.exploded));
}

function applyCamera(camKey) {
  uiState.camera = camKey;
  sneaker.setCameraPreset(camKey);
  document.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.cam === camKey);
  });
}

function applySize(sz) {
  uiState.size = sz;
  selectedSizeLabel.textContent = `EU ${sz} · In Stock`;
  document.querySelectorAll('.size-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.size === sz);
  });
}

function renderBag() {
  bagCount.textContent = String(uiState.bag.length);
  stockCount.textContent = String(uiState.remainingStock).padStart(3, '0');

  if (uiState.bag.length === 0) {
    bagItemsEl.innerHTML = '<div class="bag-empty">No serialized pairs reserved yet.</div>';
    bagTotalEl.textContent = '$0';
    return;
  }

  let total = 0;
  bagItemsEl.innerHTML = uiState.bag
    .map((item) => {
      total += item.numericPrice;
      return `<div class="bag-item">
        <div class="bag-item-left">
          <span class="swatch swatch-${item.finish}" aria-hidden="true"></span>
          <div>
            <div class="bag-item-title">Kinetix 01 · ${item.label}</div>
            <div class="bag-item-sub">Size EU ${item.size} · Serial #${item.serial}</div>
          </div>
        </div>
        <div class="bag-item-price">${item.price}</div>
      </div>`;
    })
    .join('');
  bagTotalEl.textContent = `$${total}`;
}

function openBag() {
  renderBag();
  bagDrawer.classList.add('open');
  bagDrawer.setAttribute('aria-hidden', 'false');
}

function closeBag() {
  bagDrawer.classList.remove('open');
  bagDrawer.setAttribute('aria-hidden', 'true');
}

// Event Wiring
document.querySelectorAll('.finish-card').forEach((btn) => {
  btn.addEventListener('click', () => {
    applyFinish(btn.dataset.finish);
    showToast(`Material morphed → ${FINISH_PRESETS[btn.dataset.finish].label}`);
  });
});

document.querySelectorAll('[data-cam]').forEach((btn) => {
  btn.addEventListener('click', () => applyCamera(btn.dataset.cam));
});

document.querySelectorAll('.size-btn').forEach((btn) => {
  btn.addEventListener('click', () => applySize(btn.dataset.size));
});

explodeBtn.addEventListener('click', () => {
  applyExplode(!uiState.exploded);
  showToast(uiState.exploded ? 'Exploded 5-layer chassis view active' : 'Chassis reassembled');
});

panelExplodeBtn.addEventListener('click', () => {
  applyExplode(!uiState.exploded);
  showToast(uiState.exploded ? 'Exploded 5-layer chassis view active' : 'Chassis reassembled');
});

reserveBtn.addEventListener('click', () => {
  const preset = FINISH_PRESETS[uiState.finish];
  const numericPrice = Number(preset.price.replace(/[^0-9]/g, '')) || 380;
  const serial = `KNX-${String(251 - uiState.remainingStock).padStart(3, '0')}`;
  uiState.remainingStock = Math.max(1, uiState.remainingStock - 1);
  uiState.bag.push({
    finish: uiState.finish,
    label: preset.label,
    size: uiState.size,
    price: preset.price,
    numericPrice,
    serial,
  });
  renderBag();
  showToast(`Reserved ${serial} · ${preset.label} (EU ${uiState.size})`);
});

bagBtn.addEventListener('click', openBag);
bagClose.addEventListener('click', closeBag);
bagDrawer.addEventListener('click', (e) => {
  if (e.target === bagDrawer) closeBag();
});
bagConfirmBtn.addEventListener('click', () => {
  closeBag();
  showToast('Priority Atelier allocation locked — confirmation sent');
});

// Initialize clean state
applyFinish('mercury');
applySize('42');
renderBag();

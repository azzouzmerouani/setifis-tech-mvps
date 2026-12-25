import './style.css';
import { initCardScene } from './cardScene.js';

const FX_RATES = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
};

const state = {
  currency: 'USD',
  balanceUsd: 248920.5,
  monthlyVolumeUsd: 142800,
  selectedRecipient: 'Stripe Atlas',
  selectedTag: 'SA',
  selectedAmountUsd: 8900,
  ledger: [
    { id: 1, name: 'Enterprise Retainer', tag: 'IN', sub: 'SEPA Instant · 2m ago', amountUsd: 18500, credit: true },
    { id: 2, name: 'AWS Cloud Global', tag: 'AW', sub: 'Virtual Metal · 1h ago', amountUsd: 3420, credit: false },
    { id: 3, name: 'Figma Organization', tag: 'FG', sub: 'Auto-debit · 4h ago', amountUsd: 960, credit: false },
  ],
};

function fmtMoney(usdAmount, currency = state.currency, decimals = 2) {
  const { symbol, rate } = FX_RATES[currency];
  const val = usdAmount * rate;
  return `${symbol}${val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function renderBalance(animateFromUsd = null) {
  const el = document.getElementById('balance-display');
  const volEl = document.getElementById('volume-display');
  const ctaEl = document.getElementById('cta-amount');
  const qrEl = document.getElementById('qr-invoice-amount');

  volEl.textContent = fmtMoney(state.monthlyVolumeUsd, state.currency, 0);
  ctaEl.textContent = fmtMoney(state.selectedAmountUsd, state.currency, 2);
  qrEl.textContent = fmtMoney(state.selectedAmountUsd, state.currency, 2);

  // Update amount preset button labels
  document.querySelectorAll('.amt-btn').forEach((btn) => {
    const base = Number(btn.dataset.amount);
    btn.textContent = fmtMoney(base, state.currency, 0);
  });

  if (animateFromUsd === null) {
    el.textContent = fmtMoney(state.balanceUsd, state.currency, 2);
    return;
  }

  const start = performance.now();
  const dur = 520;
  const target = state.balanceUsd;
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const ease = 1 - Math.pow(1 - p, 3);
    const cur = animateFromUsd + (target - animateFromUsd) * ease;
    el.textContent = fmtMoney(cur, state.currency, 2);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function renderLedger(highlightFirst = false) {
  const list = document.getElementById('ledger-list');
  list.innerHTML = state.ledger
    .slice(0, 3)
    .map(
      (tx, idx) => `
      <li class="ledger-item${highlightFirst && idx === 0 ? ' fresh' : ''}">
        <div class="tx-left">
          <div class="tx-badge">${tx.tag}</div>
          <div>
            <div class="tx-name">${tx.name}</div>
            <div class="tx-sub">${tx.sub}</div>
          </div>
        </div>
        <div class="tx-right">
          <div class="tx-amt${tx.credit ? ' credit' : ''}">${tx.credit ? '+' : '-'}${fmtMoney(tx.amountUsd, state.currency, 2)}</div>
          <div class="tx-status">SETTLED</div>
        </div>
      </li>`
    )
    .join('');
}

function renderQrMatrix(seedText) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects = [];
  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let on = false;
      if (isFinder(r, c)) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        on =
          lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
        on = (hash >>> 0) % 100 < 48;
      }
      if (on) {
        rects.push(`<rect x="${c}" y="${r}" width="1" height="1" rx="0.18" fill="#091122"/>`);
      }
    }
  }
  document.getElementById('qr-matrix').innerHTML =
    `<svg viewBox="0 0 ${size} ${size}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${rects.join('')}</svg>`;
}

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('settlement-toast');
  document.getElementById('toast-message').textContent = msg;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3000);
}

// Initialize 3D Card Engine
const cardStage = document.getElementById('card-stage');
const cardEngine = initCardScene(document.getElementById('webgl-canvas'), cardStage);

// Double-click canvas to flip 3D card
cardStage.addEventListener('dblclick', () => cardEngine.flip());

// Finish buttons
document.querySelectorAll('.finish-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.finish-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    cardEngine.setFinish(btn.dataset.finish);
  });
});

// Currency buttons
document.querySelectorAll('.curr-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.curr-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.currency = btn.dataset.curr;
    renderBalance();
    renderLedger(false);
  });
});

// Recipient selection
document.querySelectorAll('.recipient-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.recipient-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.selectedRecipient = btn.dataset.recipient;
    state.selectedTag = btn.dataset.tag;
  });
});

// Amount presets
document.querySelectorAll('.amt-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.amt-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.selectedAmountUsd = Number(btn.dataset.amount);
    renderBalance();
  });
});

// Flip 3D Card
document.getElementById('flip-card-btn').addEventListener('click', () => {
  cardEngine.flip();
});

// Send Instant Wire
document.getElementById('send-wire-btn').addEventListener('click', () => {
  const prev = state.balanceUsd;
  state.balanceUsd = Math.max(0, state.balanceUsd - state.selectedAmountUsd);
  state.monthlyVolumeUsd += state.selectedAmountUsd;
  state.ledger.unshift({
    id: Date.now(),
    name: state.selectedRecipient,
    tag: state.selectedTag,
    sub: 'Instant Rail · Just now',
    amountUsd: state.selectedAmountUsd,
    credit: false,
  });
  cardEngine.triggerPulse();
  renderBalance(prev);
  renderLedger(true);
  showToast(`Settled ${fmtMoney(state.selectedAmountUsd)} to ${state.selectedRecipient} in 14ms`);
});

// QR Pay Modal
const qrModal = document.getElementById('qr-modal');
const openQr = () => {
  renderQrMatrix(`NOVA-${state.selectedAmountUsd}-${Date.now()}`);
  qrModal.hidden = false;
};
const closeQr = () => {
  qrModal.hidden = true;
};

document.getElementById('open-qr-btn').addEventListener('click', openQr);
document.getElementById('open-qr-top').addEventListener('click', openQr);
document.getElementById('close-qr-btn').addEventListener('click', closeQr);
qrModal.addEventListener('click', (e) => {
  if (e.target === qrModal) closeQr();
});

document.getElementById('simulate-qr-btn').addEventListener('click', () => {
  const prev = state.balanceUsd;
  state.balanceUsd += state.selectedAmountUsd;
  state.monthlyVolumeUsd += state.selectedAmountUsd;
  state.ledger.unshift({
    id: Date.now(),
    name: 'QR Merchant Capture',
    tag: 'QR',
    sub: 'Dynamic QR · Just now',
    amountUsd: state.selectedAmountUsd,
    credit: true,
  });
  closeQr();
  cardEngine.triggerPulse();
  renderBalance(prev);
  renderLedger(true);
  showToast(`Received ${fmtMoney(state.selectedAmountUsd)} via Dynamic QR in 11ms`);
});

// Nav tab highlight
document.querySelectorAll('.nav-tab[data-view]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
  });
});

renderBalance();
renderLedger();

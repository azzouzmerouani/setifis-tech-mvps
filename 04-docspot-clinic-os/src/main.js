import './style.css';
import { createWaitGauge, createFlowChart, drawPassQr } from './canvasViz.js';

const DOCTORS = [
  {
    id: 'nadia',
    initials: 'NB',
    name: 'Dr. Nadia Benali',
    dept: 'cardiology',
    specialty: 'Cardiology · Room 01',
    room: 'ROOM 01',
    fee: '$45',
    waitMin: 6,
    rating: '4.9',
    progress: 78,
    status: 'In Consult',
    slots: ['10:15 AM', '10:45 AM', '11:15 AM', '11:45 AM', '02:00 PM', '02:30 PM'],
  },
  {
    id: 'karim',
    initials: 'KM',
    name: 'Dr. Karim Mansouri',
    dept: 'dental',
    specialty: 'Dental Implant · Room 02',
    room: 'ROOM 02',
    fee: '$55',
    waitMin: 4,
    rating: '5.0',
    progress: 64,
    status: 'In Consult',
    slots: ['10:30 AM', '11:00 AM', '11:30 AM', '01:30 PM', '02:15 PM', '03:00 PM'],
  },
  {
    id: 'sarah',
    initials: 'SH',
    name: 'Dr. Sarah Haddad',
    dept: 'dermatology',
    specialty: 'Dermatology · Room 03',
    room: 'ROOM 03',
    fee: '$40',
    waitMin: 5,
    rating: '4.9',
    progress: 42,
    status: 'Ready Now',
    slots: ['10:20 AM', '10:50 AM', '11:20 AM', '01:45 PM', '02:30 PM', '03:15 PM'],
  },
];

const INITIAL_QUEUE = [
  { code: '#A-15', name: 'Amine Boudiaf', docId: 'nadia', dept: 'Cardiology', eta: 'Next · 3 min', status: 'next' },
  { code: '#A-16', name: 'Lina Ferhat', docId: 'karim', dept: 'Dental Care', eta: '6 min', status: 'waiting' },
  { code: '#A-17', name: 'Mehdi Ziani', docId: 'sarah', dept: 'Dermatology', eta: '9 min', status: 'waiting' },
  { code: '#A-18', name: 'Ines Rahmani', docId: 'nadia', dept: 'Cardiology', eta: '12 min', status: 'waiting' },
];

const state = {
  dept: 'all',
  selectedDocId: 'nadia',
  selectedSlot: '10:45 AM',
  visitMode: 'clinic',
  nowServing: {
    code: '#A-14',
    name: 'Yasmine Khelifi',
    roomText: 'Room 01 · Dr. Nadia Benali · Cardiology',
  },
  queue: INITIAL_QUEUE.map((x) => ({ ...x })),
  nextTicketNum: 19,
  avgWaitMin: 6,
  servedToday: 38,
  alertsSent: 41,
  bookedTicket: null,
};

// DOM References
const hdrWait = document.getElementById('hdr-wait');
const nowServingCode = document.getElementById('now-serving-code');
const nowServingPatient = document.getElementById('now-serving-patient');
const nowServingRoom = document.getElementById('now-serving-room');
const queueWaitingCount = document.getElementById('queue-waiting-count');
const queueChipCount = document.getElementById('queue-chip-count');
const gaugeMin = document.getElementById('gauge-min');
const roomsGrid = document.getElementById('rooms-grid');
const queueList = document.getElementById('queue-list');
const statServed = document.getElementById('stat-served');
const statAlerts = document.getElementById('stat-alerts');
const flowDelta = document.getElementById('flow-delta');

const doctorListEl = document.getElementById('doctor-list');
const slotGridEl = document.getElementById('slot-grid');
const selectedDocFee = document.getElementById('selected-doc-fee');
const selectedSlotLabel = document.getElementById('selected-slot-label');
const bookBtn = document.getElementById('book-btn');
const bookBtnLabel = document.getElementById('book-btn-label');
const callNextBtn = document.getElementById('call-next-btn');

const passCard = document.getElementById('pass-card');
const passKicker = document.getElementById('pass-kicker');
const passCode = document.getElementById('pass-code');
const passDetail = document.getElementById('pass-detail');
const passStatus = document.getElementById('pass-status');
const passQrCanvas = document.getElementById('pass-qr-canvas');
const toastEl = document.getElementById('clinic-toast');

const waitGauge = createWaitGauge(document.getElementById('wait-gauge-canvas'));
const flowChart = createFlowChart(document.getElementById('flow-chart-canvas'));

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 2400);
}

function getSelectedDoctor() {
  return DOCTORS.find((d) => d.id === state.selectedDocId) || DOCTORS[0];
}

function renderRooms() {
  roomsGrid.innerHTML = DOCTORS.map((d) => {
    const highlighted = state.dept === 'all' ? d.id === state.selectedDocId : d.dept === state.dept;
    const isReady = d.status === 'Ready Now';
    return `<article class="room-card ${highlighted ? 'is-highlighted' : ''}" data-room-doc="${d.id}">
      <div class="room-top">
        <span class="room-id">${d.room}</span>
        <span class="room-pill ${isReady ? 'ready' : 'active'}">${d.status}</span>
      </div>
      <div class="room-doc">${d.name}</div>
      <div class="room-spec">${d.specialty.split(' · ')[0]}</div>
      <div class="room-bar-wrap">
        <div class="room-bar-meta">
          <span>Session Progress</span>
          <span>${d.progress}%</span>
        </div>
        <div class="room-bar-track">
          <div class="room-bar-fill" style="width:${d.progress}%"></div>
        </div>
      </div>
    </article>`;
  }).join('');
}

function renderQueue() {
  const filtered =
    state.dept === 'all'
      ? state.queue
      : state.queue.filter((q) => {
          const doc = DOCTORS.find((d) => d.id === q.docId);
          return doc && doc.dept === state.dept;
        });

  const shown = filtered.slice(0, 4);
  queueWaitingCount.textContent = `${state.queue.length} waiting`;
  queueChipCount.textContent = `${filtered.length} in line`;
  hdrWait.textContent = `${state.avgWaitMin} min`;
  gaugeMin.textContent = `${state.avgWaitMin}m`;
  statServed.textContent = String(state.servedToday);
  statAlerts.textContent = String(state.alertsSent);

  queueList.innerHTML = shown
    .map((item, idx) => {
      const cls = item.status === 'new' ? 'is-new' : idx === 0 ? 'is-next' : '';
      const etaCls = item.status === 'new' ? 'is-emerald' : '';
      return `<li class="queue-item ${cls}">
        <div class="qi-left">
          <span class="qi-ticket">${item.code}</span>
          <div style="min-width:0">
            <div class="qi-name">${item.name}</div>
            <div class="qi-meta">${item.dept}</div>
          </div>
        </div>
        <span class="qi-eta ${etaCls}">${item.eta}</span>
      </li>`;
    })
    .join('');
}

function renderDoctors() {
  const list = state.dept === 'all' ? DOCTORS : DOCTORS.filter((d) => d.dept === state.dept);
  if (!list.some((d) => d.id === state.selectedDocId) && list.length > 0) {
    state.selectedDocId = list[0].id;
    state.selectedSlot = list[0].slots[1] || list[0].slots[0];
  }
  const activeDoc = getSelectedDoctor();
  selectedDocFee.textContent = `${activeDoc.fee} · Verified`;

  doctorListEl.innerHTML = list
    .map((d) => {
      const active = d.id === state.selectedDocId;
      return `<button type="button" class="doc-card ${active ? 'active' : ''}" data-doc="${d.id}" aria-checked="${active}">
        <span class="doc-left">
          <span class="doc-avatar">${d.initials}</span>
          <span style="min-width:0">
            <div class="doc-name">${d.name}</div>
            <div class="doc-spec">${d.specialty}</div>
          </span>
        </span>
        <span class="doc-right">
          <span class="doc-wait">${d.waitMin}m wait</span>
          <span class="doc-rating">${d.rating} ★</span>
        </span>
      </button>`;
    })
    .join('');

  doctorListEl.querySelectorAll('.doc-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDocId = btn.dataset.doc;
      const doc = getSelectedDoctor();
      state.selectedSlot = doc.slots[1] || doc.slots[0];
      renderAll();
      showToast(`Selected ${doc.name} (${doc.waitMin}m avg wait)`);
    });
  });
}

function renderSlots() {
  const doc = getSelectedDoctor();
  if (!doc.slots.includes(state.selectedSlot)) {
    state.selectedSlot = doc.slots[0];
  }
  selectedSlotLabel.textContent = state.selectedSlot;

  slotGridEl.innerHTML = doc.slots
    .map((s) => {
      const active = s === state.selectedSlot;
      return `<button type="button" class="slot-btn ${active ? 'active' : ''}" data-slot="${s}">${s}</button>`;
    })
    .join('');

  slotGridEl.querySelectorAll('.slot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedSlot = btn.dataset.slot;
      renderSlots();
      renderPass();
    });
  });
}

function renderPass() {
  const doc = getSelectedDoctor();
  const modeTxt = state.visitMode === 'video' ? 'Video Telehealth' : 'In-Clinic';
  const nextCode = `#A-${state.nextTicketNum}`;
  bookBtnLabel.textContent = `Confirm Slot · Get Ticket ${nextCode}`;

  if (state.bookedTicket) {
    passCard.classList.add('confirmed');
    passKicker.textContent = 'CONFIRMED · WHATSAPP SENT';
    passCode.textContent = `TICKET ${state.bookedTicket.code}`;
    passDetail.textContent = `${state.bookedTicket.docName} · ${state.bookedTicket.slot} · ${state.bookedTicket.mode}`;
    passStatus.textContent = 'Queue synced live — show QR at arrival';
    drawPassQr(passQrCanvas, `${state.bookedTicket.code}-${state.bookedTicket.slot}-${state.bookedTicket.docName}`);
  } else {
    passCard.classList.remove('confirmed');
    passKicker.textContent = 'READY TO CHECK IN';
    passCode.textContent = `TICKET ${nextCode}`;
    passDetail.textContent = `${doc.name} · ${state.selectedSlot} · ${modeTxt}`;
    passStatus.textContent = 'Tap Confirm to lock your live queue spot';
    drawPassQr(passQrCanvas, `${nextCode}-${doc.id}-${state.selectedSlot}`);
  }
}

function renderAll() {
  nowServingCode.textContent = state.nowServing.code;
  nowServingPatient.textContent = state.nowServing.name;
  nowServingRoom.textContent = state.nowServing.roomText;
  renderRooms();
  renderQueue();
  renderDoctors();
  renderSlots();
  renderPass();
}

function callNextPatient() {
  if (state.queue.length === 0) return;
  const next = state.queue.shift();
  const doc = DOCTORS.find((d) => d.id === next.docId) || DOCTORS[0];

  state.nowServing = {
    code: next.code,
    name: next.name,
    roomText: `${doc.room.replace('ROOM', 'Room')} · ${doc.name} · ${next.dept}`,
  };
  state.servedToday += 1;
  state.alertsSent += 1;
  state.avgWaitMin = Math.max(4, state.avgWaitMin - 1);

  // Update room progress smoothly
  DOCTORS.forEach((d) => {
    if (d.id === doc.id) {
      d.progress = 24;
      d.status = 'In Consult';
    } else {
      d.progress = Math.min(96, d.progress + 14);
      if (d.progress > 88) d.status = 'Ready Now';
    }
  });

  // Update ETAs for remaining patients
  state.queue.forEach((q, idx) => {
    q.eta = idx === 0 ? 'Next · 3 min' : `${(idx + 1) * 3} min`;
  });

  nowServingCode.classList.add('pop');
  setTimeout(() => nowServingCode.classList.remove('pop'), 260);
  waitGauge.setWaitMinutes(state.avgWaitMin);
  flowChart.bump(2.4, state.avgWaitMin);
  flowDelta.textContent = '96% On-Time';

  renderAll();
  showToast(`Called ${next.code} (${next.name}) → ${doc.room}`);
}

function bookInstantTicket() {
  const doc = getSelectedDoctor();
  const code = `#A-${state.nextTicketNum}`;
  const modeTxt = state.visitMode === 'video' ? 'Video Telehealth' : 'In-Clinic';
  state.nextTicketNum += 1;
  state.alertsSent += 1;

  state.queue.unshift({
    code,
    name: 'You · Express Pass',
    docId: doc.id,
    dept: `${doc.specialty.split(' · ')[0]} · ${modeTxt}`,
    eta: 'Confirmed · Next',
    status: 'new',
  });

  state.bookedTicket = {
    code,
    docName: doc.name,
    slot: state.selectedSlot,
    mode: modeTxt,
  };

  waitGauge.setWaitMinutes(Math.max(4, doc.waitMin));
  flowChart.bump(2.8, doc.waitMin);
  renderAll();
  showToast(`Ticket ${code} locked · WhatsApp queue alert activated`);
}

// Event Listeners
document.querySelectorAll('.dept-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    state.dept = tab.dataset.dept;
    document.querySelectorAll('.dept-tab').forEach((t) => {
      const on = t.dataset.dept === state.dept;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    renderAll();
  });
});

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.visitMode = btn.dataset.mode;
    document.querySelectorAll('.mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === state.visitMode);
    });
    renderPass();
    showToast(state.visitMode === 'video' ? 'Switched to HD Video Telehealth' : 'Switched to In-Clinic Check-In');
  });
});

callNextBtn.addEventListener('click', callNextPatient);
bookBtn.addEventListener('click', bookInstantTicket);

// Continuous 60 FPS Canvas Animation Loop
function animate(nowMs) {
  waitGauge.draw(nowMs);
  flowChart.draw(nowMs);
  requestAnimationFrame(animate);
}

renderAll();
requestAnimationFrame(animate);

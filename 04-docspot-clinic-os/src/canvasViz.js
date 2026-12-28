/**
 * 60 FPS HiDPI Canvas 2D visualizations for DocSpot Clinic OS:
 * 1. Animated radial wait-time efficiency ring gauge
 * 2. Smooth patient throughput spline telemetry chart
 * 3. Deterministic scannable-style QR pass matrix
 */

export function createWaitGauge(canvas) {
  const ctx = canvas.getContext('2d');
  let targetEfficiency = 0.86; // 86% faster than walk-in
  let currentEfficiency = 0.86;
  let pulseBoost = 0;

  function draw(nowMs) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(100, Math.round(rect.width || 148));
    const h = Math.max(100, Math.round(rect.height || 148));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    currentEfficiency += (targetEfficiency - currentEfficiency) * 0.09;
    pulseBoost *= 0.94;

    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.41;
    const t = nowMs * 0.001;

    // Subtle outer tick ring
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.22)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + t * 0.12;
      const r0 = r + 7;
      const r1 = r + (i % 3 === 0 ? 11 : 9);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Track ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 9;
    ctx.stroke();

    // Active progress arc with live gentle breathing
    const startA = -Math.PI / 2;
    const liveSpan = Math.PI * 2 * (currentEfficiency + Math.sin(t * 2.2) * 0.012);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#22d3ee');
    grad.addColorStop(1, '#34d399');

    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, startA + liveSpan);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 9 + pulseBoost * 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Orbiting telemetry beacon at arc tip
    const tipA = startA + liveSpan;
    const tx = cx + Math.cos(tipA) * r;
    const ty = cy + Math.sin(tipA) * r;
    ctx.beginPath();
    ctx.arc(tx, ty, 5 + pulseBoost * 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.restore();
  }

  return {
    setWaitMinutes(mins) {
      // Lower wait time = higher efficiency ring
      targetEfficiency = Math.max(0.55, Math.min(0.95, 1 - mins / 35));
      pulseBoost = 1;
    },
    draw,
  };
}

export function createFlowChart(canvas) {
  const ctx = canvas.getContext('2d');
  const basePoints = [14, 21, 19, 28, 34, 31, 38, 42];
  const waitPoints = [11, 9, 10, 8, 7, 7, 6, 6];
  const labels = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', 'Now'];
  let targetLastFlow = 42;
  let targetLastWait = 6;

  function draw(nowMs) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(220, Math.round(rect.width || 360));
    const h = Math.max(120, Math.round(rect.height || 140));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    basePoints[basePoints.length - 1] += (targetLastFlow - basePoints[basePoints.length - 1]) * 0.08;
    waitPoints[waitPoints.length - 1] += (targetLastWait - waitPoints[waitPoints.length - 1]) * 0.08;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const padL = 8;
    const padR = 14;
    const padT = 14;
    const padB = 22;
    const cw = w - padL - padR;
    const ch = h - padT - padB;
    const t = nowMs * 0.001;

    // Horizontal guide lines
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.1)';
    ctx.lineWidth = 1;
    for (let g = 0; g <= 3; g++) {
      const y = padT + (ch / 3) * g;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    }

    const toXY = (arr, maxVal) =>
      arr.map((val, i) => {
        const wobble = i === arr.length - 1 ? Math.sin(t * 2.4) * 1.4 : Math.sin(t * 1.4 + i * 0.8) * 0.7;
        const x = padL + (i / (arr.length - 1)) * cw;
        const y = padT + ch - Math.min(1, Math.max(0.08, (val + wobble) / maxVal)) * ch;
        return { x, y };
      });

    const pts = toXY(basePoints, 52);
    const wPts = toXY(waitPoints, 26);

    const traceSmooth = (points) => {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 0; i < points.length - 1; i++) {
        const mx = (points[i].x + points[i + 1].x) * 0.5;
        const my = (points[i].y + points[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
      }
      ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
    };

    // Soft area fill first (no side border strokes)
    traceSmooth(pts);
    ctx.lineTo(pts[pts.length - 1].x, padT + ch);
    ctx.lineTo(pts[0].x, padT + ch);
    ctx.closePath();
    const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + ch);
    areaGrad.addColorStop(0, 'rgba(8, 145, 178, 0.22)');
    areaGrad.addColorStop(1, 'rgba(8, 145, 178, 0.01)');
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Primary throughput curve
    traceSmooth(pts);
    ctx.strokeStyle = '#0891b2';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Wait-time baseline dashed curve
    traceSmooth(wPts);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Glowing live endpoint dot
    const last = pts[pts.length - 1];
    const pulseR = 6 + Math.sin(t * 4) * 2.2;
    ctx.beginPath();
    ctx.arc(last.x, last.y, pulseR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8, 145, 178, 0.24)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#0e7490';
    ctx.fill();

    // X-axis time labels
    ctx.fillStyle = '#64748b';
    ctx.font = '600 10px "Figtree", "Liberation Sans", sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < labels.length; i += 2) {
      const x = padL + (i / (labels.length - 1)) * cw;
      ctx.fillText(labels[i], Math.min(w - 18, Math.max(18, x)), h - 5);
    }

    ctx.restore();
  }

  return {
    bump(flowDelta, newWaitMin) {
      targetLastFlow = Math.min(50, targetLastFlow + flowDelta);
      targetLastWait = Math.max(3, newWaitMin);
    },
    draw,
  };
}

export function drawPassQr(canvas, seedText) {
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const cells = 15;
  const cell = Math.floor(size / cells);
  const pad = Math.floor((size - cells * cell) / 2);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const drawFinder = (gx, gy) => {
    ctx.fillStyle = '#0c3547';
    ctx.fillRect(pad + gx * cell, pad + gy * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(pad + (gx + 1) * cell, pad + (gy + 1) * cell, 3 * cell, 3 * cell);
    ctx.fillStyle = '#0e7490';
    ctx.fillRect(pad + (gx + 2) * cell, pad + (gy + 2) * cell, cell, cell);
  };

  drawFinder(0, 0);
  drawFinder(cells - 5, 0);
  drawFinder(0, cells - 5);

  ctx.fillStyle = '#0c3547';
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const inFinder =
        (x < 6 && y < 6) ||
        (x >= cells - 6 && y < 6) ||
        (x < 6 && y >= cells - 6);
      if (inFinder) continue;
      hash ^= (x * 31 + y * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      if ((hash >>> 29) & 1) {
        ctx.fillRect(pad + x * cell, pad + y * cell, cell - 0.5, cell - 0.5);
      }
    }
  }
}

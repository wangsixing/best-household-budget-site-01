// Canvas charts for HomeLedger, drawn with the browser's own canvas API —
// no chart library, no network. Both helpers scale for sharp screens and
// draw a friendly "no data yet" message when a list is empty.

function setupCanvas(canvas, cssWidth, cssHeight) {
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssWidth * scale);
  canvas.height = Math.round(cssHeight * scale);
  canvas.style.width = cssWidth + 'px';
  canvas.style.height = cssHeight + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  return ctx;
}

function emptyMessage(ctx, width, height, text) {
  ctx.fillStyle = '#6b6b5e';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, width / 2, height / 2);
}

// A donut of spending by category. slices: [{label, value, color}].
export function drawDonut(canvas, slices) {
  const width = canvas.clientWidth || 320;
  const height = 300;
  const ctx = setupCanvas(canvas, width, height);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) {
    emptyMessage(ctx, width, height, 'No spending recorded yet.');
    return;
  }
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 14;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1d2b25';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + total.toLocaleString('en-US', { maximumFractionDigits: 0 }), cx, cy - 4);
  ctx.fillStyle = '#6b6b5e';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('spent, before savings', cx, cy + 18);
}

// Grouped bars: income beside spending for each month.
// rows: [{label, income, spent}].
export function drawMonthBars(canvas, rows) {
  const width = canvas.clientWidth || 640;
  const height = 300;
  const ctx = setupCanvas(canvas, width, height);
  if (rows.length === 0) {
    emptyMessage(ctx, width, height, 'No months to compare yet.');
    return;
  }
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent))) * 1.1;
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 14;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const groupW = plotW / rows.length;
  const barW = Math.min(26, groupW / 3);

  ctx.strokeStyle = '#e3ddd0';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#6b6b5e';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const value = (max / 4) * i;
    const y = padTop + plotH - (value / max) * plotH;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(value / 1000) + 'k', padLeft - 8, y + 4);
  }

  ctx.textAlign = 'center';
  rows.forEach((row, i) => {
    const x = padLeft + i * groupW + groupW / 2;
    const incomeH = (row.income / max) * plotH;
    const spentH = (row.spent / max) * plotH;
    ctx.fillStyle = '#1d4d3b';
    ctx.fillRect(x - barW - 3, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#c2703d';
    ctx.fillRect(x + 3, padTop + plotH - spentH, barW, spentH);
    ctx.fillStyle = '#4a4a3e';
    ctx.fillText(row.label || row.month, x, height - 10);
  });
}

// A horizontal bar list used on the reports page: one row per category
// with a bar scaled to the biggest spender.
export function drawCategoryBars(canvas, rows) {
  const width = canvas.clientWidth || 640;
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const ctx = setupCanvas(canvas, width, height);
  const max = Math.max(...rows.map((r) => r.value), 1);
  ctx.font = '13px system-ui, sans-serif';
  rows.forEach((row, i) => {
    const y = 8 + i * rowH;
    ctx.fillStyle = '#1d2b25';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, 0, y + 15);
    const barX = 150;
    const barW = (width - barX - 90) * (row.value / max);
    ctx.fillStyle = row.color;
    ctx.fillRect(barX, y + 4, Math.max(barW, 2), 14);
    ctx.fillStyle = '#4a4a3e';
    ctx.textAlign = 'right';
    ctx.fillText('$' + row.value.toLocaleString('en-US', { maximumFractionDigits: 0 }), width, y + 15);
  });
}

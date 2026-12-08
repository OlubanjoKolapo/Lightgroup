// Tiny canvas line-chart helper (crisp on high-DPI screens).
export function sizeCanvas(c) {
  const r = c.getBoundingClientRect();
  const pr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(r.width * pr)), h = Math.max(1, Math.round(r.height * pr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return { w, h, pr };
}

export function drawSpark(c, data, o = {}) {
  const { w, h, pr } = sizeCanvas(c);
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  if (!data.length) return;
  const color = o.color || "#3a7ee4";
  let min = o.min ?? Math.min(...data), max = o.max ?? Math.max(...data);
  if (max - min < 1e-6) { max += 1; min -= 1; }
  const pad = 4 * pr;
  const X = (i) => (i / (data.length - 1)) * (w - pad * 2) + pad;
  const Y = (v) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);

  if (o.threshold != null) {
    ctx.strokeStyle = o.thresholdColor || "rgba(229,72,77,.5)";
    ctx.setLineDash([3 * pr, 4 * pr]);
    ctx.lineWidth = 1 * pr;
    ctx.beginPath(); ctx.moveTo(0, Y(o.threshold)); ctx.lineTo(w, Y(o.threshold)); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (o.grid) {
    ctx.strokeStyle = "rgba(10,11,13,.06)"; ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) { const y = (h / 4) * k; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }
  ctx.beginPath();
  data.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))));
  if (o.fill !== false) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, o.fillColor || "rgba(58,126,228,.16)");
    g.addColorStop(1, "rgba(58,126,228,0)");
    ctx.save();
    ctx.lineTo(X(data.length - 1), h); ctx.lineTo(X(0), h); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();
    ctx.beginPath();
    data.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))));
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = (o.width || 1.6) * pr;
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.stroke();
  // live head
  const lx = X(data.length - 1), ly = Y(data[data.length - 1]);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(lx - pr, ly, 2.6 * pr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color.startsWith("#") ? color + "33" : "rgba(58,126,228,.2)";
  ctx.beginPath(); ctx.arc(lx - pr, ly, 6 * pr, 0, Math.PI * 2); ctx.fill();
}

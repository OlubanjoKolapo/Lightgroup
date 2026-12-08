// Builds the quiet background textures as small static SVGs in public/bg/:
//   contours.svg  topographic contour lines (a "site survey" sheet), seeded so it never changes
//   halftone.svg  a true halftone: staggered dots whose size falls off from one corner
// Run: npm run bg
import { mkdirSync, writeFileSync } from "node:fs";
import { contours } from "d3-contour";

const out = new URL("../public/bg/", import.meta.url);
mkdirSync(out, { recursive: true });

/* ---------------------------------------------------------------- seeded value noise */
function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const rand = rng(7);
const P = 64, lattice = Float32Array.from({ length: P * P }, rand);
const fade = (t) => t * t * (3 - 2 * t);
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const g = (i, j) => lattice[(((yi + j) % P) + P) % P * P + ((((xi + i) % P) + P) % P)];
  const u = fade(xf), v = fade(yf);
  return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
}
const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.1, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3) * 0.13;

/* ---------------------------------------------------------------- contours */
{
  const W = 1600, H = 1000, n = 320, m = 200, sx = W / n, sy = H / m;
  const values = new Float64Array(n * m);
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      const x = i / n, y = j / m;
      // two gentle hills (top right, lower left) over rolling noise
      const hill = 1.25 * Math.exp(-(((x - 0.74) / 0.2) ** 2 + ((y - 0.34) / 0.26) ** 2))
        + 0.8 * Math.exp(-(((x - 0.12) / 0.24) ** 2 + ((y - 0.86) / 0.2) ** 2));
      values[j * n + i] = hill + fbm(x * 3.2 + 3, y * 2.1 + 7) * 0.9;
    }
  }
  let lo = Infinity, hi = -Infinity;
  for (const v of values) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const LEVELS = 26, step = (hi - lo) / LEVELS;
  const thresholds = Array.from({ length: LEVELS - 1 }, (_, k) => lo + step * (k + 1));
  const polys = contours().size([n, m]).thresholds(thresholds)(Array.from(values));

  const onEdge = ([x, y]) => x <= 0.01 || y <= 0.01 || x >= n - 0.01 || y >= m - 0.01;
  const chaikin = (pts, closed) => {
    const r = closed ? [] : [pts[0]];
    const L = pts.length;
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % L];
      r.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    if (!closed) r.push(pts[L - 1]);
    return r;
  };
  const toPath = (pts, closed) => {
    for (let k = 0; k < 2; k++) pts = chaikin(pts, closed);
    // drop near-duplicate points to keep the file small
    // integer pixels and relative moves keep the file small
    const px = pts.map(([x, y]) => [Math.round(x * sx), Math.round(y * sy)]);
    const keep = [px[0]];
    for (const p of px) { const q = keep[keep.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 4) keep.push(p); }
    let d = `M${keep[0][0]} ${keep[0][1]}l`;
    for (let i = 1; i < keep.length; i++) d += `${keep[i][0] - keep[i - 1][0]} ${keep[i][1] - keep[i - 1][1]} `.replace(/ -/g, "-");
    return d.trim() + (closed ? "z" : "");
  };

  const groups = { minor: [], major: [] };
  polys.forEach((mp, li) => {
    const bucket = (li + 1) % 5 === 0 ? groups.major : groups.minor;
    for (const poly of mp.coordinates) for (const ring of poly) {
      // break rings where they run along the frame, so no straight border lines appear
      const anyEdge = ring.some(onEdge);
      if (!anyEdge) { if (ring.length > 12) bucket.push(toPath(ring.slice(0, -1), true)); continue; }
      let run = [];
      const flush = () => { if (run.length > 6) bucket.push(toPath(run, false)); run = []; };
      for (const p of ring) { if (onEdge(p)) flush(); else run.push(p); }
      flush();
    }
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linejoin="round">`
    + `<path stroke="#0a0b0d" stroke-opacity=".085" stroke-width="1" vector-effect="non-scaling-stroke" d="${groups.minor.join("")}"/>`
    + `<path stroke="#3a7ee4" stroke-opacity=".28" stroke-width="1" vector-effect="non-scaling-stroke" d="${groups.major.join("")}"/>`
    + `</svg>`;
  writeFileSync(new URL("contours.svg", out), svg);
  console.log("contours.svg", (svg.length / 1024).toFixed(1) + " KB", groups.minor.length + groups.major.length, "paths");
}

/* ---------------------------------------------------------------- halftone */
{
  const W = 1440, H = 560, s = 13;
  const buckets = new Map(); // dot diameter (0.5 px steps) -> path of zero-length round strokes
  for (let row = 0, y = s / 2; y < H; row++, y += s * 0.866) {
    for (let x = (row % 2 ? s : s / 2); x < W; x += s) {
      // density falls off from the bottom-right corner, softened with a little noise
      const t = Math.hypot((W - x) / W, (H - y) / (H * 1.5));
      const v = Math.max(0, 1 - t / 0.85) ** 1.7 * (0.85 + 0.3 * noise(x / 90, y / 90));
      const r = v * s * 0.42;
      if (r < 0.35) continue;
      const dia = Math.round(r * 4) / 2;
      if (!buckets.has(dia)) buckets.set(dia, []);
      buckets.get(dia).push(`M${Math.round(x)} ${Math.round(y)}h0`);
    }
  }
  const paths = [...buckets].map(([dia, ds]) => `<path stroke-width="${dia}" d="${ds.join("")}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke="#0a0b0d" stroke-linecap="round">${paths}</svg>`;
  writeFileSync(new URL("halftone.svg", out), svg);
  console.log("halftone.svg", (svg.length / 1024).toFixed(1) + " KB");
}

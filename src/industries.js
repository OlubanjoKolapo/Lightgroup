// Oil & gas use cases: one line drawing + one live (illustrative) reading per tab.
import { t, onLang } from "./i18n.js";
import { drawSpark } from "./spark.js";

const ART = [
  // 0 · Wellhead (christmas tree) with pressure transmitter
  `<line x1="60" y1="330" x2="460" y2="330" class="s2"/>
   <rect x="215" y="290" width="90" height="40" rx="4" class="f"/>
   <rect x="232" y="246" width="56" height="44" rx="4" class="f"/>
   <rect x="222" y="232" width="76" height="14" rx="3" class="f"/>
   <rect x="238" y="170" width="44" height="62" rx="4" class="f"/>
   <rect x="222" y="160" width="76" height="12" rx="3" class="f"/>
   <circle cx="260" cy="201" r="12" class="f"/><line x1="248" y1="201" x2="272" y2="201" class="s"/>
   <rect x="282" y="190" width="74" height="22" rx="4" class="f"/><circle cx="372" cy="201" r="16" class="f"/><line x1="372" y1="185" x2="372" y2="217" class="s"/>
   <rect x="164" y="190" width="74" height="22" rx="4" class="f"/><circle cx="148" cy="201" r="16" class="f"/><line x1="132" y1="201" x2="164" y2="201" class="s"/>
   <rect x="246" y="118" width="28" height="42" rx="4" class="f"/>
   <line x1="260" y1="118" x2="260" y2="96" class="s"/>
   <circle cx="260" cy="72" r="26" class="f"/><circle cx="260" cy="72" r="2.5" class="b"/>
   <line x1="260" y1="72" x2="276" y2="60" class="bs" data-needle/>
   <rect x="300" y="96" width="38" height="28" rx="6" style="fill:var(--ink)"/>
   <line x1="330" y1="96" x2="330" y2="70" class="s"/><circle cx="330" cy="68" r="3" class="b"/>
   <circle cx="330" cy="68" r="10" class="ring"/><circle cx="330" cy="68" r="10" class="ring"/>
   <path d="M286 110 L300 110" class="s"/>
   <text x="356" y="114" class="t">PT · LoRa</text>`,
  // 1 · Pipeline with sensors along the line
  `<path d="M30 300 Q 140 280 260 296 T 490 288" class="s2"/>
   <path d="M30 230 L490 230" class="s" style="stroke-width:16;stroke:#e3e7ee"/>
   <path d="M30 230 L490 230" class="s" style="stroke-width:1.2;stroke:#fff"/>
   <path d="M30 230 L490 230" class="flowdash"/>
   <g class="s"><line x1="90" y1="238" x2="90" y2="292"/><line x1="210" y1="238" x2="210" y2="296"/><line x1="330" y1="238" x2="330" y2="294"/><line x1="450" y1="238" x2="450" y2="290"/></g>
   ${[90, 210, 330, 450].map((x, i) => `
     <rect x="${x - 12}" y="196" width="24" height="22" rx="5" style="fill:var(--ink)"/>
     <line x1="${x + 6}" y1="196" x2="${x + 6}" y2="170" class="s"/><circle cx="${x + 6}" cy="168" r="3" class="b"/>
     <circle cx="${x + 6}" cy="168" r="9" class="ring" style="animation-delay:${i * 0.5}s"/>
     <text x="${x}" y="324" class="t" text-anchor="middle">KP ${6 + i * 6}</text>`).join("")}
   <path d="M96 168 Q 153 120 216 168 M216 168 Q 273 120 336 168 M336 168 Q 393 120 456 168" class="bs" style="stroke-dasharray:3 5;opacity:.6"/>`,
  // 2 · Tank with radar level sensor
  `<ellipse cx="260" cy="110" rx="120" ry="26" class="f"/>
   <path d="M140 110 L140 300 A120 26 0 0 0 380 300 L380 110" class="f"/>
   <clipPath id="tankclip"><path d="M141 110 L141 300 A119 25 0 0 0 379 300 L379 110 Z"/></clipPath>
   <g clip-path="url(#tankclip)"><rect x="140" y="170" width="240" height="160" class="liquid" data-liquid/></g>
   <ellipse cx="260" cy="110" rx="120" ry="26" class="f" style="fill:none"/>
   <rect x="244" y="64" width="32" height="30" rx="5" style="fill:var(--ink)"/>
   <line x1="270" y1="64" x2="270" y2="38" class="s"/><circle cx="270" cy="36" r="3" class="b"/>
   <circle cx="270" cy="36" r="10" class="ring"/>
   <path d="M252 112 L236 168 M260 112 L260 168 M268 112 L284 168" class="bs" style="stroke-dasharray:2 5"/>
   <line x1="90" y1="326" x2="430" y2="326" class="s2"/>
   <g class="t"><text x="398" y="176">100%</text><text x="398" y="312">0%</text></g>`,
  // 3 · Gas detection around a compressor
  `<line x1="40" y1="320" x2="480" y2="320" class="s2"/>
   <rect x="120" y="210" width="150" height="110" rx="10" class="f"/>
   <rect x="140" y="232" width="110" height="10" rx="3" class="s"/><rect x="140" y="252" width="110" height="10" rx="3" class="s"/><rect x="140" y="272" width="110" height="10" rx="3" class="s"/>
   <path d="M270 240 L340 240 L340 170 L440 170" class="s" style="stroke-width:10;stroke:#e3e7ee"/>
   <path d="M270 240 L340 240 L340 170 L440 170" class="s"/>
   <path d="M60 280 L120 280" class="s" style="stroke-width:10;stroke:#e3e7ee"/><path d="M60 280 L120 280" class="s"/>
   <rect x="368" y="240" width="30" height="40" rx="6" style="fill:var(--ink)"/>
   <line x1="383" y1="280" x2="383" y2="320" class="s"/>
   <circle cx="383" cy="250" r="4" class="b"/>
   <circle cx="383" cy="250" r="18" class="ring"/><circle cx="383" cy="250" r="18" class="ring"/>
   ${Array.from({ length: 26 }, (_, i) => `<circle cx="${300 + Math.cos(i * 2.4) * (20 + i * 2.4)}" cy="${214 + Math.sin(i * 2.4) * (12 + i * 1.6)}" r="${1.4 + (i % 3) * 0.5}" class="b" style="opacity:${0.15 + (i % 5) * 0.08}"/>`).join("")}
   <text x="404" y="264" class="t">CH₄ · H₂S</text>`,
  // 4 · Pump skid with vibration sensor
  `<line x1="40" y1="320" x2="480" y2="320" class="s2"/>
   <rect x="80" y="290" width="360" height="22" rx="4" class="f"/>
   <rect x="100" y="200" width="150" height="90" rx="12" class="f"/>
   <g class="s"><line x1="120" y1="215" x2="120" y2="275"/><line x1="140" y1="215" x2="140" y2="275"/><line x1="160" y1="215" x2="160" y2="275"/><line x1="180" y1="215" x2="180" y2="275"/></g>
   <rect x="250" y="236" width="40" height="18" class="f"/>
   <circle cx="340" cy="244" r="46" class="f"/><circle cx="340" cy="244" r="16" class="s"/>
   <path d="M340 198 L340 150 L460 150" class="s" style="stroke-width:10;stroke:#e3e7ee"/><path d="M340 198 L340 150 L460 150" class="s"/>
   <rect x="212" y="180" width="28" height="22" rx="5" style="fill:var(--ink)"/>
   <circle cx="226" cy="191" r="3" class="b"/>
   <path data-wave d="" class="bs"/>
   <text x="60" y="94" class="t">mm/s</text>`,
];

const READ = [
  { key: "ind.r1", unit: "bar", base: 182.4, amp: 1.1, dec: 1 },
  { key: "ind.r2", unit: "bar", base: 86.2, amp: 0.6, dec: 1 },
  { key: "ind.r3", unit: "%", base: 73.1, amp: 0.15, dec: 1, drift: -0.04 },
  { key: "ind.r4", unit: "ppm", base: 4, amp: 1.2, dec: 0 },
  { key: "ind.r5", unit: "mm/s", base: 2.31, amp: 0.14, dec: 2 },
];

export function createIndustries(root) {
  const items = [...root.querySelectorAll(".ind__item")];
  const art = root.querySelector("#ucart");
  const panel = root.querySelector("#ucpanel");
  const lbl = root.querySelector("#ucLabel"), val = root.querySelector("#ucVal"), unit = root.querySelector("#ucUnit");
  const chart = root.querySelector("#ucChart");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let idx = 0, hist = [], cur = READ[0].base, auto = !reduced, cycleStart = performance.now(), visible = false, raf = 0;
  const CYCLE = 7000;

  function show(i, focus = false) {
    idx = i;
    items.forEach((b, k) => {
      b.setAttribute("aria-selected", String(k === i));
      b.tabIndex = k === i ? 0 : -1;
      b.querySelector(".ind__bar").style.width = "0";
    });
    if (focus) items[i].focus();
    panel.setAttribute("aria-labelledby", items[i].id);
    art.innerHTML = ART[i];
    // draw-in the line art
    if (!reduced) art.querySelectorAll(".s, .f, .s2").forEach((p, k) => {
      if (!p.getTotalLength) return;
      let len = 0; try { len = p.getTotalLength(); } catch { return; }
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 900, delay: k * 25, easing: "cubic-bezier(.2,.7,.1,1)", fill: "forwards" })
        .finished.then(() => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; }).catch(() => {});
    });
    const r = READ[i];
    cur = r.base;
    hist = Array.from({ length: 48 }, (_, k) => r.base + Math.sin(k * 0.5) * r.amp * 0.5 + (Math.random() - 0.5) * r.amp);
    lbl.textContent = t(r.key);
    unit.textContent = r.unit;
    val.textContent = cur.toFixed(r.dec);
    drawSpark(chart, hist, {});
    cycleStart = performance.now();
  }

  items.forEach((b, k) => {
    b.addEventListener("click", () => { auto = false; show(k); });
    b.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); auto = false; show((idx + d + items.length) % items.length, true); }
    });
  });
  root.querySelector(".ind").addEventListener("pointerenter", () => {}, { passive: true });

  let lastTick = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const r = READ[idx];
    if (now - lastTick > 900) {
      lastTick = now;
      cur = cur + (r.base - cur) * 0.3 + (Math.random() - 0.5) * r.amp + (r.drift || 0);
      if (r.drift) r.base += r.drift;
      hist.push(cur); hist.shift();
      val.textContent = Math.max(0, cur).toFixed(r.dec);
      drawSpark(chart, hist, {});
      const liquid = art.querySelector("[data-liquid]");
      if (liquid) liquid.setAttribute("y", (300 - (cur / 100) * 190).toFixed(1));
    }
    const needle = art.querySelector("[data-needle]");
    if (needle) {
      const a = -0.9 + (cur - 170) / 30 + Math.sin(now / 300) * 0.02;
      needle.setAttribute("x2", (260 + Math.cos(a) * 20).toFixed(1));
      needle.setAttribute("y2", (72 + Math.sin(a) * 20).toFixed(1));
    }
    const wave = art.querySelector("[data-wave]");
    if (wave) {
      let d = "";
      for (let x = 60; x <= 460; x += 4) {
        const y = 120 + Math.sin(x * 0.11 + now / 120) * 14 * (0.6 + 0.4 * Math.sin(x * 0.013 + now / 900)) + Math.sin(x * 0.37 + now / 60) * 3;
        d += (x === 60 ? "M" : "L") + x + " " + y.toFixed(1);
      }
      wave.setAttribute("d", d);
    }
    if (auto) {
      const p = Math.min(1, (now - cycleStart) / CYCLE);
      items[idx].querySelector(".ind__bar").style.width = (p * 100).toFixed(2) + "%";
      if (p >= 1) show((idx + 1) % items.length);
    }
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) { cycleStart = performance.now(); raf = requestAnimationFrame(loop); }
  }, { threshold: 0.2 });
  io.observe(root);

  onLang(() => { lbl.textContent = t(READ[idx].key); });
  show(0);
}

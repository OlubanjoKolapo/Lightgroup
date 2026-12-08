// Interactive control-room simulation. All values are invented for demonstration.
import { t, onLang } from "./i18n.js";
import { drawSpark } from "./spark.js";

const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.appendChild(e);
  return e;
};
const rnd = (a) => (Math.random() - 0.5) * 2 * a;
const clock = () => new Date().toLocaleTimeString("en-GB", { hour12: false });

const PL3 = "M352 262 C 440 262, 470 206, 560 204 S 690 262, 742 262";
const KP_TOTAL = 26;

const ASSETS = [
  { id: "WH-01", type: "well", x: 120, y: 92, p: 184, temp: 71, bat: 92, snr: 9.5, gw: 0 },
  { id: "WH-02", type: "well", x: 82, y: 232, p: 179, temp: 69, bat: 88, snr: 8.1, gw: 0 },
  { id: "WH-03", type: "well", x: 124, y: 392, p: 186, temp: 73, bat: 76, snr: 7.2, gw: 0 },
  { id: "WH-04", type: "well", x: 256, y: 60, p: 181, temp: 70, bat: 95, snr: 10.4, gw: 0 },
  { id: "WH-05", type: "well", x: 252, y: 448, p: 177, temp: 68, bat: 64, snr: 6.6, gw: 0 },
  { id: "MF-1", type: "man", x: 330, y: 262, p: 96, flow: 412, temp: 58, bat: 100, snr: 11.2, gw: 0 },
  { id: "PL3-A", type: "line", kp: 6, p: 91, flow: 412, temp: 52, bat: 83, snr: 8.8, gw: 0 },
  { id: "PL3-B", type: "line", kp: 13, p: 86, flow: 411, temp: 49, bat: 79, snr: 6.9, gw: 1 },
  { id: "PL3-C", type: "line", kp: 20, p: 81, flow: 410, temp: 47, bat: 90, snr: 9.1, gw: 1 },
  { id: "TK-11", type: "tank", x: 800, y: 168, lvl: 64, temp: 38, bat: 97, snr: 10.1, gw: 1 },
  { id: "TK-12", type: "tank", x: 836, y: 268, lvl: 73, temp: 39, bat: 91, snr: 9.6, gw: 1 },
  { id: "TK-13", type: "tank", x: 800, y: 368, lvl: 41, temp: 37, bat: 85, snr: 8.7, gw: 1 },
  { id: "GW-1", type: "gw", x: 300, y: 150, devices: 8 },
  { id: "GW-2", type: "gw", x: 640, y: 380, devices: 6 },
];

export function createConsole(root) {
  const svg = root.querySelector("#fieldMap");
  const side = root.querySelector("#cAsset");
  const log = root.querySelector("#cLog");
  const statusEl = root.querySelector("#cStatus");
  const toast = root.querySelector("#cToast");
  const btnT = root.querySelector("#cTrigger");
  const btnR = root.querySelector("#cReset");
  const mapWrap = root.querySelector(".console__map");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- draw static map ---------- */
  const gZones = el("g", {}, svg);
  el("rect", { x: 40, y: 30, width: 250, height: 460, rx: 22, class: "fm-zone" }, gZones);
  const zA = el("text", { x: 56, y: 22, class: "fm-zone-t" }, gZones);
  el("rect", { x: 760, y: 120, width: 120, height: 296, rx: 22, class: "fm-zone" }, gZones);
  const zB = el("text", { x: 772, y: 112, class: "fm-zone-t" }, gZones);

  const gPipes = el("g", {}, svg);
  const gFlow = el("g", {}, svg);
  const flowlines = ASSETS.filter((a) => a.type === "well").map((w) => {
    const mx = (w.x + 330) / 2;
    return `M${w.x} ${w.y} C ${mx} ${w.y}, ${mx} 262, 322 262`;
  });
  flowlines.forEach((d) => {
    el("path", { d, class: "fm-pipe", style: "stroke-width:4" }, gPipes);
    el("path", { d, class: "fm-pipe-in", style: "stroke-width:1.2" }, gPipes);
    el("path", { d, class: "fm-flow" }, gFlow);
  });
  const tankLines = ["M742 262 C 770 262, 770 168, 800 168", "M742 262 L 836 268", "M742 262 C 770 262, 770 368, 800 368"];
  tankLines.forEach((d) => {
    el("path", { d, class: "fm-pipe", style: "stroke-width:4" }, gPipes);
    el("path", { d, class: "fm-flow" }, gFlow);
  });
  el("path", { d: PL3, class: "fm-pipe" }, gPipes);
  el("path", { d: PL3, class: "fm-pipe-in" }, gPipes);
  const trunkFlow = el("path", { d: PL3, class: "fm-flow" }, gFlow);
  const pl = el("path", { d: PL3, fill: "none", stroke: "none" }, svg);
  const L = pl.getTotalLength();
  const atKp = (kp) => pl.getPointAtLength((kp / KP_TOTAL) * L);

  // KP ticks
  const gKp = el("g", {}, svg);
  for (let kp = 0; kp <= 25; kp += 5) {
    const p = atKp(kp), q = atKp(kp + 0.2);
    const ang = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    el("line", { x1: p.x + dx * 7, y1: p.y + dy * 7, x2: p.x + dx * 13, y2: p.y + dy * 13, class: "fm-kp-tick" }, gKp);
    const tx = el("text", { x: p.x + dx * 26, y: p.y + dy * 26 + 3, class: "fm-kp", "text-anchor": "middle" }, gKp);
    tx.dataset.kp = kp;
  }
  // leak segment KP 12–14
  let segD = "";
  for (let s = 0; s <= 20; s++) { const p = atKp(12 + (2 * s) / 20); segD += (s ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1); }
  const leakSeg = el("path", { d: segD, class: "fm-leak" }, svg);

  // valve MV-2 just downstream of manifold
  const valve = el("g", { transform: "translate(352 262)" }, svg);
  el("path", { d: "M-9 -8 L9 8 L9 -8 L-9 8 Z", class: "fm-valve" }, valve);
  const valveLbl = el("text", { x: 0, y: -16, class: "fm-kp", "text-anchor": "middle" }, valve);
  valveLbl.textContent = "MV-2";

  // LoRa links layer
  const gLinks = el("g", {}, svg);

  // place line sensors on the trunk
  ASSETS.filter((a) => a.type === "line").forEach((a) => { const p = atKp(a.kp); a.x = p.x; a.y = p.y; });
  const gws = ASSETS.filter((a) => a.type === "gw");

  // nodes
  const gNodes = el("g", {}, svg);
  const packets = el("g", {}, svg);
  ASSETS.forEach((a) => {
    a.hist = [];
    a.seen = Math.floor(Math.random() * 6);
    a.status = "ok";
    const g = el("g", { class: "fm-node" + (a.type === "gw" ? " fm-gw" : ""), transform: `translate(${a.x} ${a.y})`, tabindex: 0, role: "button" }, gNodes);
    a.g = g;
    if (a.type === "gw") {
      el("circle", { r: 24, class: "hit" }, g);
      el("circle", { r: 16, class: "sel" }, g);
      el("path", { d: "M-8 12 L0 -12 L8 12 M-5 4 L5 4 M-3 -3 L3 -3", class: "mast" }, g);
      el("circle", { cx: 0, cy: -14, r: 3, fill: "var(--blue)" }, g);
      el("circle", { cx: 0, cy: -14, r: 8, class: "pulse" }, g);
      el("text", { x: 14, y: 4, class: "lbl" }, g).textContent = a.id;
    } else if (a.type === "tank") {
      el("circle", { r: 30, class: "hit" }, g);
      el("circle", { r: 29, class: "sel" }, g);
      el("circle", { r: 14, class: "pulse" }, g);
      const cp = el("clipPath", { id: "clip-" + a.id }, g);
      el("circle", { r: 21 }, cp);
      el("circle", { r: 21, class: "core" }, g);
      a.liquid = el("rect", { x: -21, y: -21, width: 42, height: 42, fill: "var(--blue-soft)", stroke: "none", "clip-path": `url(#clip-${a.id})` }, g);
      el("circle", { r: 21, fill: "none", stroke: "var(--ink)", "stroke-width": 1.6 }, g);
      el("circle", { r: 3.5, class: "pip", cx: 0, cy: 0 }, g);
      el("text", { x: 0, y: 40, class: "lbl", "text-anchor": "middle" }, g).textContent = a.id;
    } else {
      el("circle", { r: 22, class: "hit" }, g);
      el("circle", { r: 10, class: "pulse" }, g);
      el("circle", { r: a.type === "man" ? 21 : 17, class: "sel" }, g);
      if (a.type === "man") el("rect", { x: -13, y: -13, width: 26, height: 26, rx: 7, class: "core" }, g);
      else el("circle", { r: 10, class: "core" }, g);
      el("circle", { r: 3.5, class: "pip" }, g);
      const lx = a.type === "line" ? 0 : a.type === "man" ? -18 : 16, ly = a.type === "line" ? -20 : a.type === "man" ? -18 : -14;
      el("text", { x: lx, y: ly, class: "lbl", "text-anchor": a.type === "line" ? "middle" : a.type === "man" ? "end" : "start" }, g).textContent = a.id;
    }
    g.addEventListener("click", () => select(a));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(a); } });
  });

  /* ---------- state ---------- */
  let selected = ASSETS.find((a) => a.id === "PL3-B");
  let incident = null;   // { t0 }
  let simT = 0;
  const events = [];

  const primary = (a) => {
    if (a.type === "tank") return { v: a.lvl, unit: "%", label: "demo.level", dec: 1 };
    if (a.type === "gw") return { v: a.devices, unit: "", label: "", dec: 0 };
    return { v: a.p, unit: "bar", label: "demo.pressure", dec: 1 };
  };
  ASSETS.forEach((a) => { for (let k = 0; k < 60; k++) a.hist.push(primary(a).v + rnd(a.type === "tank" ? 0.2 : 0.6)); });

  function addEvent(key, level = "ok") {
    events.unshift({ key, level, time: clock() });
    if (events.length > 12) events.pop();
    renderLog();
  }
  function renderLog() {
    log.innerHTML = events.map((e) => `<li class="${e.level}"><time>${e.time}</time><i></i><span>${t(e.key)}</span></li>`).join("");
  }

  function setStatus(a, s) {
    a.status = s;
    a.g.classList.toggle("is-warn", s === "warn");
    a.g.classList.toggle("is-alarm", s === "alarm");
  }

  function typeLabel(a) {
    return t({ well: "demo.type.well", man: "demo.type.man", line: "demo.type.line", tank: "demo.type.tank", gw: "demo.type.gw" }[a.type]);
  }

  let sparkCanvas = null;
  function renderPanel(full = true) {
    const a = selected;
    const pr = primary(a);
    const badge = a.status === "alarm" ? ["alarm", "demo.alarm"] : a.status === "warn" ? ["warn", "demo.warning"] : ["ok", "demo.normal"];
    if (full) {
      const rows = a.type === "gw"
        ? [["demo.snr", "—"], ["demo.seen", ""]]
        : [
            a.type === "tank" ? ["demo.temp", ""] : a.flow != null ? ["demo.flow", ""] : ["demo.temp", ""],
            a.type === "tank" || a.flow == null ? ["demo.battery", ""] : ["demo.temp", ""],
            a.type === "tank" || a.flow == null ? ["demo.snr", ""] : ["demo.battery", ""],
            ["demo.seen", ""],
          ];
      side.innerHTML = `
        <div class="asset__head">
          <div><div class="asset__id">${a.id}</div><div class="asset__type">${typeLabel(a)}${a.kp != null ? ` · ${document.documentElement.lang === "fr" ? "PK" : "KP"} ${a.kp}` : ""}</div></div>
          <span class="badge badge--${badge[0]}" data-badge><i></i>${t(badge[1])}</span>
        </div>
        ${a.type === "gw" ? `<div class="asset__big"><b data-big>${a.devices}</b><span>${document.documentElement.lang === "fr" ? "capteurs connectés" : "sensors connected"}</span></div>`
          : `<div class="asset__big" data-bigwrap><b data-big>${pr.v.toFixed(pr.dec)}</b><span>${pr.unit} · ${t(pr.label)}</span></div><canvas data-spark aria-hidden="true"></canvas>`}
        <dl class="asset__grid">${rows.map(([k]) => `<div><dt>${t(k)}</dt><dd data-k="${k}"></dd></div>`).join("")}</dl>`;
      sparkCanvas = side.querySelector("[data-spark]");
    }
    // values
    const big = side.querySelector("[data-big]");
    if (big && a.type !== "gw") big.textContent = pr.v.toFixed(pr.dec);
    side.querySelector("[data-bigwrap]")?.classList.toggle("is-alarm", a.status === "alarm");
    const b = side.querySelector("[data-badge]");
    if (b) { b.className = `badge badge--${badge[0]}`; b.innerHTML = `<i></i>${t(badge[1])}`; }
    side.querySelectorAll("[data-k]").forEach((dd) => {
      const k = dd.dataset.k;
      dd.textContent =
        k === "demo.flow" ? `${a.flow.toFixed(0)} m³/h` :
        k === "demo.temp" ? `${a.temp.toFixed(1)} °C` :
        k === "demo.battery" ? `${a.bat.toFixed(0)} %` :
        k === "demo.snr" ? (a.snr != null ? `${a.snr.toFixed(1)} dB` : "—") :
        k === "demo.seen" ? `${a.seen}${t("demo.ago")}` : "";
    });
    if (sparkCanvas) {
      const alarm = a.status === "alarm";
      drawSpark(sparkCanvas, a.hist, {
        color: alarm ? "#e5484d" : "#3a7ee4",
        fillColor: alarm ? "rgba(229,72,77,.14)" : undefined,
        threshold: a.type === "line" ? 70 : undefined,
        grid: true,
        min: a.type === "line" ? Math.min(55, ...a.hist) : undefined,
      });
    }
  }

  function select(a) {
    selected = a;
    ASSETS.forEach((x) => x.g.classList.toggle("is-selected", x === a));
    renderPanel(true);
  }

  /* ---------- radio: a node transmits to its gateway ---------- */
  function transmit(a) {
    if (a.type === "gw") return;
    a.seen = 0;
    a.g.classList.remove("is-tx"); void a.g.getBBox(); a.g.classList.add("is-tx");
    if (reduced) return;
    const gw = gws[a.gw];
    const line = el("line", { x1: a.x, y1: a.y, x2: gw.x, y2: gw.y - 14, class: "fm-link is-on" }, gLinks);
    const dot = el("circle", { r: 3, class: "fm-packet" }, packets);
    const t0 = performance.now(), dur = 700;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = k * (2 - k);
      dot.setAttribute("cx", a.x + (gw.x - a.x) * e);
      dot.setAttribute("cy", a.y + (gw.y - 14 - a.y) * e);
      if (k < 1) requestAnimationFrame(step);
      else { dot.remove(); gw.g.classList.remove("is-tx"); void gw.g.getBBox(); gw.g.classList.add("is-tx"); }
    };
    requestAnimationFrame(step);
    setTimeout(() => line.remove(), 1300);
  }

  /* ---------- simulation ---------- */
  const base = Object.fromEntries(ASSETS.map((a) => [a.id, { p: a.p, flow: a.flow, lvl: a.lvl }]));
  function tick() {
    simT += 1;
    const it = incident ? (performance.now() - incident.t0) / 1000 : -1;
    const resolving = incident?.resolving ? (performance.now() - incident.resolving) / 1000 : -1;

    ASSETS.forEach((a) => {
      if (a.type === "gw") return;
      a.seen += 1;
      const b = base[a.id];
      if (a.type === "tank") {
        a.lvl = Math.max(5, Math.min(98, a.lvl + rnd(0.08) + (incident && !incident.resolving ? -0.05 : 0.03)));
        a.liquid.setAttribute("y", (21 - (a.lvl / 100) * 42).toFixed(1));
      } else {
        let target = b.p;
        if (incident) {
          const drop = resolving >= 0 ? Math.max(0, 1 - resolving / 4) : Math.min(1, it / 3.5);
          if (a.id === "PL3-B") target = b.p - 24 * drop;
          if (a.id === "PL3-C") target = b.p - 20 * drop;
          if (a.id === "PL3-A") target = b.p - 6 * drop;
          if (a.flow != null && (a.id === "PL3-C")) a.flow = b.flow - 120 * drop + rnd(2);
          else if (a.flow != null && a.id === "PL3-B") a.flow = b.flow - 40 * drop + rnd(2);
          else if (a.flow != null) a.flow = b.flow + rnd(2);
        } else if (a.flow != null) a.flow = b.flow + rnd(2);
        a.p += (target - a.p) * 0.55 + rnd(0.35);
        a.temp += rnd(0.05);
      }
      a.hist.push(primary(a).v);
      if (a.hist.length > 60) a.hist.shift();
    });

    // the network talks: a few nodes report each second
    const talkers = ASSETS.filter((a) => a.type !== "gw");
    for (let k = 0; k < 2; k++) {
      const a = talkers[(Math.random() * talkers.length) | 0];
      if (a.seen > 2) transmit(a);
    }
    if (incident && !incident.resolving) ["PL3-B", "PL3-C"].forEach((id) => { const a = ASSETS.find((x) => x.id === id); if (a.seen > 0) transmit(a); });

    // incident scripting
    if (incident && !incident.resolving) {
      const pb = ASSETS.find((a) => a.id === "PL3-B");
      const pc = ASSETS.find((a) => a.id === "PL3-C");
      if (!incident.warned && it >= 0.5) { incident.warned = true; setStatus(pb, "warn"); addEvent("demo.ev.drop", "warn"); }
      if (!incident.alarmed && it >= 2.5) {
        incident.alarmed = true;
        setStatus(pb, "alarm"); setStatus(pc, "warn");
        root.classList.add("is-leak"); svg.classList.add("is-leak");
        statusEl.classList.add("is-alarm");
        statusEl.querySelector("span").textContent = t("demo.status.alarm");
        statusEl.querySelector("span").dataset.i18n = "demo.status.alarm";
        toast.hidden = false;
        addEvent("demo.ev.alarm", "alarm");
      }
      if (!incident.sms && it >= 4) { incident.sms = true; addEvent("demo.ev.sms", "warn"); }
      if (!incident.valve && it >= 6) {
        incident.valve = true;
        valve.querySelector("path").classList.add("is-closed");
        trunkFlow.classList.add("is-slow");
        addEvent("demo.ev.valve", "warn");
      }
    }
    if (incident?.resolving && resolving >= 4.5) {
      ASSETS.forEach((a) => setStatus(a, "ok"));
      incident = null;
      btnT.disabled = false;
    }

    renderPanel(false);
  }

  function trigger() {
    if (incident) return;
    incident = { t0: performance.now() };
    btnT.disabled = true;
    btnR.disabled = false;
    select(ASSETS.find((a) => a.id === "PL3-B"));
    tick();
  }
  function reset() {
    if (!incident || incident.resolving) return;
    incident.resolving = performance.now();
    btnR.disabled = true;
    root.classList.remove("is-leak"); svg.classList.remove("is-leak");
    toast.hidden = true;
    statusEl.classList.remove("is-alarm");
    statusEl.querySelector("span").dataset.i18n = "demo.status.ok";
    statusEl.querySelector("span").textContent = t("demo.status.ok");
    valve.querySelector("path").classList.remove("is-closed");
    trunkFlow.classList.remove("is-slow");
    ASSETS.forEach((a) => a.status !== "ok" && setStatus(a, "warn"));
    addEvent("demo.ev.reset", "ok");
  }
  btnT.addEventListener("click", trigger);
  btnR.addEventListener("click", reset);

  function relabel() {
    const fr = document.documentElement.lang === "fr";
    zA.textContent = fr ? "PLATEFORME DE PUITS A" : "WELL PAD A";
    zB.textContent = fr ? "PARC DE STOCKAGE" : "TANK FARM";
    gKp.querySelectorAll("text").forEach((tx) => (tx.textContent = (document.documentElement.lang === "fr" ? "PK " : "KP ") + tx.dataset.kp));
    ASSETS.forEach((a) => a.g.setAttribute("aria-label", `${a.id}, ${typeLabel(a)}`));
    renderLog();
    renderPanel(true);
  }
  onLang(relabel);

  addEvent("demo.ev.ok", "ok");
  select(selected);
  relabel();

  // run only while visible
  let timer = 0;
  const io = new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(tick, 1000);
  }, { threshold: 0.05 });
  io.observe(root);
  addEventListener("resize", () => renderPanel(false));
}

import "@fontsource-variable/hanken-grotesk";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "./style.css";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { setLang, initialLang, onLang, t } from "./i18n.js";
import { drawSpark, sizeCanvas } from "./spark.js";
import africa from "./data/africa.json";

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ------------------------------------------------------------------ language */
if (!matchMedia("(hover: hover)").matches) document.querySelector("[data-hint]")?.setAttribute("data-i18n", "hero.hint.touch");
setLang(initialLang(), { silent: true });

const splits = new Set();
function revertSplits() { splits.forEach((s) => s.revert()); splits.clear(); }
$$("[data-lang-btn]").forEach((b) =>
  b.addEventListener("click", () => {
    if (b.getAttribute("aria-pressed") === "true") return;
    revertSplits();
    $$("[data-split]").forEach((el) => (el.style.visibility = ""));
    setLang(b.dataset.langBtn);
    ScrollTrigger.refresh();
  })
);

/* ------------------------------------------------------------------ smooth scroll */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: false });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
function scrollToHash(hash) {
  const target = hash === "#top" ? 0 : $(hash);
  if (target == null) return;
  if (lenis) lenis.scrollTo(target, { offset: hash === "#top" ? 0 : -70, duration: 1.4 });
  else if (target === 0) window.scrollTo(0, 0);
  else target.scrollIntoView();
}
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const h = a.getAttribute("href");
    if (h.length < 2) return;
    e.preventDefault();
    closeSheet();
    scrollToHash(h);
    history.replaceState(null, "", h === "#top" ? location.pathname + location.search : h);
  })
);

/* ------------------------------------------------------------------ nav */
const nav = $("#nav");
let lastY = 0;
function onScroll(y) {
  nav.classList.toggle("is-scrolled", y > 12);
  const down = y > lastY + 2, up = y < lastY - 2;
  if (down && y > 300 && !sheetOpen) nav.classList.add("is-hidden");
  else if (up || y < 300) nav.classList.remove("is-hidden");
  lastY = y;
}
if (lenis) lenis.on("scroll", ({ scroll }) => onScroll(scroll));
else addEventListener("scroll", () => onScroll(scrollY), { passive: true });

$$(".nav__links a").forEach((a) => {
  const sec = $(a.getAttribute("href"));
  if (!sec) return;
  ScrollTrigger.create({ trigger: sec, start: "top 45%", end: "bottom 45%", onToggle: (s) => a.classList.toggle("is-active", s.isActive) });
});

const burger = $(".nav__burger"), sheet = $("#sheet");
let sheetOpen = false;
function openSheet() {
  sheetOpen = true; sheet.hidden = false; burger.setAttribute("aria-expanded", "true");
  burger.setAttribute("aria-label", t("nav.close"));
  lenis?.stop(); document.body.style.overflow = "hidden";
  if (!reduced) gsap.from(sheet.querySelectorAll("a"), { y: 30, opacity: 0, stagger: 0.04, duration: 0.6, ease: "expo.out" });
  sheet.querySelector("a")?.focus();
}
function closeSheet() {
  if (!sheetOpen) return;
  sheetOpen = false; sheet.hidden = true; burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", t("nav.menu"));
  lenis?.start(); document.body.style.overflow = "";
}
burger.addEventListener("click", () => (sheetOpen ? closeSheet() : openSheet()));
addEventListener("keydown", (e) => { if (e.key === "Escape" && sheetOpen) { closeSheet(); burger.focus(); } });

/* ------------------------------------------------------------------ hero */
const heroCanvas = $("#heroScene");
let hero = null;
function loadHero() {
  import("./hero.js").then(({ createHero }) => {
    hero = createHero({ canvas: heroCanvas, reduced });
    if (!hero) noWebGL();
  }).catch(noWebGL);
}
// paint the headline first, then bring the scene in
if ("requestIdleCallback" in window) requestIdleCallback(loadHero, { timeout: 400 }); else setTimeout(loadHero, 60);

ScrollTrigger.create({
  trigger: ".hero", start: "top top", end: "bottom top",
  onUpdate: (s) => hero?.setScroll(s.progress),
});

// ticker (simulated values, language-neutral)
const tick = $("#ticker");
const feed = [
  ["WH-07", 182.4, "bar", 1], ["TK-12", 73.1, "%", 1], ["PL-3", 412, "m³/h", 0], ["GW-2", -7.2, "dB", 1],
  ["P-4", 2.31, "mm/s", 2], ["WH-02", 179.6, "bar", 1], ["CMP-2", 4, "ppm", 0], ["TK-11", 64.0, "%", 1],
];
function renderTicker() {
  const items = feed.map(([id, v, u, d]) => `<span><b>${id}</b> <em>${(v + (Math.random() - 0.5) * Math.abs(v) * 0.006).toFixed(d)}</em> ${u}</span>`).join("");
  tick.innerHTML = items + items;
}
renderTicker();
if (!reduced) setInterval(() => { if (document.hidden || scrollY > innerHeight) return; tick.querySelectorAll("em").forEach((em, i) => { const [, v, , d] = feed[i % feed.length]; em.textContent = (v + (Math.random() - 0.5) * Math.abs(v) * 0.006).toFixed(d); }); }, 1600);

// intro
if (!reduced) {
  const title = $(".hero__title");
  const split = SplitText.create(title, { type: "lines", mask: "lines" });
  splits.add(split);
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from(".nav__inner > *", { y: -14, opacity: 0, duration: 1, stagger: 0.06 }, 0)
    .from(".hero .chip", { y: 14, opacity: 0, duration: 0.9 }, 0.1)
    .from(split.lines, { yPercent: 110, duration: 1.25, stagger: 0.09 }, 0.15)
    .from([".hero__sub", ".hero__ctas"], { y: 22, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.45)
    .from(".hero__foot > *", { y: 14, opacity: 0, duration: 1, stagger: 0.08 }, 0.8)
    .add(() => { split.revert(); splits.delete(split); });
}

/* ------------------------------------------------------------------ heading reveals */
function armSplits() {
  if (reduced) return;
  $$("[data-split]").forEach((el) => {
    if (el.classList.contains("hero__title") || el.dataset.splitDone) return;
    el.style.visibility = "hidden";
    ScrollTrigger.create({
      trigger: el, start: "top 88%", once: true,
      onEnter: () => {
        const s = SplitText.create(el, { type: "lines", mask: "lines" });
        splits.add(s);
        el.style.visibility = "";
        el.dataset.splitDone = "1";
        gsap.from(s.lines, { yPercent: 110, duration: 1.15, stagger: 0.08, ease: "expo.out", onComplete: () => { s.revert(); splits.delete(s); } });
      },
    });
  });
}
document.fonts.ready.then(armSplits);

// generic reveals (varied, not everything fades the same way)
if (!reduced) {
  ScrollTrigger.batch(".tile", { start: "top 90%", once: true, onEnter: (els) => gsap.from(els, { y: 50, opacity: 0, scale: 0.97, duration: 1.1, stagger: 0.09, ease: "expo.out", clearProps: "transform,opacity" }) });
  ScrollTrigger.batch(".spec", { start: "top 90%", once: true, onEnter: (els) => gsap.from(els, { y: 24, opacity: 0, duration: 0.9, stagger: 0.07, ease: "power3.out", clearProps: "all" }) });
  [".sec-head .lead", ".ind__list", ".also", ".step__spec", ".form", ".contact__copy .lead", ".footer__grid > *"].forEach((sel) =>
    $$(sel).forEach((el) => gsap.from(el, { y: 26, opacity: 0, duration: 1, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 92%", once: true } }))
  );
  gsap.from(".ind__panel", { clipPath: "inset(12% 8% 12% 8% round 24px)", opacity: 0, duration: 1.3, ease: "expo.out", clearProps: "clipPath,opacity", scrollTrigger: { trigger: ".ind__panel", start: "top 85%", once: true } });
  gsap.from(".console", { y: 80, rotateX: 8, opacity: 0, transformPerspective: 1600, transformOrigin: "50% 0%", duration: 1.5, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: { trigger: ".console", start: "top 88%", once: true } });
  gsap.from(".statement__mark", { opacity: 0, scale: 0.8, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".statement", start: "top 75%", once: true } });
}

/* ------------------------------------------------------------------ statement word scrub */
let stTween = null;
function buildStatement() {
  const p = $("#statement");
  stTween?.scrollTrigger?.kill(); stTween?.kill();
  p.innerHTML = t("statement").split(" ").map((w) => `<span class="w">${w}</span>`).join(" ");
  if (reduced) return;
  stTween = gsap.to(p.querySelectorAll(".w"), {
    opacity: 1, stagger: 0.12, ease: "none",
    scrollTrigger: { trigger: p, start: "top 78%", end: "bottom 45%", scrub: 0.6 },
  });
}
buildStatement();
onLang(buildStatement);

/* ------------------------------------------------------------------ how it works */
const flow = $("#flow");
const steps = $$(".step");
function setStage(i) {
  flow.dataset.stage = String(i);
  steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
}
setStage(0);
steps.forEach((s, i) =>
  ScrollTrigger.create({ trigger: s, start: "top 62%", end: "bottom 62%", onToggle: (st) => st.isActive && setStage(i) })
);
// packet travelling along the active links
(() => {
  const paths = ["#l1", "#l2", "#l3"].map((id) => $(id, flow));
  const lens = paths.map((p) => p.getTotalLength());
  const pk = $("#packet", flow);
  let raf = 0, t0 = performance.now();
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const st = +flow.dataset.stage;
    if (st === 0) { pk.setAttribute("opacity", "0"); return; }
    const segs = Math.min(st, 3);
    const total = 1.1 * segs;
    let k = ((now - t0) / 1000) % (total + 0.5);
    if (k > total) { pk.setAttribute("opacity", "0"); return; }
    const si = Math.min(segs - 1, Math.floor(k / 1.1));
    const f = (k - si * 1.1) / 1.1, e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
    const pt = paths[si].getPointAtLength(e * lens[si]);
    pk.setAttribute("cx", pt.x); pk.setAttribute("cy", pt.y); pk.setAttribute("opacity", "1");
  };
  if (reduced) return;
  new IntersectionObserver(([en]) => { cancelAnimationFrame(raf); if (en.isIntersecting) raf = requestAnimationFrame(loop); }).observe(flow);
  // orbit dot in the cloud node
  const od = $(".orbit-dot", flow);
  gsap.to({ a: 0 }, { a: Math.PI * 2, duration: 5, repeat: -1, ease: "none", onUpdate() {
    const a = this.targets()[0].a, x = Math.cos(a) * 58, y = Math.sin(a) * 22, r = -18 * Math.PI / 180;
    od.setAttribute("cx", (x * Math.cos(r) - y * Math.sin(r)).toFixed(2)); od.setAttribute("cy", (x * Math.sin(r) + y * Math.cos(r)).toFixed(2));
  } });
})();

/* ------------------------------------------------------------------ bento: sparklines */
(() => {
  const defs = { p: [182.4, 0.8, 1], l: [73.1, 0.15, 1], t: [41.7, 0.25, 1], v: [2.31, 0.12, 2] };
  const series = Object.fromEntries(Object.entries(defs).map(([k, [b, a]]) => [k, Array.from({ length: 40 }, (_, i) => b + Math.sin(i * 0.4) * a + (Math.random() - 0.5) * a)]));
  const draw = () => $$("[data-spark]").forEach((c) => drawSpark(c, series[c.dataset.spark], { width: 1.5 }));
  let timer = 0;
  const step = () => {
    Object.entries(defs).forEach(([k, [b, a, d]]) => {
      const s = series[k], last = s[s.length - 1];
      const v = last + (b - last) * 0.25 + (Math.random() - 0.5) * a;
      s.push(v); s.shift();
      const out = $(`[data-val="${k}"]`); if (out) out.textContent = v.toFixed(d);
    });
    draw();
  };
  draw();
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting && !reduced) timer = setInterval(step, 1100); }).observe($(".tile--iot"));
  addEventListener("resize", draw);
})();

/* ------------------------------------------------------------------ bento: LoRa chirp */
(() => {
  const c = $("#chirp"); if (!c) return;
  const ctx = c.getContext("2d");
  let raf = 0, off = 0, last = performance.now();
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    off += dt * 60;
    const { w, h, pr } = sizeCanvas(c);
    ctx.clearRect(0, 0, w, h);
    const top = 26 * pr, waveH = h * 0.42, specY = top + waveH + 14 * pr, specH = h - specY - 2 * pr;
    const T = 150 * pr; // symbol length in px
    // waveform: instantaneous frequency sweeps up within each symbol
    ctx.beginPath();
    let phase = 0;
    for (let x = 0; x <= w; x += 1) {
      const u = (((x + off * pr) % T) + T) % T / T;
      const f = 0.02 + u * 0.16;
      phase += f * 2 * Math.PI / pr;
      const env = Math.min(1, x / (30 * pr), (w - x) / (30 * pr));
      const y = top + waveH / 2 + Math.sin(phase) * (waveH / 2 - 2) * env;
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = "#0a0b0d"; ctx.lineWidth = 1.2 * pr; ctx.stroke();
    // spectrogram: rising chirps
    ctx.strokeStyle = "rgba(10,11,13,.08)"; ctx.lineWidth = 1;
    ctx.strokeRect(0.5, specY, w - 1, specH);
    ctx.lineWidth = 2 * pr; ctx.strokeStyle = "#3a7ee4"; ctx.lineCap = "round";
    const start = -((off * pr) % T);
    for (let x0 = start; x0 < w; x0 += T) {
      ctx.beginPath(); ctx.moveTo(Math.max(0, x0), specY + specH - (Math.max(0, -x0) / T) * specH);
      ctx.lineTo(Math.min(w, x0 + T), specY + specH - (Math.min(T, w - x0) / T) * specH); ctx.stroke();
    }
  };
  if (reduced) { frame(performance.now()); cancelAnimationFrame(raf); return; }
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(c);
})();

/* ------------------------------------------------------------------ bento: rule + exploded device */
ScrollTrigger.create({ trigger: ".rule", start: "top 85%", once: true, onEnter: () => $(".rule").classList.add("is-in") });
ScrollTrigger.create({ trigger: ".tile--proc", start: "top 75%", once: true, onEnter: () => $(".tile--proc").classList.add("is-in") });
if (reduced) { $(".rule").classList.add("is-in"); $(".tile--proc").classList.add("is-in"); }

/* ------------------------------------------------------------------ dot-Africa helpers (2D) */
const raw = atob(africa.pts);
const AF = [];
for (let k = 0; k < raw.length; k += 2) {
  const i = raw.charCodeAt(k), j = raw.charCodeAt(k + 1);
  AF.push([africa.lon0 + (i + (j % 2) * 0.5) * africa.step, africa.lat0 + j * africa.step]);
}
function fitAfrica(w, h, pad = 0.06) {
  const lonMin = -18, lonMax = 52, latMin = -35.5, latMax = 37.8;
  const sc = Math.min((w * (1 - pad * 2)) / (lonMax - lonMin), (h * (1 - pad * 2)) / (latMax - latMin));
  const ox = (w - (lonMax - lonMin) * sc) / 2, oy = (h - (latMax - latMin) * sc) / 2;
  return ([lon, lat]) => [ox + (lon - lonMin) * sc, oy + (latMax - lat) * sc, sc];
}

// mini Africa on the dark tile: a band of light sweeps the continent like the sun
(() => {
  const c = $("#miniAfrica"); if (!c) return;
  const ctx = c.getContext("2d");
  let raf = 0;
  const hot = AF.map(() => Math.random() < 0.012);
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const { w, h, pr } = sizeCanvas(c);
    ctx.clearRect(0, 0, w, h);
    const P = fitAfrica(w, h, 0.02);
    const sweep = ((now / 6000) % 1) * 1.4 - 0.2;
    AF.forEach((p, k) => {
      const [x, y, sc] = P(p);
      const d = Math.abs(x / w - sweep);
      const l = Math.max(0, 1 - d * 5);
      const r = Math.max(0.7 * pr, sc * 0.2);
      ctx.fillStyle = hot[k] ? `rgba(58,126,228,${0.6 + 0.4 * Math.sin(now / 400 + k)})` : `rgba(255,255,255,${0.16 + l * 0.6})`;
      ctx.beginPath(); ctx.arc(x, y, hot[k] ? r * 1.8 : r, 0, 6.283); ctx.fill();
    });
  };
  if (reduced) { frame(0); cancelAnimationFrame(raf); return; }
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(frame); }).observe(c);
})();

// contact background: a quiet, static dotted continent
(() => {
  const c = $("#contactDots"); if (!c) return;
  const draw = () => {
    const { w, h, pr } = sizeCanvas(c);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    const big = w > 900 * pr;
    const P = fitAfrica(big ? w * 0.55 : w, h * 1.15, 0);
    const dx = big ? w * 0.47 : 0, dy = -h * 0.05;
    AF.forEach((p) => {
      const [x, y, sc] = P(p);
      ctx.fillStyle = "rgba(10,11,13,.07)";
      ctx.beginPath(); ctx.arc(x + dx, y + dy, Math.max(0.8 * pr, sc * 0.17), 0, 6.283); ctx.fill();
    });
  };
  draw();
  new ResizeObserver(draw).observe(c);
})();

// Without WebGL: a still render of the same field model (captured from the live scene)
function noWebGL() {
  document.documentElement.classList.add("no-webgl");
  const pic = document.createElement("picture");
  pic.innerHTML = '<source media="(max-width: 759px)" srcset="/hero-still-m.jpg"><img class="hero__still" src="/hero-still.jpg" alt="" decoding="async">';
  heroCanvas.replaceWith(pic);
}

/* ------------------------------------------------------------------ industries + console (lazy) */
const lazy = (sel, loader) => {
  const el = $(sel); if (!el) return;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); loader(el); } }, { rootMargin: "400px 0px" });
  io.observe(el);
};
lazy("#industries", (el) => import("./industries.js").then((m) => m.createIndustries(el)));
lazy("#console", (el) => import("./console.js").then((m) => {
  m.createConsole(el);
  const map = $(".console__map", el);
  if (map.scrollWidth > map.clientWidth) map.scrollLeft = (map.scrollWidth - map.clientWidth) * 0.55;
}));

/* ------------------------------------------------------------------ approach track */
(() => {
  const fill = $(".track__fill"), lis = $$(".track__steps li");
  const vertical = () => matchMedia("(max-width: 860px)").matches;
  ScrollTrigger.create({
    trigger: ".track", start: "top 75%", end: "bottom 55%", scrub: reduced ? false : 0.5,
    onUpdate: (s) => {
      const p = s.progress;
      fill.style.transform = vertical() ? `scaleY(${p})` : `scaleX(${p})`;
      lis.forEach((li, i) => li.classList.toggle("is-on", p >= (vertical() ? i / lis.length : i / (lis.length - 1)) - 0.001));
    },
  });
  if (reduced) { fill.style.transform = "none"; lis.forEach((li) => li.classList.add("is-on")); }
})();

/* ------------------------------------------------------------------ tiles: cursor light */
if (finePointer) {
  $$("[data-tilt]").forEach((tile) => {
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", `${e.clientX - r.left}px`);
      tile.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
  if (!reduced) $$("[data-magnetic]").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
    });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  });
}

/* ------------------------------------------------------------------ form */
(() => {
  const form = $("#form"); if (!form) return;
  const body = $(".form__body", form), ok = $(".form__ok", form);
  const fields = { name: $("#f-name"), email: $("#f-email"), msg: $("#f-msg") };
  const errs = { name: $("#e-name"), email: $("#e-email"), msg: $("#e-msg") };
  const check = () => {
    const bad = {};
    if (!fields.name.value.trim()) bad.name = "form.err.name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.value.trim())) bad.email = "form.err.email";
    if (fields.msg.value.trim().length < 4) bad.msg = "form.err.msg";
    Object.keys(fields).forEach((k) => {
      fields[k].setAttribute("aria-invalid", bad[k] ? "true" : "false");
      fields[k].setAttribute("aria-describedby", errs[k].id);
      errs[k].textContent = bad[k] ? t(bad[k]) : "";
    });
    return bad;
  };
  let tried = false;
  Object.values(fields).forEach((f) => f.addEventListener("input", () => tried && check()));
  onLang(() => tried && check());
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    tried = true;
    const bad = check();
    const first = Object.keys(bad)[0];
    if (first) { fields[first].focus(); return; }
    const btn = form.querySelector('[type="submit"]');
    const label = btn.querySelector("[data-i18n]");
    btn.disabled = true; label.dataset.i18n = "form.sending"; label.textContent = t("form.sending");
    setTimeout(() => {
      btn.disabled = false; label.dataset.i18n = "form.send"; label.textContent = t("form.send");
      body.hidden = true; ok.hidden = false; ok.querySelector("h3").setAttribute("tabindex", "-1"); ok.querySelector("h3").focus();
      if (!reduced) gsap.from(ok.children, { y: 16, opacity: 0, stagger: 0.07, duration: 0.8, ease: "expo.out" });
    }, 900);
  });
  $("#formAgain").addEventListener("click", () => { form.reset(); tried = false; ok.hidden = true; body.hidden = false; fields.name.focus(); });
})();

addEventListener("load", () => ScrollTrigger.refresh());

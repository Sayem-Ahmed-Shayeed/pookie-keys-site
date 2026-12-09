"use strict";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const once = (el, threshold, fn) => new IntersectionObserver((entries, obs) => {
  if (entries.some((e) => e.isIntersecting)) { obs.disconnect(); fn(); }
}, { threshold }).observe(el);

/* ---------- phonetic Bangla, typed out once it scrolls into view ---------- */

const WORDS = [["ami", "আমি"], ["tOmake", "তোমাকে"], ["valObasi", "ভালোবাসি"]];
const latin = document.getElementById("latin");
const bengali = document.getElementById("bengali");

async function typePhonetic() {
  if (reduceMotion) {
    latin.textContent = WORDS.map((w) => w[0]).join(" ");
    bengali.textContent = WORDS.map((w) => w[1]).join(" ");
    return;
  }
  for (;;) {
    latin.textContent = "";
    bengali.textContent = "";
    for (const [i, [roman, bangla]] of WORDS.entries()) {
      if (i > 0) { latin.textContent += " "; bengali.textContent += " "; }
      for (const ch of roman) { latin.textContent += ch; await wait(110); }
      await wait(160);
      bengali.textContent += bangla;
      await wait(280);
    }
    await wait(2600);
  }
}
once(document.querySelector(".phonetic"), 0.4, typePhonetic);

/* ---------- the kalimba melody the app plays for "ami tomake bhalobashi" ----------
   Scale degrees of C major pentatonic (0 = C5), copied from the app's own output. */

const MELODY = [
  ["ami", [0, 2, 3]],
  ["tomake", [1, 0, -2, -3, -1, 0]],
  ["bhalobashi", [0, -1, -2, -1, 0, 1, 2, 3, 2, 1]],
];
const svg = document.getElementById("melody");
const NS = "http://www.w3.org/2000/svg";
const STEP_MS = 130;

function el(name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function drawMelody() {
  const notes = MELODY.reduce((n, [, d]) => n + d.length, 0);
  const gap = 10;
  const step = (372 - gap * (MELODY.length - 1)) / (notes - 1 + 0.0001);
  const y = (d) => 52 - d * 13;
  const pts = [];
  let x = 6;
  MELODY.forEach(([word, degrees], w) => {
    if (w > 0) {
      x += gap;
      const bx = x - step / 2 - gap / 2;
      svg.append(el("line", { class: "bar", x1: bx, x2: bx, y1: 6, y2: 98 }));
    }
    [...word].forEach((letter, i) => {
      pts.push({ x, y: y(degrees[i]), letter, first: i === 0 });
      if (i < degrees.length - 1) x += step;
    });
    x += step;
  });
  // Catmull-Rom through the notes, as cubic Béziers
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
  }
  const curve = el("path", { class: "curve", d });
  svg.append(curve);
  pts.forEach((p, i) => {
    const g = el("g", { class: "n" });
    g.style.transitionDelay = `${i * STEP_MS}ms`;
    g.append(el("circle", { class: p.first ? "dot first" : "dot", cx: p.x, cy: p.y, r: p.first ? 6 : 4.5 }));
    const t = el("text", { x: p.x, y: 119 });
    t.textContent = p.letter;
    g.append(t);
    svg.append(g);
  });
  const len = curve.getTotalLength();
  curve.style.setProperty("--len", len);
  curve.style.transitionDuration = `${(pts.length - 1) * STEP_MS}ms`;
  if (reduceMotion) return;
  svg.classList.add("waiting");
  svg.getBoundingClientRect();
  once(svg, 0.6, () => svg.classList.remove("waiting"));
}
drawMelody();

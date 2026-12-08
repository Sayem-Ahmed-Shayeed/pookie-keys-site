"use strict";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const COLORS = ["#F58CA0", "#B277E8", "#7FE3F0", "#FFB86B"];
let colorIndex = 0;
const nextColor = () => COLORS[colorIndex++ % COLORS.length];

/* ---------- the live keyboard ---------- */

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["shift", "z", "x", "c", "v", "b", "n", "m", "back"],
  ["space"],
];
const LABELS = { shift: "⇧", back: "⌫", space: "English" };

const keyboard = document.getElementById("keyboard");
const canvas = document.getElementById("fx");
const typed = document.getElementById("typed");
const keys = new Map();
let effect = "paw";
let text = "";
let shifted = false;

for (const row of ROWS) {
  const rowEl = document.createElement("div");
  rowEl.className = "row";
  for (const k of row) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "key" + (k === "space" ? " space" : k.length > 1 ? " wide" : "");
    b.textContent = LABELS[k] ?? k;
    b.setAttribute("aria-label", k === "back" ? "Delete" : k === "shift" ? "Shift" : k === "space" ? "Space" : k);
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(k); });
    rowEl.appendChild(b);
    keys.set(k, b);
  }
  keyboard.appendChild(rowEl);
}

function render() {
  typed.replaceChildren();
  if (!text) {
    const p = document.createElement("span");
    p.className = "placeholder";
    p.textContent = "Tap the keys, or type on your own keyboard";
    typed.appendChild(p);
  } else {
    typed.appendChild(document.createTextNode(text));
  }
  const caret = document.createElement("span");
  caret.className = "caret";
  typed.appendChild(caret);
}

function press(k) {
  const el = keys.get(k);
  if (!el) return;
  if (k === "back") text = text.slice(0, -1);
  else if (k === "shift") shifted = !shifted;
  else if (k === "space") text += " ";
  else { text += shifted ? k.toUpperCase() : k; shifted = false; }
  if (text.length > 60) text = text.slice(-60);
  for (const [name, b] of keys) if (name.length === 1) b.textContent = shifted ? name.toUpperCase() : name;
  render();

  el.classList.add("down");
  setTimeout(() => el.classList.remove("down"), 110);
  play(el);
}

document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
  const k = e.key === "Backspace" ? "back" : e.key === " " ? "space" : e.key === "Shift" ? null : e.key.toLowerCase();
  if (!k || !keys.has(k)) return;
  if (k === "space" && document.activeElement && document.activeElement.tagName === "BUTTON") return;
  e.preventDefault();
  if (e.key.length === 1 && e.key !== e.key.toLowerCase()) shifted = true;
  press(k);
});

document.querySelectorAll(".effect-picker button").forEach((btn) => {
  btn.addEventListener("click", () => {
    effect = btn.dataset.effect;
    document.querySelectorAll(".effect-picker button")
      .forEach((b) => b.setAttribute("aria-checked", String(b === btn)));
    const demo = keys.get("h") ?? keys.get("space");
    play(demo);
  });
});

/* ---------- effects, drawn on a canvas over the keys ---------- */

const ctx = canvas.getContext("2d");
let particles = [];
let running = false;

function sizeCanvas() {
  const r = keyboard.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
new ResizeObserver(sizeCanvas).observe(keyboard);

function play(el) {
  const kb = keyboard.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const x = r.left - kb.left + r.width / 2;
  const y = r.top - kb.top + r.height / 2;
  const color = nextColor();

  if (effect === "flash") {
    el.style.setProperty("--flash", color);
    el.classList.add("flash");
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("flash")));
    return;
  }
  const now = performance.now();
  if (effect === "paw") {
    particles.push({ kind: "paw", x, y, color, born: now, life: 900, rot: (Math.random() - 0.5) * 0.7, size: Math.min(r.height, r.width) * 0.42 });
  } else if (effect === "heart") {
    for (let i = 0; i < 3; i++)
      particles.push({ kind: "heart", x: x + (i - 1) * 10, y, color: COLORS[(colorIndex + i) % COLORS.length], born: now + i * 70, life: 1000, drift: (i - 1) * 14, size: 9 + (i === 1 ? 5 : 0) });
  } else if (effect === "sparkle") {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
      particles.push({ kind: "spark", x, y, color: COLORS[(colorIndex + i) % COLORS.length], born: now, life: 650, a, dist: 26 + Math.random() * 16, size: 5 + Math.random() * 3 });
    }
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function drawPaw(p, t) {
  const pop = reduceMotion ? 1 : t < 0.18 ? 0.6 + 0.6 * easeOut(t / 0.18) : 1.2 - 0.2 * Math.min(1, (t - 0.18) / 0.2);
  const s = p.size * pop;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.globalAlpha = t < 0.6 ? 0.9 : 0.9 * (1 - (t - 0.6) / 0.4);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.28, s * 0.42, s * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [dx, dy, rr] of [[-0.46, -0.2, 0.16], [-0.17, -0.48, 0.17], [0.17, -0.48, 0.17], [0.46, -0.2, 0.16]]) {
    ctx.beginPath();
    ctx.ellipse(dx * s, dy * s, rr * s, rr * s * 1.2, dx * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function heartPath(s) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.5, -s * 1.05, 0, -s * 0.45);
  ctx.bezierCurveTo(s * 0.5, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
  ctx.closePath();
}

function drawHeart(p, t) {
  const rise = reduceMotion ? 0 : easeOut(t) * 70;
  ctx.save();
  ctx.translate(p.x + p.drift * easeOut(t), p.y - rise);
  ctx.scale(t < 0.15 ? 0.5 + t / 0.3 : 1, t < 0.15 ? 0.5 + t / 0.3 : 1);
  ctx.globalAlpha = t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
  ctx.fillStyle = p.color;
  ctx.shadowColor = p.color;
  ctx.shadowBlur = 10;
  heartPath(p.size);
  ctx.fill();
  ctx.restore();
}

function drawSpark(p, t) {
  const d = (reduceMotion ? 0.5 : easeOut(t)) * p.dist;
  const s = p.size * (1 - t * 0.6);
  ctx.save();
  ctx.translate(p.x + Math.cos(p.a) * d, p.y + Math.sin(p.a) * d);
  ctx.rotate(t * 2);
  ctx.globalAlpha = 1 - t;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? s : s * 0.3;
    const a = (i / 8) * Math.PI * 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function tick(now) {
  const r = keyboard.getBoundingClientRect();
  ctx.clearRect(0, 0, r.width, r.height);
  particles = particles.filter((p) => now - p.born < p.life);
  for (const p of particles) {
    const t = Math.max(0, (now - p.born) / p.life);
    if (now < p.born) continue;
    if (p.kind === "paw") drawPaw(p, t);
    else if (p.kind === "heart") drawHeart(p, t);
    else drawSpark(p, t);
  }
  if (particles.length) requestAnimationFrame(tick);
  else { running = false; ctx.clearRect(0, 0, r.width, r.height); }
}

/* ---------- phonetic Bangla, typed out once it scrolls into view ---------- */

const WORDS = [["ami", "আমি"], ["tomake", "তোমাকে"], ["valobashi", "ভালোবাসি"]];
const latin = document.getElementById("latin");
const bengali = document.getElementById("bengali");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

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

let started = false;
new IntersectionObserver((entries, obs) => {
  if (!started && entries.some((e) => e.isIntersecting)) { started = true; obs.disconnect(); typePhonetic(); }
}, { threshold: 0.4 }).observe(document.querySelector(".phonetic"));

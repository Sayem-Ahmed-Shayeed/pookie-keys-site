"use strict";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

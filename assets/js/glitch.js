/**
 * Occasional glitch accents. One element at a time, only while visible, never
 * for reduced-motion visitors.
 */
import { $, $$, effectsOff, prefersReducedMotion } from "./core.js";

export function initGlitch() {
  if (prefersReducedMotion()) return;

  const targets = [];
  const wordmark = $(".hero__wordmark");
  if (wordmark) targets.push(wordmark);

  $$(".section-head__title").forEach((title) => {
    title.classList.add("glitch");
    targets.push(title);
  });

  if (!targets.length) return;

  const visible = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
    },
    { threshold: 0.15 },
  );

  targets.forEach((target) => observer.observe(target));

  let timer = null;

  const schedule = (delay) => {
    timer = window.setTimeout(fire, delay);
  };

  const fire = () => {
    if (effectsOff()) {
      schedule(4200 + Math.random() * 5200);
      return;
    }

    const pool = Array.from(visible);
    if (pool.length) {
      const target = pool[Math.floor(Math.random() * pool.length)];
      if (!target.classList.contains("is-glitching")) {
        target.classList.add("is-glitching");
        window.setTimeout(() => target.classList.remove("is-glitching"), 640);
      }
    }
    schedule(4200 + Math.random() * 5200);
  };

  schedule(5200);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearTimeout(timer);
    } else {
      window.clearTimeout(timer);
      schedule(2400);
    }
  });
}

/**
 * Scroll reveals. Elements opt in with [data-reveal]; containers marked with
 * [data-stagger] hand their children an incremental delay.
 */
import { $, $$, effectsEnabled, onScroll, prefersReducedMotion } from "./core.js";

export function initReveal() {
  const items = $$("[data-reveal]");
  if (!items.length) return;

  // Stagger: direct children inherit an index-based delay.
  $$("[data-stagger]").forEach((group, groupIndex) => {
    let index = 0;
    Array.from(group.children).forEach((child) => {
      if (!child.hasAttribute("data-reveal")) return;
      child.style.setProperty("--d", (index * 0.09 + groupIndex * 0.02).toFixed(2) + "s");
      index += 1;
    });
  });

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-in"));
    return;
  }

  // Mask reveals clip the element to zero height, which makes it invisible to
  // IntersectionObserver. Watch the parent instead and reveal the child.
  const groups = new Map();
  items.forEach((item) => {
    const watch =
      item.dataset.reveal === "mask" && item.parentElement ? item.parentElement : item;
    if (!groups.has(watch)) groups.set(watch, []);
    groups.get(watch).push(item);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const targets = groups.get(entry.target) || [];
        targets.forEach((item) => item.classList.add("is-in"));
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
  );

  groups.forEach((_, watch) => observer.observe(watch));
}

export function initScrollProgress() {
  const bar = $("[data-progress-bar]");
  if (!bar) return;

  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.setProperty("--p", progress.toFixed(4));
  };

  onScroll(update);
}

/**
 * Mouse parallax for layered hero elements. Movement is damped and capped so
 * the composition never feels loose.
 */
export function initParallax() {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const layers = $$("[data-parallax]");
  if (!layers.length) return;

  const state = layers.map((element) => ({
    element,
    depth: Number.parseFloat(element.dataset.depth || "0.1"),
    x: 0,
    y: 0,
  }));

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let active = true;

  const hero = $(".hero");
  if (hero && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          active = entry.isIntersecting;
          if (!active) {
            targetX = 0;
            targetY = 0;
          }
        });
      },
      { threshold: 0.02 },
    );
    observer.observe(hero);
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!active || event.pointerType === "touch") return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true },
  );

  let frame = null;

  const animate = () => {
    if (!effectsEnabled()) return;
    currentX += (targetX - currentX) * 0.06;
    currentY += (targetY - currentY) * 0.06;

    state.forEach((layer) => {
      // Only touch the DOM when the change is visible.
      const nextX = currentX * layer.depth * -22;
      const nextY = currentY * layer.depth * -16;
      if (Math.abs(nextX - layer.x) < 0.02 && Math.abs(nextY - layer.y) < 0.02) return;
      layer.x = nextX;
      layer.y = nextY;
      layer.element.style.setProperty("--px", nextX.toFixed(2) + "px");
      layer.element.style.setProperty("--py", nextY.toFixed(2) + "px");
    });

    if (Math.abs(currentX - targetX) > 0.001 || Math.abs(currentY - targetY) > 0.001) {
      frame = requestAnimationFrame(animate);
    } else {
      frame = null;
    }
  };

  window.addEventListener(
    "pointermove",
    () => {
      if (active && frame === null) frame = requestAnimationFrame(animate);
    },
    { passive: true },
  );
}

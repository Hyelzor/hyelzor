/**
 * Scanner cursor: a lerped ring with a snapping dot, contextual labels and
 * magnetic hover targets. Disabled for touch, coarse pointers and reduced motion.
 */
import { $, $$, effectsEnabled, hasFinePointer, lerp, onFrame, prefersReducedMotion } from "./core.js";

const VIEW_SELECTOR = ".work-card, [data-lightbox]";

export function initCursor() {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  const ring = $(".cursor");
  const dot = $(".cursor-dot");
  if (!ring || !dot) return;

  const label = $("[data-cursor-label]", ring);
  const root = document.documentElement;

  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let ringX = pointerX;
  let ringY = pointerY;

  const state = { mode: "", label: "Open" };

  const applyState = (mode, text) => {
    if (state.mode === mode && state.label === text) return;
    state.mode = mode;
    state.label = text;
    root.classList.toggle("cursor-view", mode === "view");
    root.classList.toggle("cursor-text", mode === "text");
    root.classList.toggle("cursor-hover", mode === "link");
    if (label) label.textContent = text;
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (event.pointerType === "touch" || !effectsEnabled()) return;
      root.classList.add("has-cursor");

      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      if (target.closest("input, textarea, select")) {
        applyState("text", "");
        return;
      }

      const view = target.closest(VIEW_SELECTOR);
      if (view) {
        applyState("view", view.dataset.cursorLabel || (view.matches("[data-lightbox]") ? "View" : "Open"));
        return;
      }

      if (target.closest("a, button, [role='button'], summary")) {
        applyState("link", "");
        return;
      }

      applyState("", "Open");
    },
    { passive: true },
  );

  document.addEventListener("pointerleave", () => root.classList.add("cursor-hidden"));
  document.addEventListener("pointerenter", () => root.classList.remove("cursor-hidden"));

  window.addEventListener("blur", () => {
    root.classList.remove("has-cursor");
  });

  onFrame(() => {
    ringX = lerp(ringX, pointerX, 0.18);
    ringY = lerp(ringY, pointerY, 0.18);
    ring.style.transform = "translate3d(" + ringX + "px, " + ringY + "px, 0) translate(-50%, -50%)";
    dot.style.transform = "translate3d(" + pointerX + "px, " + pointerY + "px, 0) translate(-50%, -50%)";
  });

  initMagnetic();
}

/**
 * Magnetic buttons: the element leans toward the pointer, then springs back.
 */
export function initMagnetic() {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  const strength = 16;

  $$("[data-magnetic]").forEach((element) => {
    let frame = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const animate = () => {
      currentX = lerp(currentX, targetX, 0.16);
      currentY = lerp(currentY, targetY, 0.16);
      element.style.setProperty("--mx", currentX.toFixed(2) + "px");
      element.style.setProperty("--my", currentY.toFixed(2) + "px");

      if (Math.abs(currentX - targetX) > 0.1 || Math.abs(currentY - targetY) > 0.1) {
        frame = requestAnimationFrame(animate);
      } else {
        frame = null;
      }
    };

    const start = () => {
      if (frame === null) frame = requestAnimationFrame(animate);
    };

    element.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch" || !effectsEnabled()) return;
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
        const y = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
        targetX = x * strength;
        targetY = y * strength;
        start();
      },
      { passive: true },
    );

    element.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      start();
    });
  });
}

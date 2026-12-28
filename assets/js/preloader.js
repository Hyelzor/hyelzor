/**
 * Cinematic load sequence. Progress is tied to fonts and the hero image, with
 * a floor so the animation reads as intentional and a ceiling so slow networks
 * never trap the visitor behind an overlay.
 */
import { $, clamp, onFrame, padNumber, prefersReducedMotion } from "./core.js";

const MIN_DURATION = 550;
const MAX_DURATION = 4200;

export function initPreloader() {
  const root = $("[data-preloader]");
  if (!root) return;

  const percentEl = $("[data-preloader-pct]", root);
  const bar = $(".preloader__bar", root);
  const label = $("[data-preloader-label]", root);

  const reduced = prefersReducedMotion();
  const startedAt = performance.now();

  let ready = false;
  let finished = false;
  let shown = -1;

  const heroImage = $(".hero__media img");
  const imageReady = heroImage && !heroImage.complete
    ? new Promise((resolve) => {
        heroImage.addEventListener("load", resolve, { once: true });
        heroImage.addEventListener("error", resolve, { once: true });
      })
    : Promise.resolve();

  // Do not let a slow font hold the entrance: cap the wait at 900 ms.
  const fontsReady = document.fonts
    ? Promise.race([
        document.fonts.ready.catch(() => {}),
        new Promise((resolve) => window.setTimeout(resolve, 900)),
      ])
    : Promise.resolve();

  Promise.all([imageReady, fontsReady]).then(() => {
    ready = true;
  });

  let failsafe = 0;

  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(failsafe);
    root.classList.add("is-done");
    document.documentElement.classList.add("is-ready");
    document.dispatchEvent(new CustomEvent("hyelzor:ready"));
    window.setTimeout(() => root.remove(), 1000);
  };

  // Failsafe: never let a throttled frame loop trap the visitor behind the
  // overlay, even if the tab was opened in the background.
  failsafe = window.setTimeout(() => finish(), MAX_DURATION + 400);

  const render = (progress) => {
    const rounded = Math.round(progress * 100);
    if (rounded !== shown) {
      shown = rounded;
      if (percentEl) percentEl.textContent = padNumber(rounded) + "%";
    }
    if (bar) bar.style.setProperty("--p", progress.toFixed(3));
    if (label && rounded > 82) label.textContent = "Entering";
    else if (label && rounded > 42) label.textContent = "Calibrating";
  };

  if (reduced) {
    render(1);
    window.setTimeout(finish, 240);
    return;
  }

  const stop = onFrame(() => {
    const elapsed = performance.now() - startedAt;
    const timed = clamp(elapsed / MIN_DURATION, 0, 1);
    const ceiling = clamp(elapsed / MAX_DURATION, 0, 1);

    let progress;
    if (ready) {
      progress = timed;
    } else {
      progress = Math.min(0.94, timed * 0.55 + ceiling * 0.35);
    }

    render(progress);

    if (progress >= 1) {
      stop();
      window.setTimeout(finish, 120);
    }
  });
}

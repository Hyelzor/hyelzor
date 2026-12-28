/**
 * HYELZOR 2.0 — entry point.
 * Wires the independent modules together; each one owns a single behaviour.
 */
import { $, prefersReducedData, prefersReducedMotion } from "./core.js";
import { initPreloader } from "./preloader.js";
import { initIntro } from "./intro.js";
import { initCursor } from "./cursor.js";
import { initParallax, initReveal, initScrollProgress } from "./reveal.js";
import { initNav } from "./nav.js";
import { initTilt } from "./tilt.js";
import { initRadar } from "./radar.js";
import { initJourney } from "./journey.js";
import { initLightbox } from "./lightbox.js";
import { initTerminal } from "./terminal.js";
import { initGlitch } from "./glitch.js";
import { initCards } from "./cards.js";
import { initCommandCenter } from "./commands.js";
import { initVoice } from "./voice.js";

/**
 * The astronaut loop is the heaviest asset on the page, so it only loads on
 * capable screens and pauses whenever it leaves the viewport.
 */
function initPilot() {
  const video = $("[data-pilot]");
  if (!video) return;

  const capable =
    !prefersReducedMotion() &&
    !prefersReducedData() &&
    window.matchMedia("(min-width: 720px)").matches;

  if (!capable) return;

  const play = () => {
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
  };

  const start = () => {
    if (video.readyState === 0) video.load();
    play();
  };

  if (document.documentElement.classList.contains("is-ready")) start();
  else document.addEventListener("hyelzor:ready", start, { once: true });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) play();
          else video.pause();
        });
      },
      { threshold: 0.02 },
    );
    observer.observe(video);
  }
}

function initYear() {
  const year = $("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
}

function markReady() {
  document.documentElement.classList.add("is-ready");
  document.dispatchEvent(new CustomEvent("hyelzor:ready"));
}

function boot() {
  const intro = initIntro();

  initPreloader(() => {
    if (intro.active) intro.play(markReady);
    else markReady();
  });

  initNav();
  initCursor();
  initReveal();
  initParallax();
  initScrollProgress();
  initTilt();
  initRadar();
  initJourney();
  initLightbox();
  initTerminal();
  initCommandCenter();
  initVoice();
  initGlitch();
  initCards();
  initPilot();
  initYear();
}

boot();
